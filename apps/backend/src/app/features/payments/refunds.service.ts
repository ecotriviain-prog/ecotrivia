import { HttpException, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { formatPrice } from '@ecotrivia/shared-utility';
import { Prisma, type RefundStatus } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { RazorpayClient, RazorpayRefund } from './razorpay.client';

/** What happened when money was sent back. */
export type RefundOutcome = 'none' | 'started' | 'failed';

/** A refund that settled at Razorpay after it was started (webhook or check). */
export interface RefundSettled {
  orderId: string;
  amount: number;
  /** Set for a return's refund; absent for a cancelled order's. */
  returnId?: string;
  status: 'PROCESSED' | 'FAILED';
}

const STATUS: Record<RazorpayRefund['status'], RefundStatus> = { pending: 'PENDING', processed: 'PROCESSED', failed: 'FAILED' };
/** A refund only moves forward: Razorpay's messages can arrive late or out of order. */
const RANK: Record<RefundStatus, number> = { PENDING: 0, FAILED: 1, PROCESSED: 2 };
/** Refunds still pending are checked with Razorpay this often, in case a webhook never arrives. */
const CHECK_EVERY_MS = 30 * 60 * 1000;

const noteOf = (r: RazorpayRefund, key: string) => (r.notes && !Array.isArray(r.notes) ? r.notes[key] : undefined);

/**
 * Sends money back through Razorpay's refund API and follows each refund with Razorpay's webhook
 * (refund.processed / refund.failed). Two kinds: a cancelled order's whole payment (one row per
 * payment with no return) and a return's amount (one row per return request, part of the payment).
 * Those unique rows mean a retry never refunds twice. Anything that fails is recorded on the refund
 * and in the order's history for the team to refund by hand.
 */
@Injectable()
export class RefundsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RefundsService.name);
  private timer?: NodeJS.Timeout;
  private first?: NodeJS.Timeout;

  constructor(
    private readonly prisma: PrismaService,
    private readonly razorpay: RazorpayClient,
  ) {}

  private readonly listeners: ((e: RefundSettled) => Promise<void>)[] = [];

  /** Called when a refund goes through or fails at Razorpay after it started (orders and returns email the shopper). */
  onSettled(listener: (e: RefundSettled) => Promise<void>) {
    this.listeners.push(listener);
  }

  private settled(e: RefundSettled) {
    for (const l of this.listeners) void l(e).catch((err) => this.logger.error(`Refund listener for ${e.orderId} failed: ${err}`));
  }

  /** Checked a minute after start (catching up after a deploy), then every CHECK_EVERY_MS. */
  onModuleInit() {
    const check = () => void this.checkPending().catch((e) => this.logger.error(`Refund check failed: ${e}`));
    this.first = setTimeout(check, 60_000);
    this.timer = setInterval(check, CHECK_EVERY_MS);
    this.first.unref();
    this.timer.unref();
  }

  onModuleDestroy() {
    clearTimeout(this.first);
    clearInterval(this.timer);
  }

  /**
   * Asks Razorpay about refunds still pending (webhooks can be missed or not set up),
   * and records what it says the same way as its webhook. Returns how many were checked.
   */
  async checkPending(): Promise<number> {
    if (!this.razorpay.enabled) return 0;
    const rows = await this.prisma.refund.findMany({
      where: { status: 'PENDING', providerRefundId: { not: null }, updatedAt: { lt: new Date(Date.now() - 60_000) } },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });
    for (const row of rows) {
      try {
        await this.onWebhook(await this.razorpay.getRefund(row.providerRefundId as string));
      } catch (err) {
        this.logger.error(`Checking refund ${row.providerRefundId} failed: ${(err as Error).message}`);
      }
    }
    return rows.length;
  }

  /** A cancelled order: refunds every paid online payment not refunded yet (normally one). Never throws. */
  async refundOrder(orderId: string): Promise<RefundOutcome> {
    try {
      const payments = await this.prisma.payment.findMany({
        where: { orderId, status: 'PAID', providerPaymentId: { not: null }, refunds: { none: { returnId: null, status: { not: 'FAILED' } } } },
      });
      let outcome: RefundOutcome = 'none';
      for (const p of payments) {
        const result = await this.refundPayment(orderId, p.id, p.providerPaymentId as string, p.amount);
        if (result === 'failed' || outcome === 'none') outcome = result;
      }
      return outcome;
    } catch (err) {
      this.logger.error(`Refund for order ${orderId} failed: ${(err as Error).message}`);
      return 'failed';
    }
  }

  /**
   * A return: refunds `amount` of the order's online payment. 'started' also when it was already
   * under way; 'failed' with Razorpay's reason. Never throws.
   */
  async refundReturn(orderId: string, returnId: string, amount: Prisma.Decimal): Promise<{ outcome: Exclude<RefundOutcome, 'none'>; error?: string }> {
    try {
      const payment = await this.prisma.payment.findFirst({
        where: { orderId, status: 'PAID', providerPaymentId: { not: null } },
        orderBy: { createdAt: 'desc' },
        include: { refunds: true },
      });
      if (!payment) return { outcome: 'failed', error: 'This order has no online payment to refund. Refund it by hand.' };
      const mine = payment.refunds.find((r) => r.returnId === returnId);
      if (mine && mine.status !== 'FAILED') return { outcome: 'started' };
      const used = payment.refunds.filter((r) => r.returnId !== returnId && r.status !== 'FAILED').reduce((sum, r) => sum.add(r.amount), new Prisma.Decimal(0));
      if (used.add(amount).gt(payment.amount)) {
        return { outcome: 'failed', error: `Only ${formatPrice(payment.amount.sub(used).toNumber())} of the payment is left to refund. Refund the rest by hand.` };
      }
      const outcome = await this.refundPayment(orderId, payment.id, payment.providerPaymentId as string, amount, returnId);
      if (outcome !== 'failed') return { outcome: 'started' };
      const row = await this.prisma.refund.findUnique({ where: { returnId }, select: { error: true } });
      return { outcome, error: row?.error ?? 'Razorpay could not refund it' };
    } catch (err) {
      this.logger.error(`Refund for return ${returnId} failed: ${(err as Error).message}`);
      return { outcome: 'failed', error: (err as Error).message };
    }
  }

  private async refundPayment(orderId: string, paymentId: string, providerPaymentId: string, amount: Prisma.Decimal, returnId?: string): Promise<RefundOutcome> {
    const claim = await this.claim(orderId, paymentId, amount, returnId);
    if (!claim) return 'none'; // someone else is refunding it right now
    const what = `${formatPrice(amount.toNumber())}${returnId ? ` for return ${returnId}` : ''}`;

    // Only a refund still PENDING is changed here: Razorpay's webhook may already have moved it on.
    const fail = async (why: string) => {
      const { count } = await this.prisma.refund.updateMany({ where: { id: claim, status: 'PENDING' }, data: { status: 'FAILED', error: why.slice(0, 500) } });
      if (!count) return 'started' as const;
      await this.log(orderId, `Automatic refund of ${what} failed (${why}): refund it in the Razorpay dashboard`);
      this.logger.error(`Refund of payment ${providerPaymentId} (order ${orderId}${returnId ? `, return ${returnId}` : ''}) failed: ${why}`);
      return 'failed' as const;
    };
    if (!this.razorpay.enabled) return fail('online payments are switched off');

    let refund: RazorpayRefund;
    let existing = false;
    try {
      refund = await this.razorpay.refund(providerPaymentId, Math.round(amount.toNumber() * 100), { orderId, ...(returnId && { returnId }) });
    } catch (err) {
      // Refused, maybe because it was already refunded: record that one. A return's refund is
      // recognised by its note; a cancellation's by being any refund of the payment.
      const earlier = await this.razorpay.listRefunds(providerPaymentId).catch(() => []);
      const found = earlier.find((r) => r.status !== 'failed' && (returnId ? noteOf(r, 'returnId') === returnId : true));
      if (!found) return fail(reasonOf(err));
      refund = found;
      existing = true;
    }
    const status = STATUS[refund.status] ?? 'PENDING';
    if (status === 'FAILED') {
      await this.prisma.refund.updateMany({ where: { id: claim, status: 'PENDING' }, data: { providerRefundId: refund.id } });
      return fail('Razorpay could not process it');
    }
    const { count } = await this.prisma.refund.updateMany({
      where: { id: claim, status: 'PENDING' },
      data: { providerRefundId: refund.id, status, error: null, processedAt: status === 'PROCESSED' ? new Date() : null },
    });
    // Test mode (and some instant refunds) are done at once: tell the shopper now.
    if (count && status === 'PROCESSED') this.settled({ orderId, amount: amount.toNumber(), returnId, status });
    await this.log(
      orderId,
      existing ? `Found an earlier refund of ${what} at Razorpay (${refund.id}) and recorded it` : `Refund of ${what} started · Razorpay ${refund.id}`,
    );
    return 'started';
  }

  /**
   * Takes the refund's slot (the payment's cancellation refund, or the return's): a new row, or a
   * failed one tried again. Undefined if it's taken.
   */
  private async claim(orderId: string, paymentId: string, amount: Prisma.Decimal, returnId?: string): Promise<string | undefined> {
    try {
      return (await this.prisma.refund.create({ data: { orderId, paymentId, amount, returnId: returnId ?? null } })).id;
    } catch (err) {
      if (!(err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')) throw err;
    }
    const slot = returnId ? { returnId } : { paymentId, returnId: null };
    const { count } = await this.prisma.refund.updateMany({ where: { ...slot, status: 'FAILED' }, data: { status: 'PENDING', error: null, amount } });
    if (!count) return undefined;
    return (await this.prisma.refund.findFirstOrThrow({ where: slot })).id;
  }

  /**
   * Razorpay's refund messages. Matched to our refund by its id, or to one of ours still waiting for
   * its id (same amount). A refund made by hand in the dashboard on a cancelled order is recorded as
   * its refund, so it shows on the order; other unknown refunds aren't tracked.
   */
  async onWebhook(entity: RazorpayRefund): Promise<void> {
    const status = STATUS[entity.status];
    if (!status) return;
    const payment = await this.prisma.payment.findUnique({
      where: { providerPaymentId: entity.payment_id },
      include: { refunds: true, order: { select: { status: true } } },
    });
    if (!payment) {
      this.logger.warn(`Refund ${entity.id} for unknown payment ${entity.payment_id}`);
      return;
    }
    const amount = new Prisma.Decimal(entity.amount).div(100);
    const row =
      payment.refunds.find((r) => r.providerRefundId === entity.id) ??
      payment.refunds.find((r) => !r.providerRefundId && r.status === 'PENDING' && r.amount.equals(amount));
    if (row?.providerRefundId === entity.id && RANK[status] <= RANK[row.status]) return;
    if (!row && (payment.order.status !== 'CANCELLED' || payment.refunds.some((r) => r.returnId === null))) return;

    const data = {
      providerRefundId: entity.id,
      status,
      error: status === 'FAILED' ? 'Razorpay could not process the refund' : null,
      processedAt: status === 'PROCESSED' ? new Date() : null,
    };
    if (row) await this.prisma.refund.update({ where: { id: row.id }, data });
    else await this.prisma.refund.create({ data: { orderId: payment.orderId, paymentId: payment.id, amount, ...data } });

    const what = `${formatPrice(amount.toNumber())}${row?.returnId ? ` for return ${row.returnId}` : ''}`;
    if (status === 'PROCESSED') await this.log(payment.orderId, `Refund of ${what} completed · Razorpay ${entity.id}`);
    if (status === 'FAILED') await this.log(payment.orderId, `Refund of ${what} failed at Razorpay (${entity.id}): refund it by hand`);
    if (status !== 'PENDING') this.settled({ orderId: payment.orderId, amount: amount.toNumber(), returnId: row?.returnId ?? undefined, status });
  }

  /** A line in the order's history for the team (the shopper's timeline shows only status steps). */
  private async log(orderId: string, note: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, select: { status: true } });
    if (order) await this.prisma.orderEvent.create({ data: { orderId, status: order.status, note, actor: 'Razorpay' } });
  }
}

/** Razorpay's own words when it refused, else the error's message. */
const reasonOf = (err: unknown): string => {
  const cause = err instanceof HttpException ? (err.cause as Error | undefined)?.message : undefined;
  return cause || (err as Error).message || 'unknown error';
};
