import { createHmac } from 'crypto';
import { RazorpayClient } from './razorpay.client';

const config = (values: Record<string, string | undefined>) => ({ get: (k: string) => values[k] }) as never;
const client = new RazorpayClient(
  config({ 'razorpay.keyId': 'rzp_test_abc', 'razorpay.keySecret': 'key-secret', 'razorpay.webhookSecret': 'hook-secret' }),
);
const sign = (secret: string, data: string) => createHmac('sha256', secret).update(data).digest('hex');

describe('Razorpay signatures', () => {
  it('accepts the payment window signature made with the key secret', () => {
    expect(client.checkPaymentSignature('order_1', 'pay_1', sign('key-secret', 'order_1|pay_1'))).toBe(true);
  });

  it('refuses a signature for another payment, another secret or of another length', () => {
    expect(client.checkPaymentSignature('order_1', 'pay_2', sign('key-secret', 'order_1|pay_1'))).toBe(false);
    expect(client.checkPaymentSignature('order_1', 'pay_1', sign('other', 'order_1|pay_1'))).toBe(false);
    expect(client.checkPaymentSignature('order_1', 'pay_1', 'short')).toBe(false);
  });

  it('checks webhook bodies byte for byte with the webhook secret', () => {
    const body = '{"event":"payment.captured"}';
    expect(client.checkWebhookSignature(Buffer.from(body), sign('hook-secret', body))).toBe(true);
    expect(client.checkWebhookSignature(Buffer.from(body + ' '), sign('hook-secret', body))).toBe(false);
  });

  it('is off without keys', () => {
    expect(new RazorpayClient(config({})).enabled).toBe(false);
    expect(client.enabled).toBe(true);
  });
});
