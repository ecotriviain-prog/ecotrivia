import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminOrder,
  AdminOrderList,
  DEFAULT_PAGE_SIZE,
  ORDER_NEXT_STATUS,
  AdminRefundState,
  ORDER_STATUS_LABEL,
  OrderStatus,
  REFUND_ATTENTION,
} from '@ecotrivia/shared-utility';
import type { Prisma } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { MailService } from '../../mail/mail.service';
import { AdminOrderQueryDto, OrderStatusDto } from './dto/admin-order.dto';
import { needsRefund, OrdersService, returnStock, WITH_ITEMS } from './orders.service';

const STATUSES: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const FULL = {
  ...WITH_ITEMS,
  events: { orderBy: { createdAt: 'asc' } },
  refunds: { orderBy: { createdAt: 'asc' } },
  payments: { where: { status: 'PAID' }, include: { refunds: { where: { returnId: null } } } },
} satisfies Prisma.OrderInclude;
const ATTENTION = { refundStatus: { in: REFUND_ATTENTION } };

/**
 * Admin order handling: the list reads `semantic.order_summary`; status changes follow
 * ORDER_NEXT_STATUS, are recorded in `order_events`, and cancelling puts the stock back.
 */
@Injectable()
export class AdminOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly orders: OrdersService,
    private readonly mail: MailService,
  ) {}

  async list(query: AdminOrderQueryDto): Promise<AdminOrderList> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
    const term = query.search?.trim();
    const match: Prisma.OrderSummaryWhereInput = term
      ? {
          OR: [
            { id: { contains: term, mode: 'insensitive' } },
            { email: { contains: term, mode: 'insensitive' } },
            { shipName: { contains: term, mode: 'insensitive' } },
            { customerName: { contains: term, mode: 'insensitive' } },
            { phone: { contains: term.replace(/\s+/g, '') } },
          ],
        }
      : {};
    const where = { ...match, ...(query.status && { status: query.status }), ...(query.refund === 'attention' && ATTENTION) };

    const [rows, total, grouped, needsRefund, returnsWaiting] = await Promise.all([
      this.prisma.orderSummary.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.orderSummary.count({ where }),
      this.prisma.orderSummary.groupBy({ by: ['status'], where: match, _count: { _all: true } }),
      this.prisma.orderSummary.count({ where: ATTENTION }),
      this.prisma.returnRequest.count({ where: { status: 'REQUESTED' } }),
    ]);
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
    for (const g of grouped) counts[g.status] = g._count._all;

    return {
      items: rows.map((r) => ({
        id: r.id,
        createdAt: r.createdAt.toISOString(),
        status: r.status,
        paymentMethod: r.paymentMethod,
        customerName: r.shipName || r.customerName || '',
        email: r.email,
        phone: r.phone ?? '',
        city: r.shipCity ?? '',
        itemCount: r.itemCount,
        total: toNumber(r.total) ?? 0,
        isGift: r.isGift,
        refund: (r.refundStatus as AdminRefundState | null) ?? undefined,
      })),
      total,
      page,
      pageSize,
      counts,
      needsRefund,
      returnsWaiting,
    };
  }

  async get(id: string): Promise<AdminOrder> {
    const row = await this.prisma.order.findUnique({ where: { id }, include: FULL });
    if (!row) throw new NotFoundException('Order not found');
    return {
      ...this.orders.toOrder(row),
      adminNote: row.adminNote ?? undefined,
      hasAccount: !!row.userId,
      events: row.events.map((e) => ({ status: e.status, note: e.note ?? undefined, by: e.actor ?? undefined, at: e.createdAt.toISOString() })),
      refunds: row.refunds.map((r) => ({
        amount: r.amount.toNumber(),
        status: r.status,
        reference: r.providerRefundId ?? undefined,
        error: r.error ?? undefined,
        startedAt: r.createdAt.toISOString(),
        processedAt: r.processedAt?.toISOString(),
        returnId: r.returnId ?? undefined,
      })),
      refundable:
        row.status === 'CANCELLED'
          ? row.payments.filter((p) => !p.refunds.length || p.refunds[0].status === 'FAILED').reduce((sum, p) => sum + p.amount.toNumber(), 0)
          : 0,
    };
  }

  /** "Refund now": sends back what a cancelled order still owes (a failed refund, or one never started). */
  async refundNow(id: string, actor: string): Promise<AdminOrder> {
    const before = await this.get(id);
    if (!before.refundable) throw new BadRequestException('There is nothing to refund on this order.');
    await this.prisma.orderEvent.create({ data: { orderId: id, status: before.status, note: 'Refund started from admin', actor } });
    await this.orders.refundCancelled(id, true);
    return this.get(id);
  }

  /** Moves an order on (or cancels it). Refused if someone else changed it first. */
  async setStatus(id: string, dto: OrderStatusDto, actor: string): Promise<AdminOrder> {
    const row = await this.prisma.order.findUnique({ where: { id }, include: WITH_ITEMS });
    if (!row) throw new NotFoundException('Order not found');
    if (!ORDER_NEXT_STATUS[row.status].includes(dto.status)) {
      throw new BadRequestException(`A ${ORDER_STATUS_LABEL[row.status].toLowerCase()} order can't be marked ${ORDER_STATUS_LABEL[dto.status].toLowerCase()}`);
    }

    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.order.updateMany({
        where: { id, status: row.status },
        data: {
          status: dto.status,
          ...(dto.status === 'SHIPPED' && { courier: dto.courier ?? null, trackingNumber: dto.trackingNumber ?? null }),
        },
      });
      if (!count) throw new ConflictException('This order was just changed by someone else. Reload to see it.');

      if (dto.status === 'CANCELLED') await returnStock(tx, row.items);
      await tx.orderEvent.create({ data: { orderId: id, status: dto.status, note: dto.note ?? null, actor } });
    });
    // Cancelled after it was paid online: the money goes back through Razorpay.
    if (dto.status === 'CANCELLED') await this.orders.refundCancelled(id, needsRefund(row));
    const order = await this.get(id);

    // Tell the shopper (sent in the background; a mail problem never undoes the change).
    if (dto.status === 'SHIPPED') this.mail.sendOrderShipped(order);
    if (dto.status === 'DELIVERED') this.mail.sendOrderDelivered(order);
    if (dto.status === 'CANCELLED') {
      this.mail.sendOrderCancelled(order, { refund: needsRefund(row) });
    }
    return order;
  }

  async saveNote(id: string, note: string): Promise<AdminOrder> {
    const { count } = await this.prisma.order.updateMany({ where: { id }, data: { adminNote: note || null } });
    if (!count) throw new NotFoundException('Order not found');
    return this.get(id);
  }
}
