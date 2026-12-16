import { BadRequestException } from '@nestjs/common';
import { cleanSupport, DEFAULT_DELIVERY_PLAN, DeliveryPlan, deliveryFee, estimateDelivery, settingsProblems, StoreSettingsInput } from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { SettingsService } from './settings.service';

const plan: DeliveryPlan = {
  ...DEFAULT_DELIVERY_PLAN, // 1 working day to dispatch, cut-off 2 pm, Mon–Sat
  zones: [
    { label: 'Your city', prefixes: ['560'], minDays: 1, maxDays: 2 },
    { label: 'Nearby', prefixes: ['56', '57'], minDays: 2, maxDays: 4 },
  ],
  rest: { minDays: 4, maxDays: 8 },
};
const input = (over: Partial<StoreSettingsInput> = {}): StoreSettingsInput => ({
  giftNotes: false, delivery: { fee: 79, freeOver: 999 }, estimateOn: false, plan, returnsDays: null, guaranteeDays: null, returnFee: 0, support: {}, ...over,
});

describe('delivery estimate', () => {
  it('picks the longest matching PIN beginning, else the rest of India', () => {
    const fri10am = new Date('2026-12-04T04:30:00Z'); // Fri 4 Dec, 10:00 India time
    expect(estimateDelivery(plan, '560001', fri10am)).toEqual({ zone: 'Your city', dispatchOn: '2026-12-05', from: '2026-12-07', to: '2026-12-07' });
    expect(estimateDelivery(plan, '571001', fri10am)?.zone).toBe('Nearby');
    expect(estimateDelivery(plan, '110001', fri10am)?.zone).toBe('Rest of India');
  });

  it('after the cut-off, orders count from the next day and skip days without dispatch', () => {
    const fri3pm = new Date('2026-12-04T09:30:00Z');
    expect(estimateDelivery(plan, '560001', fri3pm)?.dispatchOn).toBe('2026-12-07'); // Sat counts, +1 working day → Mon
    const sat1pm = new Date('2026-12-05T07:30:00Z');
    expect(estimateDelivery(plan, '560001', sat1pm)?.dispatchOn).toBe('2026-12-07'); // Sunday is not a dispatch day
  });

  it('a window ending on Sunday moves to Monday; bad PINs give nothing', () => {
    const fri10am = new Date('2026-12-04T04:30:00Z');
    expect(estimateDelivery({ ...plan, zones: [] }, '110001', fri10am)).toMatchObject({ from: '2026-12-09', to: '2026-12-14' }); // Sat + 8 = Sun 13 → Mon 14
    expect(estimateDelivery(plan, '012345', fri10am)).toBeUndefined();
    expect(estimateDelivery(plan, '56000', fri10am)).toBeUndefined();
  });

  it('works out the delivery fee from settings', () => {
    expect(deliveryFee({ fee: 79, freeOver: 999 }, 998)).toBe(79);
    expect(deliveryFee({ fee: 79, freeOver: 999 }, 999)).toBe(0);
    expect(deliveryFee({ fee: 79 }, 5000)).toBe(79); // no free-delivery offer
    expect(deliveryFee({ fee: 79 }, 0)).toBe(0);
  });
});

describe('settings rules', () => {
  it('accepts sensible settings and explains bad ones', () => {
    expect(settingsProblems(input())).toEqual([]);
    const problems = settingsProblems(input({
      delivery: { fee: -1 },
      plan: { ...plan, shipDays: [], zones: [{ label: '', prefixes: ['05', '56'], minDays: 3, maxDays: 2 }, { label: 'B', prefixes: ['56'], minDays: 1, maxDays: 1 }] },
      returnsDays: 0,
    }));
    expect(problems).toEqual(expect.arrayContaining([
      expect.stringContaining('Delivery fee'),
      expect.stringContaining('Dispatch days'),
      expect.stringContaining('Zone 1: a name'),
      expect.stringContaining('“05”'),
      expect.stringContaining('56 is in both'),
      expect.stringContaining('the first no more than the second'),
      expect.stringContaining('Returns'),
    ]));
  });
});

describe('support contact', () => {
  it('tidies typed numbers and checks each field', () => {
    expect(cleanSupport({ whatsapp: ' +91 98765-43210 ', phone: '080 1234 5678', email: ' Help@EcoTrivia.in ', hours: ' Mon–Sat,   9 to 6 ' }))
      .toEqual({ whatsapp: '9876543210', phone: '8012345678', email: 'help@ecotrivia.in', hours: 'Mon–Sat, 9 to 6' });
    expect(cleanSupport({ whatsapp: '  ', email: '' })).toEqual({});
    expect(settingsProblems(input({ support: { whatsapp: '9876543210', phone: '8012345678', email: 'a@b.in' } }))).toEqual([]);
    expect(settingsProblems(input({ support: { whatsapp: '1234567890', phone: '123', email: 'nope', hours: 'x' } }))).toEqual([
      expect.stringContaining('WhatsApp'), expect.stringContaining('Phone'), expect.stringContaining('email'),
    ]);
    expect(settingsProblems(input({ support: { hours: '9 to 6' } }))).toEqual([expect.stringContaining('add a WhatsApp')]);
  });
});

describe('SettingsService', () => {
  const row = (over: Record<string, unknown> = {}) => ({
    id: 1, giftNotes: false, deliveryFee: new Prisma.Decimal(79), freeDeliveryOver: new Prisma.Decimal(999), estimateOn: false,
    deliveryPlan: plan, returnsDays: null, guaranteeDays: null, returnFee: new Prisma.Decimal(0), supportWhatsapp: null, supportPhone: null, supportEmail: null, supportHours: null, updatedAt: new Date(), updatedBy: null, ...over,
  });
  const make = (r: unknown) => {
    const prisma = { storeSettings: { findUnique: jest.fn().mockResolvedValue(r), upsert: jest.fn() } };
    return { prisma, service: new SettingsService(prisma as unknown as PrismaService) };
  };

  it('shows shoppers only the promises that are on', async () => {
    expect(await make(row()).service.forStore()).toEqual({ giftNotes: false, delivery: { fee: 79, freeOver: 999 } });
    const on = await make(row({ estimateOn: true, returnsDays: 7, guaranteeDays: 3, freeDeliveryOver: null })).service.forStore();
    expect(on).toEqual({ giftNotes: false, delivery: { fee: 79 }, estimate: plan, returnsDays: 7, guaranteeDays: 3 });
    const help = await make(row({ supportWhatsapp: '9876543210', supportHours: '9 to 6' })).service.forStore();
    expect(help.support).toEqual({ whatsapp: '9876543210', hours: '9 to 6' });
  });

  it('refuses bad settings without saving, and saves good ones', async () => {
    const { prisma, service } = make(row());
    await expect(service.update(input({ guaranteeDays: 40 }) as never, 'a@b.c')).rejects.toThrow(BadRequestException);
    expect(prisma.storeSettings.upsert).not.toHaveBeenCalled();
    await service.update(input({ returnsDays: 7, delivery: { fee: 49 }, support: { whatsapp: '+91 98765 43210', email: ' ' } }) as never, 'a@b.c');
    const data = prisma.storeSettings.upsert.mock.calls[0][0].update;
    expect(data).toMatchObject({ deliveryFee: 49, freeDeliveryOver: null, returnsDays: 7, updatedBy: 'a@b.c', supportWhatsapp: '9876543210', supportEmail: null });
  });
});
