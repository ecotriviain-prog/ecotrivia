import type { AdminHomeSection, HomeSection, HomeSectionInput } from '@ecotrivia/shared-utility';
import { http } from './http';

export const homeSectionsApi = {
  /** Sections the home page shows below the hero, in order. */
  list: () => http<HomeSection[]>('/home-sections'),
};

export const adminHomeSectionsApi = {
  list: () => http<AdminHomeSection[]>('/admin/home-sections'),
  create: (input: HomeSectionInput) => http<AdminHomeSection>('/admin/home-sections', 'POST', input),
  update: (id: string, input: HomeSectionInput) => http<AdminHomeSection>(`/admin/home-sections/${id}`, 'PUT', input),
  setActive: (id: string, isActive: boolean) => http<AdminHomeSection>(`/admin/home-sections/${id}/active`, 'PATCH', { isActive }),
  remove: (id: string) => http<void>(`/admin/home-sections/${id}`, 'DELETE'),
  reorder: (ids: string[]) => http<AdminHomeSection[]>('/admin/home-sections/order', 'PUT', { ids }),
};
