import { BadRequestException, ConflictException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CouponsService } from './coupons.service';
import { CouponDto } from './dto/coupon.dto';
import { TryLimiter } from './try-limiter';

const dec = (n: number) => new Prisma.Decimal(n);
const row = (over: Record<string, unknown> = {}) => ({
  id: '11111111-1111-4111-8111-111111111111',
  code: 'GREEN10',
  kind: 'PERCENT',
  value: dec(10),
  minOrder: null,
  expiresOn: null,
  isActive: true,
  showOnStore: false,
  note: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
  ...over,
});
const dto = (over: Partial<CouponDto> = {}): CouponDto =>
  ({ code: 'GREEN10', kind: 'PERCENT', value: 10, minOrder: null, expiresOn: null, isActive: true, showOnStore: false, note: null, ...over }) as CouponDto;

describe('CouponsService', () => {
  let prisma: Record<string, any>;
  let service: CouponsService;

  beforeEach(() => {
    prisma = {
      coupon: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
      order: { count: jest.fn().mockResolvedValue(0) },
    };
    service = new CouponsService(prisma as unknown as PrismaService);
  });

  describe('offers', () => {
    it('lists only shown, active, unexpired codes, without private details', async () => {
      prisma.coupon.findMany.mockResolvedValue([row({ showOnStore: true, minOrder: dec(1499), note: 'Instagram' })]);
      expect(await service.offers()).toEqual([{ code: 'GREEN10', label: '10% off', minOrder: 1499 }]);
      const { where, take } = prisma.coupon.findMany.mock.calls[0][0];
      expect(where).toMatchObject({ isActive: true, showOnStore: true });
      expect(where.OR[1].expiresOn.gte).toBeInstanceOf(Date);
      expect(take).toBe(3);
    });
  });

  describe('resolve', () => {
    it('gives percent off, rounded to paise, and ignores case and spaces', async () => {
      prisma.coupon.findUnique.mockResolvedValue(row());
      const c = await service.resolve('  green10 ', 999.99);
      expect(prisma.coupon.findUnique).toHaveBeenCalledWith({ where: { code: 'GREEN10' } });
      expect(c).toMatchObject({ code: 'GREEN10', discount: 100 });
    });

    it('gives ₹ off, never more than the items cost', async () => {
      prisma.coupon.findUnique.mockResolvedValue(row({ kind: 'AMOUNT', value: dec(150) }));
      expect((await service.resolve('GREEN10', 500)).discount).toBe(150);
      expect((await service.resolve('GREEN10', 120)).discount).toBe(120);
    });

    it('refuses unknown, switched-off and expired codes', async () => {
      prisma.coupon.findUnique.mockResolvedValue(null);
      await expect(service.resolve('NOPE', 500)).rejects.toThrow("This code isn't valid");
      prisma.coupon.findUnique.mockResolvedValue(row({ isActive: false }));
      await expect(service.resolve('GREEN10', 500)).rejects.toThrow("This code isn't valid");
      prisma.coupon.findUnique.mockResolvedValue(row({ expiresOn: new Date('2020-01-01T00:00:00Z') }));
      await expect(service.resolve('GREEN10', 500)).rejects.toThrow('This code has expired');
    });

    it('says how much more to add for a minimum order', async () => {
      prisma.coupon.findUnique.mockResolvedValue(row({ minOrder: dec(999) }));
      await expect(service.resolve('GREEN10', 899)).rejects.toThrow('add ₹100 more');
      await expect(service.resolve('GREEN10', 999)).resolves.toMatchObject({ discount: 99.9 });
    });
  });

  describe('admin rules', () => {
    it('refuses bad values and impossible dates', async () => {
      await expect(service.create(dto({ value: 12.5 }))).rejects.toThrow(BadRequestException);
      await expect(service.create(dto({ value: 95 }))).rejects.toThrow(BadRequestException);
      await expect(service.create(dto({ kind: 'AMOUNT', value: 600, minOrder: 500 }))).rejects.toThrow('minimum order');
      await expect(service.create(dto({ expiresOn: '2026-02-31' }))).rejects.toThrow('a real date');
      expect(prisma.coupon.create).not.toHaveBeenCalled();
    });

    it('stores the last valid day as a date', async () => {
      prisma.coupon.create.mockResolvedValue(row({ expiresOn: new Date('2026-12-31T00:00:00Z') }));
      const c = await service.create(dto({ expiresOn: '2026-12-31' }));
      expect(prisma.coupon.create.mock.calls[0][0].data.expiresOn).toEqual(new Date('2026-12-31T00:00:00Z'));
      expect(c.expiresOn).toBe('2026-12-31');
    });

    it('turns a duplicate code into a clear 409', async () => {
      prisma.coupon.create.mockRejectedValue(new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' }));
      await expect(service.create(dto())).rejects.toThrow('Another coupon already uses this code');
    });

    it('a used code can be edited but not renamed or deleted', async () => {
      prisma.coupon.findUnique.mockResolvedValue(row());
      prisma.order.count.mockResolvedValue(3);
      prisma.coupon.update.mockResolvedValue(row({ isActive: false }));
      await expect(service.update(row().id, dto({ code: 'OTHER' }))).rejects.toThrow("can’t be renamed");
      await expect(service.update(row().id, dto({ isActive: false }))).resolves.toMatchObject({ isActive: false, uses: 3 });
      await expect(service.remove(row().id)).rejects.toThrow(ConflictException);
      expect(prisma.coupon.delete).not.toHaveBeenCalled();
    });
  });
});

describe('TryLimiter', () => {
  it('allows max tries per key per window, then 429 until the window passes', () => {
    const l = new TryLimiter(2, 60_000);
    l.take('a', 0);
    l.take('a', 1);
    expect(() => l.take('a', 2)).toThrow('Too many tries');
    l.take('b', 2); // other people unaffected
    l.take('a', 60_001);
  });
});
