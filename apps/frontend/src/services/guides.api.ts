import type { AdminGuide, Guide, GuideCard, GuideInput } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: published plant care guides. */
export const guidesApi = {
  list: () => http<GuideCard[]>('/guides'),
  bySlug: (slug: string) => http<Guide>(`/guides/${encodeURIComponent(slug)}`),
  /** Guides for a product's page or a collection's (best match first, at most three). */
  related: ({ product, category }: { product?: string; category?: string }) =>
    http<GuideCard[]>(`/guides/related?${new URLSearchParams(product ? { product } : { category: category ?? '' })}`),
};

/** Admin: every guide, drafts included. */
export const adminGuidesApi = {
  list: () => http<AdminGuide[]>('/admin/guides'),
  create: (input: GuideInput) => http<AdminGuide>('/admin/guides', 'POST', input),
  update: (id: string, input: GuideInput) => http<AdminGuide>(`/admin/guides/${id}`, 'PUT', input),
  remove: (id: string) => http<void>(`/admin/guides/${id}`, 'DELETE'),
};
