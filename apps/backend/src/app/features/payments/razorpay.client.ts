import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';

const API = 'https://api.razorpay.com/v1';

/** The parts of a Razorpay order we use. */
export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  status: 'created' | 'attempted' | 'paid';
}

/** The parts of a Razorpay payment we use. */
export interface RazorpayPayment {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
  method?: string;
  error_description?: string | null;
}

/** The parts of a Razorpay refund we use. */
export interface RazorpayRefund {
  id: string;
  payment_id: string;
  amount: number;
  status: 'pending' | 'processed' | 'failed';
  /** What we sent with it (orderId, returnId). */
  notes?: Record<string, string> | unknown[];
}

/** Same length and same bytes, compared in constant time. */
const sameText = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

const hmac = (secret: string, data: string | Buffer) => createHmac('sha256', secret).update(data).digest('hex');

/**
 * Talks to Razorpay's REST API (keys from RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) and checks
 * Razorpay's signatures. Nothing else in the app knows Razorpay's URLs or how it signs.
 */
@Injectable()
export class RazorpayClient {
  private readonly logger = new Logger(RazorpayClient.name);
  private readonly keyId?: string;
  private readonly keySecret?: string;
  private readonly webhookSecret?: string;

  constructor(config: ConfigService) {
    this.keyId = config.get<string>('razorpay.keyId');
    this.keySecret = config.get<string>('razorpay.keySecret');
    this.webhookSecret = config.get<string>('razorpay.webhookSecret');
    if (this.enabled) {
      this.logger.log(`Online payments: Razorpay ${this.keyId?.startsWith('rzp_live_') ? 'LIVE' : 'test'} mode`);
    } else {
      this.logger.warn('Online payments off: set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to turn them on');
    }
  }

  /** Both keys are set. */
  get enabled(): boolean {
    return Boolean(this.keyId && this.keySecret);
  }

  /** The public key id, for the payment window. */
  get publicKey(): string {
    return this.keys().id;
  }

  /** A Razorpay order for an amount in paise; `receipt` is our order id. */
  createOrder(amount: number, receipt: string, notes: Record<string, string>): Promise<RazorpayOrder> {
    return this.call<RazorpayOrder>('POST', '/orders', { amount, currency: 'INR', receipt, notes });
  }

  getPayment(paymentId: string): Promise<RazorpayPayment> {
    return this.call<RazorpayPayment>('GET', `/payments/${encodeURIComponent(paymentId)}`);
  }

  /** Takes the money for an authorised payment (only needed if auto-capture is off in the dashboard). */
  capture(paymentId: string, amount: number, currency: string): Promise<RazorpayPayment> {
    return this.call<RazorpayPayment>('POST', `/payments/${encodeURIComponent(paymentId)}/capture`, { amount, currency });
  }

  /** Sends back `amount` paise of a captured payment (normal speed: 5–7 working days). */
  refund(paymentId: string, amount: number, notes: Record<string, string>): Promise<RazorpayRefund> {
    return this.call<RazorpayRefund>('POST', `/payments/${encodeURIComponent(paymentId)}/refund`, { amount, speed: 'normal', notes });
  }

  /** Every refund of a payment, newest first (also those made by hand in the dashboard). */
  async listRefunds(paymentId: string): Promise<RazorpayRefund[]> {
    return (await this.call<{ items: RazorpayRefund[] }>('GET', `/payments/${encodeURIComponent(paymentId)}/refunds`)).items ?? [];
  }

  getRefund(refundId: string): Promise<RazorpayRefund> {
    return this.call<RazorpayRefund>('GET', `/refunds/${encodeURIComponent(refundId)}`);
  }

  /** The signature the payment window returns: HMAC-SHA256 of "order_id|payment_id" with the key secret. */
  checkPaymentSignature(razorpayOrderId: string, paymentId: string, signature: string): boolean {
    return sameText(hmac(this.keys().secret, `${razorpayOrderId}|${paymentId}`), signature);
  }

  /** The X-Razorpay-Signature header of a webhook: HMAC-SHA256 of the raw body with the webhook secret. */
  checkWebhookSignature(rawBody: Buffer, signature: string): boolean {
    if (!this.webhookSecret) throw new ServiceUnavailableException('RAZORPAY_WEBHOOK_SECRET is not set');
    return sameText(hmac(this.webhookSecret, rawBody), signature);
  }

  private keys() {
    if (!this.keyId || !this.keySecret) throw new ServiceUnavailableException('Online payments are not available right now');
    return { id: this.keyId, secret: this.keySecret };
  }

  private async call<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    const { id, secret } = this.keys();
    let res: Response;
    try {
      res = await fetch(`${API}${path}`, {
        method,
        headers: {
          Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
          ...(body !== undefined && { 'Content-Type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
      });
    } catch (err) {
      this.logger.error(`Razorpay ${method} ${path} failed: ${(err as Error).message}`);
      throw new ServiceUnavailableException('Couldn’t reach the payment service. Please try again.');
    }
    const data = (await res.json().catch(() => ({}))) as T & { error?: { description?: string } };
    if (!res.ok) {
      this.logger.error(`Razorpay ${method} ${path} → ${res.status}: ${data.error?.description ?? 'no details'}`);
      // Razorpay's reason rides along as the cause (recorded on a failed refund), never shown to shoppers.
      throw new ServiceUnavailableException('The payment service refused the request. Please try again.', {
        cause: new Error(data.error?.description ?? `HTTP ${res.status}`),
      });
    }
    return data;
  }
}
