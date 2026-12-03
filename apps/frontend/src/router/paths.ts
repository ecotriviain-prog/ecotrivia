export const PATHS = {
  home: '/',
  shop: '/shop',
  category: (slug: string) => `/shop?category=${slug}`,
  product: (slug: string) => `/products/${slug}`,
  cart: '/cart',
  checkout: '/checkout',
  orderSuccess: (id: string) => `/orders/${id}/success`,
  login: '/login',
  register: '/register',
  account: '/account',
  /** Google sign-in lands here, then moves on. */
  ssoCallback: '/sso-callback',
  admin: '/admin',
  adminLogin: '/admin/login',
  adminAnnouncements: '/admin/announcements',
  adminMenu: '/admin/menu',
  adminCategories: '/admin/categories',
} as const;
