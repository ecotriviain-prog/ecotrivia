import type {
  AdminReview, MediaAsset, MyReviewState, Paginated, ProductReviews, ReviewInput, ReviewSort, ReviewStatus,
} from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: read a product's reviews; signed-in buyers write their own. */
export const reviewsApi = {
  list: (slug: string, sort: ReviewSort, page: number) =>
    http<ProductReviews>(`/products/${encodeURIComponent(slug)}/reviews?sort=${sort}&page=${page}`),
  mine: (slug: string) => http<MyReviewState>(`/products/${encodeURIComponent(slug)}/reviews/mine`),
  save: (slug: string, input: ReviewInput) => http<MyReviewState>(`/products/${encodeURIComponent(slug)}/reviews/mine`, 'PUT', input),
  remove: (slug: string) => http<void>(`/products/${encodeURIComponent(slug)}/reviews/mine`, 'DELETE'),
  uploadPhoto: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return http<MediaAsset>('/reviews/photos', 'POST', form);
  },
  discardPhoto: (id: string) => http<void>(`/reviews/photos/${id}`, 'DELETE'),
};

/** Admin: every review; hide, show again or delete. */
export const adminReviewsApi = {
  list: (q: { status?: ReviewStatus; search?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (q.status) p.set('status', q.status);
    if (q.search) p.set('search', q.search);
    if (q.page) p.set('page', String(q.page));
    return http<Paginated<AdminReview>>(`/admin/reviews?${p}`);
  },
  setStatus: (id: string, status: ReviewStatus) => http<void>(`/admin/reviews/${id}/status`, 'PUT', { status }),
  remove: (id: string) => http<void>(`/admin/reviews/${id}`, 'DELETE'),
};
