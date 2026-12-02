import { ConflictException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '@e-garden/shared-utility';
import { UpdateUserDto } from './dto/update-user.dto';

interface UserRecord extends User {
  passwordHash: string;
}

/** In-memory user store. Replace with a repository (Prisma/TypeORM) when adding a DB. */
@Injectable()
export class UsersService implements OnModuleInit {
  private readonly users = new Map<string, UserRecord>();

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const { email, password } = this.config.get('admin');
    await this.create({ email, password, name: 'Store Admin', role: 'ADMIN' });
  }

  async create(input: { email: string; password: string; name: string; role?: UserRole }): Promise<User> {
    const email = input.email.toLowerCase();
    if (this.findRecordByEmail(email)) throw new ConflictException('Email is already registered');

    const record: UserRecord = {
      id: randomUUID(),
      email,
      name: input.name,
      role: input.role ?? 'CUSTOMER',
      createdAt: new Date().toISOString(),
      passwordHash: await bcrypt.hash(input.password, 10),
    };
    this.users.set(record.id, record);
    return this.toPublic(record);
  }

  async validateCredentials(email: string, password: string): Promise<User | null> {
    const record = this.findRecordByEmail(email.toLowerCase());
    if (!record || !(await bcrypt.compare(password, record.passwordHash))) return null;
    return this.toPublic(record);
  }

  findAll(): User[] {
    return [...this.users.values()].map((u) => this.toPublic(u));
  }

  findById(id: string): User {
    const record = this.users.get(id);
    if (!record) throw new NotFoundException('User not found');
    return this.toPublic(record);
  }

  update(id: string, dto: UpdateUserDto): User {
    const record = this.users.get(id);
    if (!record) throw new NotFoundException('User not found');
    Object.assign(record, dto);
    return this.toPublic(record);
  }

  private findRecordByEmail(email: string) {
    return [...this.users.values()].find((u) => u.email === email);
  }

  private toPublic({ passwordHash: _omit, ...user }: UserRecord): User {
    return user;
  }
}
