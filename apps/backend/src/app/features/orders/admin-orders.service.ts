import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminOrder,
  AdminOrderList,
  DEFAULT_PAGE_SIZE,
  ORDER_NEXT_STATUS,
  ORDER_STATUS_LABEL,
  OrderStatus,
} from '@ecotrivia/shared-utility';
import type { Prisma } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { MailService } from '../../mail/mail.service';
import { AdminOrderQueryDto, OrderStatusDto } from './dto/admin-order.dto';
import { OrdersService, WITH_ITEMS } from './orders.service';

const STATUSES: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const FULL = { ...WITH_ITEMS, events: { orderBy: { createdAt: 'asc' } } } satisfies Prisma.OrderInclude;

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
    const where = { ...match, ...(query.status && { status: query.status }) };

    const [rows, total, grouped] = await Promise.all([
      this.prisma.orderSummary.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.orderSummary.count({ where }),
      this.prisma.orderSummary.groupBy({ by: ['status'], where: match, _count: { _all: true } }),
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
      })),
      total,
      page,
      pageSize,
      counts,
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
    };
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

      // Cancelled: the items go back on the shelf (options deleted since have nothing to return to).
      if (dto.status === 'CANCELLED') {
        for (const item of row.items) {
          if (item.variantId) {
            await tx.productVariant.updateMany({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
          }
        }
      }
      await tx.orderEvent.create({ data: { orderId: id, status: dto.status, note: dto.note ?? null, actor } });
    });
    const order = await this.get(id);

    // Tell the shopper (sent in the background; a mail problem never undoes the change).
    if (dto.status === 'SHIPPED') this.mail.sendOrderShipped(order);
    if (dto.status === 'DELIVERED') this.mail.sendOrderDelivered(order);
    if (dto.status === 'CANCELLED') {
      // Paid online before cancelling: the money has to go back (refund it in the Razorpay dashboard).
      this.mail.sendOrderCancelled(order, { refund: row.paymentMethod !== 'COD' && row.status === 'PAID' });
    }
    return order;
  }

  async saveNote(id: string, note: string): Promise<AdminOrder> {
    const { count } = await this.prisma.order.updateMany({ where: { id }, data: { adminNote: note || null } });
    if (!count) throw new NotFoundException('Order not found');
    return this.get(id);
  }
}
