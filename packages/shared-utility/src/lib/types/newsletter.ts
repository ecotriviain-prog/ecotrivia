/**
 * Newsletter sign-ups from the footer and the home page. Signing up never says whether an email
 * was already on the list (so the form can't be used to look people up).
 */

export type SubscribeSource = 'FOOTER' | 'HOME' | 'CHECKOUT' | 'ACCOUNT';
export type SubscriberStatus = 'SUBSCRIBED' | 'UNSUBSCRIBED';
export const SUBSCRIBER_STATUS_LABEL: Record<SubscriberStatus, string> = { SUBSCRIBED: 'Subscribed', UNSUBSCRIBED: 'Unsubscribed' };

export const NEWSLETTER_EMAIL_MAX = 200;

export interface SubscribeInput {
  email: string;
  source: SubscribeSource;
}

export interface AdminSubscriber {
  id: string;
  email: string;
  status: SubscriberStatus;
  source: SubscribeSource;
  createdAt: string;
  unsubscribedAt?: string;
}

export interface AdminSubscriberList {
  items: AdminSubscriber[];
  total: number;
  page: number;
  pageSize: number;
  /** Everyone currently subscribed, whatever the filter. */
  subscribedCount: number;
}
