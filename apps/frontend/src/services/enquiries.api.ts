import type { AdminEnquiry, AdminEnquiryUpdate, EnquiryInput, EnquiryStatus, Paginated } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: ask for a bulk quote or a call-back from a corporate gift page. */
export const enquiriesApi = {
  send: (input: EnquiryInput) => http<{ id: string }>('/enquiries', 'POST', input),
};

/** Admin: corporate enquiries, newest first. */
export const adminEnquiriesApi = {
  list: (q: { status?: EnquiryStatus; search?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (q.status) p.set('status', q.status);
    if (q.search) p.set('search', q.search);
    if (q.page) p.set('page', String(q.page));
    return http<Paginated<AdminEnquiry> & { newCount: number }>(`/admin/enquiries?${p}`);
  },
  update: (id: string, input: AdminEnquiryUpdate) => http<AdminEnquiry>(`/admin/enquiries/${id}`, 'PUT', input),
  remove: (id: string) => http<void>(`/admin/enquiries/${id}`, 'DELETE'),
};
