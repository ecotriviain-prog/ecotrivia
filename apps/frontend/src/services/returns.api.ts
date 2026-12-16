import type { AdminReturn, AdminReturnList, AdminReturnQuery, MediaAsset, OrderReturns, ReturnActionInput, ReturnInput, ReturnRequest } from '@ecotrivia/shared-utility';
import { http, toQueryString } from './http';

/** The signed-in shopper's returns and "arrived damaged" reports. */
export const returnsApi = {
  forOrder: (orderId: string) => http<OrderReturns>(`/orders/${encodeURIComponent(orderId)}/returns`),
  create: (orderId: string, input: ReturnInput) => http<ReturnRequest>(`/orders/${encodeURIComponent(orderId)}/returns`, 'POST', input),
  withdraw: (id: string) => http<ReturnRequest>(`/returns/${encodeURIComponent(id)}/withdraw`, 'POST'),
  uploadPhoto: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return http<MediaAsset>('/returns/photos', 'POST', form);
  },
  discardPhoto: (id: string) => http<void>(`/returns/photos/${encodeURIComponent(id)}`, 'DELETE'),
};

/** Admin: return requests and the team's steps on them. */
export const adminReturnsApi = {
  list: (query: AdminReturnQuery = {}) => http<AdminReturnList>(`/admin/returns${toQueryString(query)}`),
  forOrder: (orderId: string) => http<AdminReturn[]>(`/admin/orders/${encodeURIComponent(orderId)}/returns`),
  act: (id: string, input: ReturnActionInput) => http<AdminReturn>(`/admin/returns/${encodeURIComponent(id)}/status`, 'PATCH', input),
};
