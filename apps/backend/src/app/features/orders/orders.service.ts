import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { cleanGiftMessage, GIFT_NOTE_MAX, Order, ShippingAddress } from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { MailService } from '../../mail/mail.service';
import { StorageService } from '../../storage/storage.service';
import { CartService } from '../cart/cart.service';
import { CouponsService } from '../coupons/coupons.service';
import { SettingsService } from '../settings/settings.service';
import { CreateOrderDto } from './dto/create-order.dto';

export const WITH_ITEMS = { items: { orderBy: { lineNo: 'asc' } } } satisfies Prisma.OrderInclude;
export type OrderRow = Prisma.OrderGetPayload<{ include: typeof WITH_ITEMS }>;

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cart: CartService,
    private readonly mail: MailService,
    private readonly storage: StorageService,
    private readonly coupons: CouponsService,
    private readonly settings: SettingsService,
  ) {}

  /**
   * Places an order in one transaction: reserve stock (fails if any line is short),
   * write the order + item snapshots, empty the cart. Nothing is saved if any step fails.
   */
  async create(dto: CreateOrderDto, user?: AuthUser): Promise<Order> {
    const cart = await this.cart.get(dto.cartId);
    if (cart.items.length === 0) throw new BadRequestException('Your cart is empty');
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
          // TODO: integrate a payment gateway (e.g. Razorpay/Stripe) and set PAID on webhook.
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
    await this.mail.sendOrderConfirmation(order);
    return order;
  }

  async findMine(userId: string): Promise<Order[]> {
    const rows = await this.prisma.order.findMany({ where: { userId }, include: WITH_ITEMS, orderBy: { createdAt: 'desc' } });
    return rows.map((r) => this.toOrder(r));
  }

  async findOne(id: string, user?: AuthUser): Promise<Order> {
    const row = await this.prisma.order.findUnique({ where: { id }, include: WITH_ITEMS });
    if (!row) throw new NotFoundException('Order not found');
    if (row.userId && row.userId !== user?.sub && user?.role !== 'ADMIN') {
      throw new ForbiddenException();
    }
    return this.toOrder(row);
  }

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
  courier: row.courier ?? undefined,
  trackingNumber: row.trackingNumber ?? undefined,
  createdAt: row.createdAt.toISOString(),
  });
}
