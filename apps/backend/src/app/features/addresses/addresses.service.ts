import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ADDRESS_MAX, SavedAddress } from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AddressDto } from './dto/address.dto';

type Row = Prisma.AddressGetPayload<object>;

const toAddress = (r: Row): SavedAddress => ({
  id: r.id,
  label: r.label ?? undefined,
  fullName: r.fullName,
  phone: r.phone,
  line1: r.line1,
  line2: r.line2 ?? undefined,
  city: r.city,
  state: r.state,
  postalCode: r.postalCode,
  isDefault: r.isDefault,
});

const fields = (dto: AddressDto) => ({
  label: dto.label?.trim() || null,
  fullName: dto.fullName.trim(),
  phone: dto.phone.trim(),
  line1: dto.line1.trim(),
  line2: dto.line2?.trim() || null,
  city: dto.city.trim(),
  state: dto.state,
  postalCode: dto.postalCode,
});

/**
 * A shopper's saved delivery addresses. The first one is the default; making another the default,
 * or deleting the default, moves it (a database index allows only one per shopper).
 * Every answer is the full list: default first, then newest.
 */
@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string): Promise<SavedAddress[]> {
    const rows = await this.prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
    return rows.map(toAddress);
  }

  async create(userId: string, dto: AddressDto): Promise<SavedAddress[]> {
    await this.prisma.$transaction(async (tx) => {
      const count = await tx.address.count({ where: { userId } });
      if (count >= ADDRESS_MAX) throw new BadRequestException(`You can save up to ${ADDRESS_MAX} addresses. Delete one to add another.`);
      const isDefault = count === 0 || !!dto.isDefault;
      if (isDefault) await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
      await tx.address.create({ data: { ...fields(dto), userId, isDefault } });
    });
    return this.list(userId);
  }

  async update(userId: string, id: string, dto: AddressDto): Promise<SavedAddress[]> {
    await this.prisma.$transaction(async (tx) => {
      await this.own(tx, userId, id);
      if (dto.isDefault) await tx.address.updateMany({ where: { userId, isDefault: true, id: { not: id } }, data: { isDefault: false } });
      await tx.address.update({ where: { id }, data: { ...fields(dto), ...(dto.isDefault && { isDefault: true }) } });
    });
    return this.list(userId);
  }

  async makeDefault(userId: string, id: string): Promise<SavedAddress[]> {
    await this.prisma.$transaction(async (tx) => {
      await this.own(tx, userId, id);
      await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
      await tx.address.update({ where: { id }, data: { isDefault: true } });
    });
    return this.list(userId);
  }

  async remove(userId: string, id: string): Promise<SavedAddress[]> {
    await this.prisma.$transaction(async (tx) => {
      const row = await this.own(tx, userId, id);
      await tx.address.delete({ where: { id } });
      if (row.isDefault) {
        const next = await tx.address.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
        if (next) await tx.address.update({ where: { id: next.id }, data: { isDefault: true } });
      }
    });
    return this.list(userId);
  }

  private async own(tx: Prisma.TransactionClient, userId: string, id: string) {
    const row = await tx.address.findFirst({ where: { id, userId } });
    if (!row) throw new NotFoundException('Address not found');
    return row;
  }
}
