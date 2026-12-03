import type { IconName } from '@/components';
import { PATHS } from '@/router/paths';

export interface AdminNavItem {
  label: string;
  description: string;
  icon: IconName;
  to: string;
}

/**
 * Admin sections, in sidebar order. Each new admin section (categories, products,
 * hero banners, …) adds one line here plus its route in router/index.tsx.
 */
export const ADMIN_NAV: AdminNavItem[] = [
  {
    label: 'Announcements',
    description: 'Scrolling bar above the header',
    icon: 'megaphone',
    to: PATHS.adminAnnouncements,
  },
];
