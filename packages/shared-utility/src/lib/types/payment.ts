/** Online payments (Razorpay). Cash on delivery needs none of this. */

/** What the storefront needs to know before checkout: can shoppers pay online right now? */
export interface PaymentConfig {
  /** False while the server has no Razorpay keys: checkout then offers cash on delivery only. */
  online: boolean;
}

/** Everything Razorpay's payment window needs to take payment for one order. */
export interface RazorpayCheckout {
  /** Public key id (rzp_test_… / rzp_live_…); the secret never leaves the server. */
  keyId: string;
  /** Razorpay's order id (order_…), created by our server for the order total. */
  razorpayOrderId: string;
  /** In paise. */
  amount: number;
  currency: string;
  /** Our order id, e.g. EG-1A2B3C4D. */
  orderId: string;
  name: string;
  email: string;
  phone: string;
}

/** What Razorpay hands back after a successful payment; the server checks the signature. */
export interface RazorpayPaymentResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/** Unpaid online orders are cancelled (and their stock returned) after this long. */
export const UNPAID_ORDER_MINUTES = 30;
