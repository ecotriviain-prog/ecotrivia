import type { AdminHeroSlide, HeroSlide, HeroSlideInput } from '@ecotrivia/shared-utility';
import { http } from './http';

export const heroSlidesApi = {
  /** Banners live on the home page right now. */
  list: () => http<HeroSlide[]>('/hero-slides'),
};

export const adminHeroSlidesApi = {
  list: () => http<AdminHeroSlide[]>('/admin/hero-slides'),
  create: (input: HeroSlideInput) => http<AdminHeroSlide>('/admin/hero-slides', 'POST', input),
  update: (id: string, input: Partial<HeroSlideInput>) => http<AdminHeroSlide>(`/admin/hero-slides/${id}`, 'PATCH', input),
  remove: (id: string) => http<void>(`/admin/hero-slides/${id}`, 'DELETE'),
  reorder: (ids: string[]) => http<AdminHeroSlide[]>('/admin/hero-slides/order', 'PUT', { ids }),
};
