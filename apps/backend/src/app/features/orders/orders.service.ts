import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  canShopperCancel,
  cleanGiftMessage,
  GIFT_NOTE_MAX,
  isOnlinePayment,
  ORDER_CANCEL_REASONS,
  Order,
  OrderRefund,
  ShippingAddress,
  UNPAID_ORDER_MINUTES,
} from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { MailService } from '../../mail/mail.service';
import { StorageService } from '../../storage/storage.service';
import { CartService } from '../cart/cart.service';
import { CouponsService } from '../coupons/coupons.service';
import { PaymentsService } from '../payments/payments.service';
import { RefundOutcome, RefundsService } from '../payments/refunds.service';
import { SettingsService } from '../settings/settings.service';
import { CancelOrderDto } from './dto/cancel-order.dto';
import { CreateOrderDto } from './dto/create-order.dto';

export const WITH_ITEMS = { items: { orderBy: { lineNo: 'asc' } } } satisfies Prisma.OrderInclude;
export type OrderRow = Prisma.OrderGetPayload<{ include: typeof WITH_ITEMS }>;
/** Items plus the status history the shopper sees: when each step happened, never the team's notes or names. */
const WITH_TIMELINE = {
  ...WITH_ITEMS,
  events: { orderBy: { createdAt: 'asc' }, select: { status: true, createdAt: true } },
  // The cancelled order's refund; a return's refund shows on its return request.
  refunds: { where: { returnId: null }, orderBy: { createdAt: 'asc' }, select: { amount: true, status: true, providerRefundId: true, createdAt: true, processedAt: true } },
} satisfies Prisma.OrderInclude;
type TimelineRow = Prisma.OrderGetPayload<{ include: typeof WITH_TIMELINE }>;

/** A cancelled order's items go back on the shelf (options deleted since have nothing to return to). */
export async function returnStock(tx: Prisma.TransactionClient, items: OrderRow['items']) {
  for (const item of items) {
    if (item.variantId) {
      await tx.productVariant.updateMany({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
    }
  }
}

/** An order's refunds (normally one) as the shopper sees them: refunded only once all are processed. */
export function shopperRefund(refunds: TimelineRow['refunds']): OrderRefund | undefined {
  if (!refunds.length) return undefined;
  const done = refunds.every((r) => r.status === 'PROCESSED');
  const last = refunds[refunds.length - 1];
  return {
    amount: refunds.reduce((sum, r) => sum + r.amount.toNumber(), 0),
    status: done ? 'REFUNDED' : 'STARTED',
    startedAt: refunds[0].createdAt.toISOString(),
    refundedAt: done ? (last.processedAt ?? last.createdAt).toISOString() : undefined,
    reference: last.providerRefundId ?? undefined,
  };
}

/** Paid online and not yet refunded: cancelling it means the money has to go back. */
export const needsRefund = (row: Pick<OrderRow, 'paymentMethod' | 'status'>) => isOnlinePayment(row.paymentMethod) && row.status === 'PAID';

@Injectable()
export class OrdersService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cart: CartService,
    private readonly mail: MailService,
    private readonly storage: StorageService,
    private readonly coupons: CouponsService,
    private readonly settings: SettingsService,
    private readonly payments: PaymentsService,
    private readonly refunds: RefundsService,
  ) {}

  /** Online orders are confirmed by email once paid; unpaid ones get a cancellation note. */
  onModuleInit() {
    this.payments.onPaid(async (id) => this.mail.sendOrderPlaced(await this.load(id)));
    this.refunds.onSettled(async (e) => {
      if (e.status === 'PROCESSED' && !e.returnId) this.mail.sendRefundProcessed(await this.load(e.orderId), e.amount);
    });
    this.payments.onExpired(async (id) =>
      this.mail.sendOrderCancelled(await this.load(id), {
        reason: `Payment wasn’t completed within ${UNPAID_ORDER_MINUTES} minutes, so the items went back on the shelf.`,
        refund: false,
      }),
    );
  }

  private async load(id: string): Promise<Order> {
    return this.toOrder(await this.prisma.order.findUniqueOrThrow({ where: { id }, include: WITH_ITEMS }));
  }

  /**
   * Places an order in one transaction: reserve stock (fails if any line is short),
   * write the order + item snapshots, empty the cart. Nothing is saved if any step fails.
   */
  async create(dto: CreateOrderDto, user?: AuthUser): Promise<Order> {
    const cart = await this.cart.get(dto.cartId);
    if (cart.items.length === 0) throw new BadRequestException('Your cart is empty');
    const online = isOnlinePayment(dto.paymentMethod);
    if (online && !this.payments.online) {
      throw new BadRequestException('Online payment isn’t available right now. Please choose cash on delivery.');
    }
    // Delivery is decided on the items before the discount, so a code never adds a delivery fee.
    const coupon = dto.couponCode?.trim() ? await this.coupons.resolve(dto.couponCode, cart.subtotal) : undefined;
    const discount = coupon?.discount ?? 0;
    const giftMessage = await this.giftMessage(dto.giftMessage);

    // B2 key of each line's smallest photo, kept with the order (URLs are built when read).
    const lines = await this.prisma.cartLine.findMany({ where: { cartId: dto.cartId }, select: { variantId: true, imageVariants: true } });
    const imageKey = new Map(
      lines.map((l) => [l.variantId, (l.imageVariants as { key: string }[] | null)?.[0]?.key ?? null]),
    );

    const row = await this.prisma.$transaction(async (tx) => {
      for (const item of cart.items) {
        const { count } = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity }, product: { status: 'ACTIVE', bulkPricing: { equals: Prisma.DbNull } } },
          data: { stock: { decrement: item.quantity } },
        });
        if (count === 0) {
          const label = item.variantName ? `${item.name} (${item.variantName})` : item.name;
          throw new BadRequestException(`Not enough stock left for "${label}"`);
        }
      }

      const order = await tx.order.create({
        data: {
          id: `EG-${randomUUID().slice(0, 8).toUpperCase()}`,
          userId: user?.sub,
          email: dto.email,
          paymentMethod: dto.paymentMethod,
          shippingAddress: { ...dto.shippingAddress },
          subtotal: cart.subtotal,
          discount,
          couponCode: coupon?.code ?? null,
          couponId: coupon?.id ?? null,
          giftMessage,
          shipping: cart.shipping,
          total: Math.round((cart.subtotal - discount + cart.shipping) * 100) / 100,
          // Online orders become PAID once Razorpay confirms (see PaymentsService); COD stays PENDING until delivery.
          status: 'PENDING',
          events: { create: { status: 'PENDING' } },
          items: {
            create: cart.items.map((i, index) => ({
              lineNo: index + 1,
              productId: i.productId,
              variantId: i.variantId,
              productSlug: i.slug,
              productName: i.name,
              variantName: i.variantName ?? null,
              sku: i.sku ?? null,
              unitPrice: i.unitPrice,
              quantity: i.quantity,
              imageKey: imageKey.get(i.variantId) ?? null,
            })),
          },
        },
        include: WITH_ITEMS,
      });

      await tx.cart.update({ where: { id: dto.cartId }, data: { updatedAt: new Date(), items: { deleteMany: {} } } });
      return order;
    });

    const order = this.toOrder(row);
    // Online orders are confirmed by email once paid (see onModuleInit).
    if (!online) this.mail.sendOrderPlaced(order);
    return order;
  }

  async findMine(userId: string): Promise<Order[]> {
    const rows = await this.prisma.order.findMany({ where: { userId }, include: WITH_TIMELINE, orderBy: { createdAt: 'desc' } });
    return rows.map((r) => this.withTimeline(r));
  }

  async findOne(id: string, user?: AuthUser): Promise<Order> {
    const row = await this.prisma.order.findUnique({ where: { id }, include: WITH_TIMELINE });
    if (!row) throw new NotFoundException('Order not found');
    if (row.userId && row.userId !== user?.sub && user?.role !== 'ADMIN') {
      throw new ForbiddenException();
    }
    return this.withTimeline(row);
  }

  /**
   * The shopper cancels their own order, until it ships. Same as a cancel from admin: stock goes back,
   * the step is logged (with their reason, for the team) and both sides get an email.
   */
  async cancelMine(id: string, userId: string, dto: CancelOrderDto): Promise<Order> {
    const row = await this.prisma.order.findUnique({ where: { id }, include: WITH_ITEMS });
    if (!row || row.userId !== userId) throw new NotFoundException('Order not found');
    const before = this.toOrder(row);
    if (!canShopperCancel(before)) {
      throw new BadRequestException(
        before.status === 'CANCELLED'
          ? 'This order is already cancelled.'
          : before.awaitingPayment
            ? 'This order is waiting for payment. If you don’t pay, it cancels itself shortly.'
            : 'This order has already shipped, so it can’t be cancelled now. Please contact us and we’ll help.',
      );
    }

    const reason = ORDER_CANCEL_REASONS.find((r) => r.id === dto.reason)?.label ?? dto.reason;
    const note = `Cancelled by the customer: ${reason}${dto.details ? ` (“${dto.details}”)` : ''}`;
    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.order.updateMany({ where: { id, status: row.status }, data: { status: 'CANCELLED' } });
      if (!count) throw new ConflictException('This order was just updated. Reload the page to see where it is.');
      await returnStock(tx, row.items);
      await tx.orderEvent.create({ data: { orderId: id, status: 'CANCELLED', note, actor: 'Customer' } });
    });

    const refund = needsRefund(row);
    const refunded = await this.refundCancelled(id, refund);
    const order = await this.findOne(id, { sub: userId } as AuthUser);
    this.mail.sendOrderCancelled(order, { reason: 'You cancelled it from your account.', refund });
    this.mail.sendShopperCancelledToTeam(order, { reason: note, refund: refunded });
    return order;
  }

  /** A just-cancelled order that was paid online: its money goes back through Razorpay (never throws). */
  async refundCancelled(id: string, paid: boolean): Promise<RefundOutcome> {
    return paid ? this.refunds.refundOrder(id) : 'none';
  }

  private withTimeline = (row: TimelineRow): Order => ({
    ...this.toOrder(row),
    timeline: row.events.map((e) => ({ status: e.status, at: e.createdAt.toISOString() })),
    refund: shopperRefund(row.refunds),
  });

  /** A stored order as the API returns it (also used by the admin orders service). */
  /** A tidied gift message, or null; refused while gift notes are switched off. */
  private async giftMessage(raw?: string): Promise<string | null> {
    const text = cleanGiftMessage(raw ?? '');
    if (!text) return null;
    if (!(await this.settings.get()).giftNotes) {
      throw new BadRequestException('Gift notes aren’t available right now. Remove the gift message to place your order.');
    }
    if (text.length > GIFT_NOTE_MAX) throw new BadRequestException(`Gift message: up to ${GIFT_NOTE_MAX} characters`);
    return text;
  }

  toOrder = (row: OrderRow): Order => ({
  id: row.id,
  userId: row.userId ?? undefined,
  email: row.email,
  items: row.items.map((i) => ({
    variantId: i.variantId ?? '',
    productId: i.productId ?? '',
    slug: i.productSlug,
    name: i.productName,
    variantName: i.variantName ?? undefined,
    sku: i.sku ?? undefined,
    unitPrice: i.unitPrice.toNumber(),
    quantity: i.quantity,
    imageUrl: i.imageKey ? this.storage.publicUrl(i.imageKey) : undefined,
  })),
  shippingAddress: row.shippingAddress as unknown as ShippingAddress,
  paymentMethod: row.paymentMethod,
  subtotal: toNumber(row.subtotal) ?? 0,
  discount: toNumber(row.discount) ?? 0,
  couponCode: row.couponCode ?? undefined,
  giftMessage: row.giftMessage ?? undefined,
  shipping: toNumber(row.shipping) ?? 0,
  total: toNumber(row.total) ?? 0,
  status: row.status,
  awaitingPayment: isOnlinePayment(row.paymentMethod) && row.status === 'PENDING',
  courier: row.courier ?? undefined,
  trackingNumber: row.trackingNumber ?? undefined,
  createdAt: row.createdAt.toISOString(),
  });
}
