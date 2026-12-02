import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Order } from '@e-garden/shared-utility';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { MailService } from '../../mail/mail.service';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  private readonly orders: Order[] = [];

  constructor(
    private readonly cart: CartService,
    private readonly products: ProductsService,
    private readonly mail: MailService,
  ) {}

  async create(dto: CreateOrderDto, user?: JwtPayload): Promise<Order> {
    const cart = this.cart.get(dto.cartId);
    if (cart.items.length === 0) throw new BadRequestException('Your cart is empty');

    cart.items.forEach((item) => this.products.reserveStock(item.productId, item.quantity));

    const order: Order = {
      id: `EG-${randomUUID().slice(0, 8).toUpperCase()}`,
      userId: user?.sub,
      email: dto.email,
      items: cart.items.map((i) => ({ ...i })),
      shippingAddress: dto.shippingAddress,
      paymentMethod: dto.paymentMethod,
      subtotal: cart.subtotal,
      shipping: cart.shipping,
      total: cart.total,
      // TODO: integrate a payment gateway (e.g. Razorpay/Stripe) and set PAID on webhook.
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    this.orders.push(order);
    this.cart.clear(dto.cartId);
    await this.mail.sendOrderConfirmation(order);
    return order;
  }

  findMine(userId: string): Order[] {
    return this.orders.filter((o) => o.userId === userId).reverse();
  }

  findAll(): Order[] {
    return [...this.orders].reverse();
  }

  findOne(id: string, user?: JwtPayload): Order {
    const order = this.orders.find((o) => o.id === id);
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId && order.userId !== user?.sub && user?.role !== 'ADMIN') {
      throw new ForbiddenException();
    }
    return order;
  }
}
