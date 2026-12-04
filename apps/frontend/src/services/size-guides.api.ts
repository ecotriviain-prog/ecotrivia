import type { AdminSizeGuide, SizeGuideInput } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Admin: shared size charts (shoppers get a product's chart with the product). */
export const adminSizeGuidesApi = {
  list: () => http<AdminSizeGuide[]>('/admin/size-guides'),
  create: (input: SizeGuideInput) => http<AdminSizeGuide>('/admin/size-guides', 'POST', input),
  update: (id: string, input: SizeGuideInput) => http<AdminSizeGuide>(`/admin/size-guides/${id}`, 'PUT', input),
  remove: (id: string) => http<void>(`/admin/size-guides/${id}`, 'DELETE'),
};
