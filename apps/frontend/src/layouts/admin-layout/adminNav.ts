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
    label: 'Orders',
    description: 'New orders, shipping, cancellations and returns',
    icon: 'truck',
    to: PATHS.adminOrders,
  },
  {
    label: 'Products',
    description: 'Photos, prices, options and stock',
    icon: 'box',
    to: PATHS.adminProducts,
  },
  {
    label: 'Size guides',
    description: 'Size charts shown on products',
    icon: 'ruler',
    to: PATHS.adminSizeGuides,
  },
  {
    label: 'Reviews',
    description: 'Customer reviews: hide or delete',
    icon: 'star',
    to: PATHS.adminReviews,
  },
  {
    label: 'Enquiries',
    description: 'Corporate quote and call-back requests',
    icon: 'mail',
    to: PATHS.adminEnquiries,
  },
  {
    label: 'Subscribers',
    description: 'Newsletter sign-ups and CSV export',
    icon: 'users',
    to: PATHS.adminSubscribers,
  },
  {
    label: 'Coupons',
    description: 'Discount codes for checkout',
    icon: 'tag',
    to: PATHS.adminCoupons,
  },
  {
    label: 'Announcements',
    description: 'Scrolling bar above the header',
    icon: 'megaphone',
    to: PATHS.adminAnnouncements,
  },
  {
    label: 'Hero banners',
    description: 'Sliding banners on the home page',
    icon: 'image',
    to: PATHS.adminHeroSlides,
  },
  {
    label: 'Page sections',
    description: 'Home page and product page sections',
    icon: 'home',
    to: PATHS.adminHomeSections,
  },
  {
    label: 'Plant care guides',
    description: 'Articles that answer shoppers’ questions',
    icon: 'sprout',
    to: PATHS.adminGuides,
  },
  {
    label: 'Header menu',
    description: 'Menu bar, dropdowns and links',
    icon: 'list',
    to: PATHS.adminMenu,
  },
  {
    label: 'Categories',
    description: 'Categories and subcategories',
    icon: 'shapes',
    to: PATHS.adminCategories,
  },
  {
    label: 'Store settings',
    description: 'What the store offers shoppers',
    icon: 'settings',
    to: PATHS.adminSettings,
  },
];
