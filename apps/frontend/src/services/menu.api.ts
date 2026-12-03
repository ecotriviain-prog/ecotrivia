import type { AdminMenuItem, MenuItemInput, NavMenuNode } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: the header menu tree (from the `semantic.nav_menu` view). */
export const menuApi = {
  tree: () => http<NavMenuNode[]>('/menu'),
};

/** Admin: every menu item, flat. Writes return the full updated list. */
export const adminMenuApi = {
  list: () => http<AdminMenuItem[]>('/admin/menu'),
  create: (input: MenuItemInput) => http<AdminMenuItem[]>('/admin/menu', 'POST', input),
  update: (id: string, input: Partial<MenuItemInput>) => http<AdminMenuItem[]>(`/admin/menu/${id}`, 'PATCH', input),
  remove: (id: string) => http<void>(`/admin/menu/${id}`, 'DELETE'),
  reorder: (parentId: string | null, ids: string[]) =>
    http<AdminMenuItem[]>('/admin/menu/order', 'PUT', { parentId, ids }),
};
