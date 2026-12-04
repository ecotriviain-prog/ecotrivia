import type { AdminHomeSection, HomeSection, HomeSectionInput, HomeSectionPage } from '@ecotrivia/shared-utility';
import { http } from './http';

export const homeSectionsApi = {
  /** One page's sections in order: the home page below the hero, or a product type's pages below the details. */
  list: (page: HomeSectionPage = 'HOME') => http<HomeSection[]>(`/home-sections${page === 'HOME' ? '' : `?page=${page}`}`),
};

export const adminHomeSectionsApi = {
  list: () => http<AdminHomeSection[]>('/admin/home-sections'),
  create: (input: HomeSectionInput) => http<AdminHomeSection>('/admin/home-sections', 'POST', input),
  update: (id: string, input: HomeSectionInput) => http<AdminHomeSection>(`/admin/home-sections/${id}`, 'PUT', input),
  setActive: (id: string, isActive: boolean) => http<AdminHomeSection>(`/admin/home-sections/${id}/active`, 'PATCH', { isActive }),
  remove: (id: string) => http<void>(`/admin/home-sections/${id}`, 'DELETE'),
  reorder: (page: HomeSectionPage, ids: string[]) => http<AdminHomeSection[]>('/admin/home-sections/order', 'PUT', { page, ids }),
};
