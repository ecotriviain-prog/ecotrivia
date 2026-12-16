import { Injectable, NotFoundException } from '@nestjs/common';
import { AccountSummary, User, UserRole } from '@ecotrivia/shared-utility';
import type { User as UserRow } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

/**
 * Users live in `ingestdb.users`, one row per Clerk account (linked by clerk_user_id).
 * Clerk owns credentials; this table holds what the shop needs (name, phone, role, orders).
 */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByClerkId(clerkUserId: string) {
    return this.prisma.user.findUnique({ where: { clerkUserId } });
  }

  /**
   * Insert or refresh the row for a Clerk account. Matches on clerk_user_id first, then on
   * email (links a pre-Clerk row). A phone already saved here is kept if Clerk has none.
   */
  async upsertFromClerk(input: { clerkUserId: string; email: string; name: string; phone?: string; role: UserRole }) {
    const existing =
      (await this.findByClerkId(input.clerkUserId)) ??
      (await this.prisma.user.findUnique({ where: { email: input.email } }));
    const data = {
      clerkUserId: input.clerkUserId,
      email: input.email,
      name: input.name,
      role: input.role,
      ...(input.phone ? { phone: input.phone } : {}),
    };
    return existing
      ? this.prisma.user.update({ where: { id: existing.id }, data })
      : this.prisma.user.create({ data: { ...data, lastLoginAt: new Date() } });
  }

  async setRole(id: string, role: UserRole) {
    await this.prisma.user.update({ where: { id }, data: { role } });
  }

  async touchLogin(id: string) {
    await this.prisma.user.update({ where: { id }, data: { lastLoginAt: new Date() } });
  }

  async findAll(): Promise<User[]> {
    const rows = await this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(toUser);
  }

  async findById(id: string): Promise<User> {
    const row = isUuid(id) ? await this.prisma.user.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('User not found');
    return toUser(row);
  }

  /** For the account page: joined date, number of orders, and whether they get the newsletter. */
  async summary(id: string): Promise<AccountSummary> {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id }, select: { email: true, createdAt: true } });
    const [orderCount, sub] = await Promise.all([
      this.prisma.order.count({ where: { userId: id } }),
      this.prisma.newsletterSubscriber.findUnique({ where: { email: user.email }, select: { status: true } }),
    ]);
    return { memberSince: user.createdAt.toISOString(), orderCount, newsletter: sub?.status === 'SUBSCRIBED' };
  }

  /** The newsletter switch in Account Settings, for the account's own email. */
  async setNewsletter(id: string, subscribed: boolean): Promise<AccountSummary> {
    const { email } = await this.prisma.user.findUniqueOrThrow({ where: { id }, select: { email: true } });
    if (subscribed) {
      await this.prisma.newsletterSubscriber.upsert({
        where: { email },
        create: { email, source: 'ACCOUNT' },
        update: { status: 'SUBSCRIBED', unsubscribedAt: null },
      });
    } else {
      await this.prisma.newsletterSubscriber.updateMany({
        where: { email, status: 'SUBSCRIBED' },
        data: { status: 'UNSUBSCRIBED', unsubscribedAt: new Date() },
      });
    }
    return this.summary(id);
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    await this.findById(id);
    const data = { ...dto, ...(dto.phone ? { phone: `+91${dto.phone}` } : {}) };
    return toUser(await this.prisma.user.update({ where: { id }, data }));
  }
}

const toUser = (row: UserRow): User => ({
  id: row.id,
  email: row.email,
  name: row.name,
  phone: row.phone ?? undefined,
  role: row.role,
  createdAt: row.createdAt.toISOString(),
});
