import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { User } from '@ecotrivia/shared-utility';
import type { User as UserRow } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

/**
 * Users live in `ingestdb.users`. Customers sign in with email + password;
 * admins have no password and sign in with an emailed code (AdminLoginService).
 */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /** Customer sign-up. Admin accounts are only ever created by `upsertAdmin`. */
  async create(input: { email: string; password: string; name: string; phone?: string }): Promise<User> {
    const email = input.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) {
      throw new ConflictException('Email is already registered');
    }
    const row = await this.prisma.user.create({
      data: {
        email,
        name: input.name,
        phone: input.phone,
        role: 'CUSTOMER',
        passwordHash: await bcrypt.hash(input.password, 10),
      },
    });
    return toUser(row);
  }

  async validateCredentials(email: string, password: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    // Admins and password-less accounts can never sign in with a password.
    if (!row || row.role === 'ADMIN' || !row.passwordHash) return null;
    if (!(await bcrypt.compare(password, row.passwordHash))) return null;
    return toUser(await this.touchLogin(row.id));
  }

  /**
   * Called after a verified admin email code. Creates the admin on first sign-in, or
   * promotes an existing account — clearing any password so the code stays the only way in.
   */
  async upsertAdmin(email: string): Promise<User> {
    const row = await this.prisma.user.upsert({
      where: { email },
      create: { email, name: 'EcoTrivia Admin', role: 'ADMIN', lastLoginAt: new Date() },
      update: { role: 'ADMIN', passwordHash: null, lastLoginAt: new Date() },
    });
    return toUser(row);
  }

  private touchLogin(id: string) {
    return this.prisma.user.update({ where: { id }, data: { lastLoginAt: new Date() } });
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

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    await this.findById(id);
    return toUser(await this.prisma.user.update({ where: { id }, data: dto }));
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
