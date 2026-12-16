import type { AddressInput, SavedAddress } from '@ecotrivia/shared-utility';
import { http } from './http';

/** The signed-in shopper's saved addresses. Every change answers with the whole list (default first). */
export const addressesApi = {
  list: () => http<SavedAddress[]>('/addresses'),
  create: (input: AddressInput) => http<SavedAddress[]>('/addresses', 'POST', input),
  update: (id: string, input: AddressInput) => http<SavedAddress[]>(`/addresses/${id}`, 'PUT', input),
  makeDefault: (id: string) => http<SavedAddress[]>(`/addresses/${id}/default`, 'POST'),
  remove: (id: string) => http<SavedAddress[]>(`/addresses/${id}`, 'DELETE'),
};
