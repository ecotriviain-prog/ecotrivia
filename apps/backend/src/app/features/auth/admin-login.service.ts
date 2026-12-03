import { ForbiddenException, HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomInt, timingSafeEqual } from 'crypto';
import { ADMIN_CODE_LENGTH, AdminCodeSent, User } from '@ecotrivia/shared-utility';
import { PrismaService } from '../../database/prisma.service';
import { MailService } from '../../mail/mail.service';
import { UsersService } from '../users/users.service';

const CODE_TTL_SECONDS = 10 * 60;
const RESEND_AFTER_SECONDS = 60;
const MAX_ATTEMPTS = 5;

const hash = (code: string) => createHash('sha256').update(code).digest('hex');

/** ec•••••@gmail.com */
const maskEmail = (email: string) => {
  const [local, domain] = email.split('@');
  return `${local.slice(0, 2)}${'•'.repeat(Math.max(local.length - 2, 3))}@${domain}`;
};

/**
 * Passwordless admin sign-in: only emails in ADMIN_EMAILS may request a code;
 * the 6-digit code is emailed, stored hashed, valid 10 minutes, 5 tries, single use.
 */
@Injectable()
export class AdminLoginService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  isAdminEmail(email: string): boolean {
    return this.config.get<string[]>('admin.emails', []).includes(email.toLowerCase());
  }

  async requestCode(email: string): Promise<AdminCodeSent> {
    if (!this.isAdminEmail(email)) {
      throw new ForbiddenException("This email doesn't have admin access");
    }

    const latest = await this.prisma.loginCode.findFirst({ where: { email }, orderBy: { createdAt: 'desc' } });
    const waited = latest ? (Date.now() - latest.createdAt.getTime()) / 1000 : Infinity;
    if (waited < RESEND_AFTER_SECONDS) {
      throw new HttpException(
        `Please wait ${Math.ceil(RESEND_AFTER_SECONDS - waited)}s before requesting another code`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const code = String(randomInt(0, 10 ** ADMIN_CODE_LENGTH)).padStart(ADMIN_CODE_LENGTH, '0');
    await this.prisma.$transaction([
      // Only the newest code is valid.
      this.prisma.loginCode.updateMany({ where: { email, consumedAt: null }, data: { consumedAt: new Date() } }),
      this.prisma.loginCode.create({
        data: { email, codeHash: hash(code), expiresAt: new Date(Date.now() + CODE_TTL_SECONDS * 1000) },
      }),
    ]);
    await this.mail.sendAdminLoginCode(email, code, CODE_TTL_SECONDS / 60);

    return { sentTo: maskEmail(email), expiresInSeconds: CODE_TTL_SECONDS, resendAfterSeconds: RESEND_AFTER_SECONDS };
  }

  /** Checks the code and returns the admin user (created on first sign-in). */
  async verifyCode(email: string, code: string): Promise<User> {
    const invalid = new UnauthorizedException('That code is incorrect or has expired');
    if (!this.isAdminEmail(email)) throw invalid;

    const row = await this.prisma.loginCode.findFirst({
      where: { email, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!row || row.attempts >= MAX_ATTEMPTS) throw invalid;

    const ok = timingSafeEqual(Buffer.from(hash(code), 'hex'), Buffer.from(row.codeHash, 'hex'));
    if (!ok) {
      const attempts = row.attempts + 1;
      await this.prisma.loginCode.update({
        where: { id: row.id },
        data: { attempts, ...(attempts >= MAX_ATTEMPTS && { consumedAt: new Date() }) },
      });
      throw attempts >= MAX_ATTEMPTS
        ? new UnauthorizedException('Too many wrong attempts — request a new code')
        : invalid;
    }

    // Single use: consume atomically so two parallel requests can't both succeed.
    const { count } = await this.prisma.loginCode.updateMany({
      where: { id: row.id, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    if (count === 0) throw invalid;

    return this.users.upsertAdmin(email);
  }
}
