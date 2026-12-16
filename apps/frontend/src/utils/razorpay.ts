import type { RazorpayCheckout, RazorpayPaymentResult } from '@ecotrivia/shared-utility';

/** Razorpay's payment window script: loaded only when someone pays online. */
const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

interface RazorpayInstance {
  open(): void;
  on(event: 'payment.failed', handler: (res: { error?: { description?: string } }) => void): void;
}
type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let loading: Promise<RazorpayConstructor> | undefined;

/** The Razorpay constructor, loading its script once. */
function loadRazorpay(): Promise<RazorpayConstructor> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  loading ??= new Promise<RazorpayConstructor>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('Payment window failed to load')));
    script.onerror = () => {
      loading = undefined; // try again next time
      script.remove();
      reject(new Error('Couldn’t load the payment window. Check your connection and try again.'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

export type RazorpayOutcome =
  | { kind: 'paid'; result: RazorpayPaymentResult }
  /** Closed without paying; `error` is Razorpay's reason if a try failed first. */
  | { kind: 'closed'; error?: string };

/**
 * Opens Razorpay's payment window for one order and waits until it is paid or closed.
 * A failed try keeps the window open (Razorpay lets the shopper try again or pick another method).
 */
export async function openRazorpay(
  checkout: RazorpayCheckout & { timeout: number },
  options: { method?: 'upi' | 'card'; color: string; description: string },
): Promise<RazorpayOutcome> {
  const Razorpay = await loadRazorpay();
  return new Promise<RazorpayOutcome>((resolve) => {
    let lastError: string | undefined;
    const rzp = new Razorpay({
      key: checkout.keyId,
      order_id: checkout.razorpayOrderId,
      amount: checkout.amount,
      currency: checkout.currency,
      name: 'EcoTrivia',
      description: options.description,
      prefill: { name: checkout.name, email: checkout.email, contact: checkout.phone, ...(options.method && { method: options.method }) },
      notes: { orderId: checkout.orderId },
      theme: { color: options.color },
      timeout: Math.max(60, checkout.timeout),
      retry: { enabled: true },
      handler: (result: RazorpayPaymentResult) => resolve({ kind: 'paid', result }),
      modal: {
        // Ask before closing mid-payment, so a stray tap doesn't lose a UPI request.
        confirm_close: true,
        ondismiss: () => resolve({ kind: 'closed', error: lastError }),
      },
    });
    rzp.on('payment.failed', (res) => {
      lastError = res.error?.description;
    });
    rzp.open();
  });
}
