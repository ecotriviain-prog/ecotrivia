import type { AdminSubscriber, AdminSubscriberList, SubscribeInput, SubscriberStatus } from '@ecotrivia/shared-utility';
import { downloadFile, http } from './http';

/** Storefront: join the newsletter (same answer whether or not the email was already on it). */
export const newsletterApi = {
  subscribe: (input: SubscribeInput) => http<void>('/newsletter', 'POST', input),
};

const query = (q: { status?: SubscriberStatus; search?: string; page?: number }) => {
  const p = new URLSearchParams();
  if (q.status) p.set('status', q.status);
  if (q.search) p.set('search', q.search);
  if (q.page) p.set('page', String(q.page));
  return p.toString();
};

/** Admin: the subscriber list, CSV export, unsubscribe, delete. */
export const adminNewsletterApi = {
  list: (q: { status?: SubscriberStatus; search?: string; page?: number }) => http<AdminSubscriberList>(`/admin/subscribers?${query(q)}`),
  exportCsv: (q: { status?: SubscriberStatus; search?: string }) =>
    downloadFile(`/admin/subscribers/export?${query(q)}`, `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`),
  setStatus: (id: string, status: SubscriberStatus) => http<AdminSubscriber>(`/admin/subscribers/${id}/status`, 'PUT', { status }),
  remove: (id: string) => http<void>(`/admin/subscribers/${id}`, 'DELETE'),
};
