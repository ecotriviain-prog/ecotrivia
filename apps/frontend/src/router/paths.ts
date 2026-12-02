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
} as const;
