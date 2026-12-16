import type { AccountSummary } from '@ecotrivia/shared-utility';
import { http } from './http';

/** The signed-in shopper's account header and email choices. */
export const accountApi = {
  summary: () => http<AccountSummary>('/users/me/summary'),
  setNewsletter: (subscribed: boolean) => http<AccountSummary>('/users/me/newsletter', 'PUT', { subscribed }),
};
