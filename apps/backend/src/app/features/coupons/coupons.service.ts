import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminCoupon,
  AppliedCoupon,
  COUPON_LIMITS,
  couponDiscount,
  couponLabel,
  couponProblem,
  CouponRule,
  normalizeCouponCode,
  STORE_OFFERS_MAX,
  StoreOffer,
  todayInIndia,
} from '@ecotrivia/shared-utility';
import { Prisma, type Coupon } from '../../../generated/prisma/client';
import { isUuid, toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CouponDto } from './dto/coupon.dto';

/** Orders that count as a use (a cancelled order gives its use back). */
const USED = { where: { status: { not: 'CANCELLED' } } } as const;

const dateOnly = (d: Date | null) => (d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : undefined);
const toRule = (c: Coupon): CouponRule => ({
  kind: c.kind,
  value: c.value.toNumber(),
  minOrder: toNumber(c.minOrder),
  expiresOn: dateOnly(c.expiresOn),
});

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Shopper ──────────────────────────────────────────────────────────────

  /** The discount a code gives on these items, or a 400 saying why it can't be used. */
  async resolve(rawCode: string, subtotal: number): Promise<AppliedCoupon & { id: string }> {
    const code = normalizeCouponCode(rawCode);
    const c = code ? await this.prisma.coupon.findUnique({ where: { code } }) : null;
    if (!c) throw new BadRequestException("This code isn't valid");
    const rule = toRule(c);
    const problem = couponProblem({ ...rule, isActive: c.isActive }, subtotal);
    if (problem) throw new BadRequestException(problem);
    return { id: c.id, code: c.code, label: couponLabel(rule), discount: couponDiscount(rule, subtotal) };
  }

  /** Codes the admin chose to show, valid today: newest first. */
  async offers(): Promise<StoreOffer[]> {
    const rows = await this.prisma.coupon.findMany({
      where: {
        isActive: true,
        showOnStore: true,
        OR: [{ expiresOn: null }, { expiresOn: { gte: new Date(`${todayInIndia()}T00:00:00Z`) } }],
      },
      orderBy: { createdAt: 'desc' },
      take: STORE_OFFERS_MAX,
    });
    return rows.map((c) => {
      const rule = toRule(c);
      return { code: c.code, label: couponLabel(rule), ...(rule.minOrder && { minOrder: rule.minOrder }), ...(rule.expiresOn && { expiresOn: rule.expiresOn }) };
    });
  }

  // ── Admin ────────────────────────────────────────────────────────────────

  async list(): Promise<AdminCoupon[]> {
    const rows = await this.prisma.coupon.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
      include: { _count: { select: { orders: USED } } },
    });
    return rows.map((r) => this.toAdmin(r, r._count.orders));
  }

  async create(dto: CouponDto): Promise<AdminCoupon> {
    this.check(dto);
    const row = await this.write(() => this.prisma.coupon.create({ data: data(dto) }));
    return this.toAdmin(row, 0);
  }

  async update(id: string, dto: CouponDto): Promise<AdminCoupon> {
    const current = await this.find(id);
    this.check(dto);
    const uses = await this.prisma.order.count({ where: { couponId: id, ...USED.where } });
    if (uses && dto.code !== current.code) {
      throw new BadRequestException('This code has been used, so it can’t be renamed. Make a new coupon instead.');
    }
    const row = await this.write(() => this.prisma.coupon.update({ where: { id }, data: data(dto) }));
    return this.toAdmin(row, uses);
  }

  async remove(id: string): Promise<void> {
    await this.find(id);
    const used = await this.prisma.order.count({ where: { couponId: id } });
    if (used) throw new ConflictException('Orders used this code, so it is kept for their records. Switch it off instead.');
    await this.prisma.coupon.delete({ where: { id } });
  }

  private check(dto: CouponDto) {
    if (dto.kind === 'PERCENT' && (!Number.isInteger(dto.value) || dto.value > COUPON_LIMITS.percentMax)) {
      throw new BadRequestException(`Percent off: a whole number from 1 to ${COUPON_LIMITS.percentMax}`);
    }
    if (dto.kind === 'AMOUNT' && dto.minOrder !== null && dto.value > dto.minOrder) {
      throw new BadRequestException('The ₹ off can’t be more than the minimum order');
    }
    // Strict: '2026-02-31' must not quietly become 3 March.
    if (dto.expiresOn && dateOnly(new Date(`${dto.expiresOn}T00:00:00Z`)) !== dto.expiresOn) {
      throw new BadRequestException('Last valid day: a real date');
    }
  }

  private async find(id: string) {
    const row = isUuid(id) ? await this.prisma.coupon.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('Coupon not found');
    return row;
  }

  private async write<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Another coupon already uses this code');
      }
      throw err;
    }
  }

  private toAdmin(c: Coupon, uses: number): AdminCoupon {
    return {
      id: c.id,
      code: c.code,
      ...toRule(c),
      isActive: c.isActive,
      showOnStore: c.showOnStore,
      note: c.note ?? undefined,
      uses,
      createdAt: c.createdAt.toISOString(),
    };
  }
}

const data = (dto: CouponDto) => ({
  code: dto.code,
  kind: dto.kind,
  value: dto.value,
  minOrder: dto.minOrder,
  expiresOn: dto.expiresOn ? new Date(`${dto.expiresOn}T00:00:00Z`) : null,
  isActive: dto.isActive,
  showOnStore: dto.showOnStore,
  note: dto.note,
});
