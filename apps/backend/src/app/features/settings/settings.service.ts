import { Injectable } from '@nestjs/common';
import { AdminStoreSettings, DEFAULT_STORE_SETTINGS, StoreSettings } from '@ecotrivia/shared-utility';
import { PrismaService } from '../../database/prisma.service';
import { StoreSettingsDto } from './settings.dto';

/** The one-row `store_settings` table: what the store offers shoppers (all off until turned on). */
@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<AdminStoreSettings> {
    const row = await this.prisma.storeSettings.findUnique({ where: { id: 1 } });
    if (!row) return { ...DEFAULT_STORE_SETTINGS };
    return { giftNotes: row.giftNotes, updatedAt: row.updatedAt.toISOString(), updatedBy: row.updatedBy ?? undefined };
  }

  /** What shoppers may see. */
  async forStore(): Promise<StoreSettings> {
    const { giftNotes } = await this.get();
    return { giftNotes };
  }

  async update(dto: StoreSettingsDto, actor: string): Promise<AdminStoreSettings> {
    const data = { giftNotes: dto.giftNotes, updatedBy: actor };
    await this.prisma.storeSettings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
    return this.get();
  }
}
