import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Order, ShippingAddress } from '@ecotrivia/shared-utility';
import type { Prisma } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { MailService } from '../../mail/mail.service';
import { CartService } from '../cart/cart.service';
import { CreateOrderDto } from './dto/create-order.dto';

const WITH_ITEMS = { items: { orderBy: { lineNo: 'asc' } } } satisfies Prisma.OrderInclude;
type OrderRow = Prisma.OrderGetPayload<{ include: typeof WITH_ITEMS }>;

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cart: CartService,
    private readonly mail: MailService,
  ) {}

  /**
   * Places an order in one transaction: reserve stock (fails if any line is short),
   * write the order + item snapshots, empty the cart. Nothing is saved if any step fails.
   */
  async create(dto: CreateOrderDto, user?: JwtPayload): Promise<Order> {
    const cart = await this.cart.get(dto.cartId);
    if (cart.items.length === 0) throw new BadRequestException('Your cart is empty');

    const row = await this.prisma.$transaction(async (tx) => {
      for (const item of cart.items) {
        const { count } = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (count === 0) throw new BadRequestException(`Not enough stock left for "${item.name}"`);
      }

      const order = await tx.order.create({
        data: {
          id: `EG-${randomUUID().slice(0, 8).toUpperCase()}`,
          userId: user?.sub,
          email: dto.email,
          paymentMethod: dto.paymentMethod,
          shippingAddress: { ...dto.shippingAddress },
          subtotal: cart.subtotal,
          shipping: cart.shipping,
          total: cart.total,
          // TODO: integrate a payment gateway (e.g. Razorpay/Stripe) and set PAID on webhook.
          status: 'PENDING',
          items: {
            create: cart.items.map((i, index) => ({
              lineNo: index + 1,
              productId: i.productId,
              productSlug: i.slug,
              productName: i.name,
              unitPrice: i.unitPrice,
              quantity: i.quantity,
              imageUrl: i.imageUrl,
            })),
          },
        },
        include: WITH_ITEMS,
      });

      await tx.cart.update({ where: { id: dto.cartId }, data: { updatedAt: new Date(), items: { deleteMany: {} } } });
      return order;
    });

    const order = toOrder(row);
    await this.mail.sendOrderConfirmation(order);
    return order;
  }

  async findMine(userId: string): Promise<Order[]> {
    const rows = await this.prisma.order.findMany({ where: { userId }, include: WITH_ITEMS, orderBy: { createdAt: 'desc' } });
    return rows.map(toOrder);
  }

  async findAll(): Promise<Order[]> {
    const rows = await this.prisma.order.findMany({ include: WITH_ITEMS, orderBy: { createdAt: 'desc' } });
    return rows.map(toOrder);
  }

  async findOne(id: string, user?: JwtPayload): Promise<Order> {
    const row = await this.prisma.order.findUnique({ where: { id }, include: WITH_ITEMS });
    if (!row) throw new NotFoundException('Order not found');
    if (row.userId && row.userId !== user?.sub && user?.role !== 'ADMIN') {
      throw new ForbiddenException();
    }
    return toOrder(row);
  }
}

const toOrder = (row: OrderRow): Order => ({
  id: row.id,
  userId: row.userId ?? undefined,
  email: row.email,
  items: row.items.map((i) => ({
    productId: i.productId ?? '',
    slug: i.productSlug,
    name: i.productName,
    unitPrice: i.unitPrice.toNumber(),
    quantity: i.quantity,
    imageUrl: i.imageUrl ?? undefined,
  })),
  shippingAddress: row.shippingAddress as unknown as ShippingAddress,
  paymentMethod: row.paymentMethod,
  subtotal: toNumber(row.subtotal) ?? 0,
  shipping: toNumber(row.shipping) ?? 0,
  total: toNumber(row.total) ?? 0,
  status: row.status,
  createdAt: row.createdAt.toISOString(),
});
