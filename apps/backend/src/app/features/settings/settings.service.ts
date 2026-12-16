import { BadRequestException, Injectable } from '@nestjs/common';
import {
  AdminStoreSettings,
  DEFAULT_DELIVERY_CHARGES,
  DEFAULT_DELIVERY_PLAN,
  DeliveryCharges,
  DeliveryPlan,
  cleanSupport,
  settingsProblems,
  StoreSettings,
} from '@ecotrivia/shared-utility';
import type { Prisma } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { StoreSettingsDto } from './settings.dto';

const CACHE_MS = 30_000;

/**
 * The one-row `store_settings` table: what the store offers shoppers. Promises are shown only
 * while on. Read on every cart, so kept in memory briefly (cleared when an admin saves).
 */
@Injectable()
export class SettingsService {
  private cached?: { at: number; value: Promise<AdminStoreSettings> };

  constructor(private readonly prisma: PrismaService) {}

  get(): Promise<AdminStoreSettings> {
    if (!this.cached || Date.now() - this.cached.at > CACHE_MS) {
      const value = this.load().catch((err) => {
        this.cached = undefined;
        throw err;
      });
      this.cached = { at: Date.now(), value };
    }
    return this.cached.value;
  }

  /** What shoppers may see: promises that are off are left out. */
  async forStore(): Promise<StoreSettings> {
    const s = await this.get();
    return {
      giftNotes: s.giftNotes,
      delivery: s.delivery,
      ...(s.estimateOn && { estimate: s.plan }),
      ...(s.returnsDays !== null && { returnsDays: s.returnsDays }),
      ...(s.returnsDays !== null && s.returnFee > 0 && { returnFee: s.returnFee }),
      ...(s.guaranteeDays !== null && { guaranteeDays: s.guaranteeDays }),
      ...((s.support.whatsapp || s.support.phone || s.support.email) && { support: s.support }),
    };
  }

  async charges(): Promise<DeliveryCharges> {
    return (await this.get()).delivery;
  }

  async update(dto: StoreSettingsDto, actor: string): Promise<AdminStoreSettings> {
    const input = { ...dto, plan: tidyPlan(dto.plan), support: cleanSupport(dto.support) };
    const problems = settingsProblems(input);
    if (problems.length) throw new BadRequestException(problems);
    const data = {
      giftNotes: input.giftNotes,
      deliveryFee: input.delivery.fee,
      freeDeliveryOver: input.delivery.freeOver ?? null,
      estimateOn: input.estimateOn,
      deliveryPlan: input.plan as unknown as Prisma.InputJsonObject,
      returnsDays: input.returnsDays,
      guaranteeDays: input.guaranteeDays,
      returnFee: input.returnFee,
      supportWhatsapp: input.support.whatsapp ?? null,
      supportPhone: input.support.phone ?? null,
      supportEmail: input.support.email ?? null,
      supportHours: input.support.hours ?? null,
      updatedBy: actor,
    };
    await this.prisma.storeSettings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
    this.cached = undefined;
    return this.get();
  }

  private async load(): Promise<AdminStoreSettings> {
    const row = await this.prisma.storeSettings.findUnique({ where: { id: 1 } });
    if (!row) {
      return { giftNotes: false, delivery: DEFAULT_DELIVERY_CHARGES, estimateOn: false, plan: DEFAULT_DELIVERY_PLAN, returnsDays: null, guaranteeDays: null, returnFee: 0, support: {} };
    }
    const freeOver = toNumber(row.freeDeliveryOver);
    return {
      giftNotes: row.giftNotes,
      delivery: { fee: row.deliveryFee.toNumber(), ...(freeOver !== undefined && { freeOver }) },
      estimateOn: row.estimateOn,
      plan: { ...DEFAULT_DELIVERY_PLAN, ...(row.deliveryPlan as unknown as Partial<DeliveryPlan>) },
      returnsDays: row.returnsDays,
      guaranteeDays: row.guaranteeDays,
      returnFee: row.returnFee.toNumber(),
      support: {
        ...(row.supportWhatsapp && { whatsapp: row.supportWhatsapp }),
        ...(row.supportPhone && { phone: row.supportPhone }),
        ...(row.supportEmail && { email: row.supportEmail }),
        ...(row.supportHours && { hours: row.supportHours }),
      },
      updatedAt: row.updatedAt.toISOString(),
      updatedBy: row.updatedBy ?? undefined,
    };
  }
}

/** Trimmed names, unique prefixes, days of the week in order. */
const tidyPlan = (p: DeliveryPlan): DeliveryPlan => ({
  dispatchDays: p.dispatchDays,
  cutoffHour: p.cutoffHour,
  shipDays: [...new Set(p.shipDays)].sort((a, b) => a - b),
  zones: p.zones.map((z) => ({ label: z.label.trim(), prefixes: [...new Set(z.prefixes.map((x) => x.trim()))], minDays: z.minDays, maxDays: z.maxDays })),
  rest: { minDays: p.rest.minDays, maxDays: p.rest.maxDays },
});
