import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '@ecotrivia/shared-utility';
import type { User as UserRow } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

/** Users live in `ingestdb.users`. The admin account is created by the seed script (prisma/seed.ts). */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: { email: string; password: string; name: string; role?: UserRole }): Promise<User> {
    const email = input.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) {
      throw new ConflictException('Email is already registered');
    }
    const row = await this.prisma.user.create({
      data: {
        email,
        name: input.name,
        role: input.role ?? 'CUSTOMER',
        passwordHash: await bcrypt.hash(input.password, 10),
      },
    });
    return toUser(row);
  }

  async validateCredentials(email: string, password: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!row || !(await bcrypt.compare(password, row.passwordHash))) return null;
    return toUser(row);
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
  role: row.role,
  createdAt: row.createdAt.toISOString(),
});
