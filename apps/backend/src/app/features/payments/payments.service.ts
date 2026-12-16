import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { isOnlinePayment, ONLINE_PAYMENT_METHODS, PaymentConfig, RazorpayCheckout, ShippingAddress, UNPAID_ORDER_MINUTES } from '@ecotrivia/shared-utility';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { RazorpayClient, RazorpayPayment, RazorpayRefund } from './razorpay.client';
import { RefundsService } from './refunds.service';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

const PROVIDER = 'razorpay';
/** Retries aren't started this close to the automatic cancel. */
const MIN_SECONDS_TO_PAY = 3 * 60;
const SWEEP_EVERY_MS = 5 * 60 * 1000;

/** A Razorpay webhook body (only the parts we read). */
interface RazorpayEvent {
  event: string;
  payload?: { payment?: { entity?: RazorpayPayment }; refund?: { entity?: RazorpayRefund } };
}

/**
 * Online payment for orders placed with UPI or CARD:
 *  1. start: a Razorpay order for the order total, returned for the payment window;
 *  2. verify: the window's signed result is checked, and the order becomes PAID;
 *  3. webhook: Razorpay's own message does the same, in case the shopper closed the page early.
 * Marking paid is idempotent, so 2 and 3 can both arrive. Orders left unpaid are cancelled after
 * UNPAID_ORDER_MINUTES and their stock goes back on the shelf.
 */
@Injectable()
export class PaymentsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PaymentsService.name);
  private sweep?: NodeJS.Timeout;

  constructor(
    private readonly prisma: PrismaService,
    private readonly razorpay: RazorpayClient,
    private readonly refunds: RefundsService,
  ) {}

  private readonly paidListeners: ((orderId: string) => Promise<void>)[] = [];
  private readonly expiredListeners: ((orderId: string) => Promise<void>)[] = [];

  /** Called with the order id once an order is paid (orders sends the confirmation email). */
  onPaid(listener: (orderId: string) => Promise<void>) {
    this.paidListeners.push(listener);
  }

  /** Called with the order id when an unpaid order is cancelled automatically. */
  onExpired(listener: (orderId: string) => Promise<void>) {
    this.expiredListeners.push(listener);
  }

  private notify(listeners: ((orderId: string) => Promise<void>)[], orderId: string) {
    for (const l of listeners) void l(orderId).catch((e) => this.logger.error(`Listener for ${orderId} failed: ${e}`));
  }

  onModuleInit() {
    this.sweep = setInterval(() => void this.cancelUnpaid().catch((e) => this.logger.error(`Unpaid-order sweep failed: ${e}`)), SWEEP_EVERY_MS);
    this.sweep.unref();
  }

  onModuleDestroy() {
    clearInterval(this.sweep);
  }

  /** Can orders be paid online right now? */
  get online(): boolean {
    return this.razorpay.enabled;
  }

  config(): PaymentConfig {
    return { online: this.online };
  }

  /** Opens (or reopens) payment for an order: what Razorpay's payment window needs. */
  async start(orderId: string, user?: AuthUser): Promise<RazorpayCheckout & { timeout: number }> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: { where: { status: { not: 'PAID' } }, orderBy: { createdAt: 'desc' }, take: 1 } },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId && order.userId !== user?.sub && user?.role !== 'ADMIN') throw new ForbiddenException();
    if (!isOnlinePayment(order.paymentMethod)) throw new BadRequestException('This order is paid on delivery');
    if (order.status === 'CANCELLED') throw new BadRequestException('This order was cancelled');
    if (order.status !== 'PENDING') throw new BadRequestException('This order is already paid');

    const secondsLeft = Math.floor((order.createdAt.getTime() + UNPAID_ORDER_MINUTES * 60_000 - Date.now()) / 1000);
    if (secondsLeft < MIN_SECONDS_TO_PAY) {
      throw new BadRequestException('Time to pay for this order has run out. Please place the order again.');
    }

    const amount = Math.round(order.total.toNumber() * 100);
    let payment = order.payments[0];
    // A Razorpay order can take several tries; a new one only if the total changed.
    if (!payment || Math.round(payment.amount.toNumber() * 100) !== amount) {
      const rzp = await this.razorpay.createOrder(amount, order.id, { orderId: order.id });
      payment = await this.prisma.payment.create({
        data: { orderId: order.id, provider: PROVIDER, providerOrderId: rzp.id, amount: order.total, currency: rzp.currency },
      });
    }

    const address = order.shippingAddress as unknown as ShippingAddress;
    return {
      keyId: this.razorpay.publicKey,
      razorpayOrderId: payment.providerOrderId,
      amount,
      currency: payment.currency,
      orderId: order.id,
      name: address.fullName,
      email: order.email,
      phone: address.phone,
      // The window closes a minute before the order would be cancelled.
      timeout: secondsLeft - 60,
    };
  }

  /** The payment window's result: checked against the signature and with Razorpay, then the order is PAID. */
  async verify(dto: VerifyPaymentDto): Promise<{ orderId: string }> {
    const { razorpay_order_id: rzpOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = dto;
    if (!this.razorpay.checkPaymentSignature(rzpOrderId, paymentId, signature)) {
      throw new BadRequestException('We couldn’t confirm this payment. If money was taken, it will be refunded automatically.');
    }
    const row = await this.prisma.payment.findUnique({ where: { providerOrderId: rzpOrderId } });
    if (!row) throw new NotFoundException('Payment not found');

    const payment = await this.captured(await this.razorpay.getPayment(paymentId));
    if (payment.order_id !== rzpOrderId || payment.status !== 'captured') {
      throw new BadRequestException('This payment hasn’t gone through yet. If money was taken, your order will update in a few minutes.');
    }
    await this.markPaid(payment);
    return { orderId: row.orderId };
  }

  /** A Razorpay webhook. Unknown events are acknowledged and ignored. */
  async webhook(rawBody: Buffer | undefined, signature: string | undefined): Promise<void> {
    if (!rawBody || !signature || !this.razorpay.checkWebhookSignature(rawBody, signature)) {
      throw new BadRequestException('Bad signature');
    }
    const body = JSON.parse(rawBody.toString('utf8')) as RazorpayEvent;
    const refund = body.payload?.refund?.entity;
    if (body.event.startsWith('refund.') && refund) {
      await this.refunds.onWebhook(refund);
      return;
    }
    const payment = body.payload?.payment?.entity;
    if (!payment?.order_id) return;

    switch (body.event) {
      case 'payment.authorized':
      case 'payment.captured':
      case 'order.paid': {
        const done = await this.captured(payment);
        if (done.status === 'captured') await this.markPaid(done);
        break;
      }
      case 'payment.failed':
        await this.prisma.payment.updateMany({
          where: { providerOrderId: payment.order_id, status: { not: 'PAID' } },
          data: { status: 'FAILED', error: payment.error_description?.slice(0, 500) ?? 'Payment failed' },
        });
        break;
    }
  }

  /** An authorised payment, captured (when auto-capture is off in the dashboard); others as they are. */
  private async captured(payment: RazorpayPayment): Promise<RazorpayPayment> {
    if (payment.status !== 'authorized') return payment;
    try {
      return await this.razorpay.capture(payment.id, payment.amount, payment.currency);
    } catch {
      // Captured meanwhile by the other path (verify / webhook): read it again.
      return this.razorpay.getPayment(payment.id);
    }
  }

  /** Records a captured payment and moves its order from PENDING to PAID. Safe to call twice. */
  private async markPaid(payment: RazorpayPayment): Promise<void> {
    const row = await this.prisma.payment.findUnique({ where: { providerOrderId: payment.order_id ?? '' }, include: { order: true } });
    if (!row) {
      this.logger.warn(`Captured payment ${payment.id} for unknown Razorpay order ${payment.order_id}`);
      return;
    }
    if (Math.round(row.amount.toNumber() * 100) !== payment.amount) {
      this.logger.error(`Payment ${payment.id} amount ${payment.amount} doesn't match order ${row.orderId}; not marked paid`);
      return;
    }

    const becamePaid = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.payment.updateMany({
        where: { id: row.id, status: { not: 'PAID' } },
        data: { status: 'PAID', providerPaymentId: payment.id, method: payment.method ?? null, error: null, paidAt: new Date() },
      });
      if (!count) return false; // already recorded

      const moved = await tx.order.updateMany({ where: { id: row.orderId, status: 'PENDING' }, data: { status: 'PAID' } });
      if (moved.count) {
        await tx.orderEvent.create({
          data: { orderId: row.orderId, status: 'PAID', note: `Paid online${payment.method ? ` (${payment.method})` : ''} · Razorpay ${payment.id}` },
        });
        return true;
      }
      // Paid after the order was cancelled (e.g. right at the time limit): the money goes straight back.
      const order = await tx.order.findUniqueOrThrow({ where: { id: row.orderId } });
      await tx.orderEvent.create({
        data: { orderId: row.orderId, status: order.status, note: `Payment ${payment.id} arrived after the order was ${order.status.toLowerCase()}: refunding it` },
      });
      this.logger.warn(`Order ${row.orderId} is ${order.status} but payment ${payment.id} was captured: refunding it`);
      return 'late' as const;
    });

    if (becamePaid === true) this.notify(this.paidListeners, row.orderId);
    if (becamePaid === 'late') await this.refunds.refundOrder(row.orderId);
  }

  /** Cancels online-payment orders still unpaid after UNPAID_ORDER_MINUTES and returns their stock. */
  async cancelUnpaid(): Promise<number> {
    const before = new Date(Date.now() - UNPAID_ORDER_MINUTES * 60_000);
    const stale = await this.prisma.order.findMany({
      where: { status: 'PENDING', paymentMethod: { in: [...ONLINE_PAYMENT_METHODS] }, createdAt: { lt: before } },
      include: { items: true },
      take: 100,
    });
    let cancelled = 0;
    for (const order of stale) {
      await this.prisma.$transaction(async (tx) => {
        const { count } = await tx.order.updateMany({ where: { id: order.id, status: 'PENDING' }, data: { status: 'CANCELLED' } });
        if (!count) return; // paid or changed meanwhile
        for (const item of order.items) {
          if (item.variantId) {
            await tx.productVariant.updateMany({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
          }
        }
        await tx.orderEvent.create({
          data: { orderId: order.id, status: 'CANCELLED', note: `Cancelled automatically: not paid within ${UNPAID_ORDER_MINUTES} minutes` },
        });
        cancelled++;
      }).then(() => this.notify(this.expiredListeners, order.id));
    }
    if (cancelled) this.logger.log(`Cancelled ${cancelled} unpaid online order(s)`);
    return cancelled;
  }
}
