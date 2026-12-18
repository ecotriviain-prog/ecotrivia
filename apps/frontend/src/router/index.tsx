import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuthEntry, SsoCallbackPage } from '@/app/auth';
import { HomePage } from '@/app/home';
import { NotFoundPage } from '@/app/not-found';
import { MainLayout } from '@/layouts/main-layout';
import { AdminRoute } from './AdminRoute';
import { page, trackDestination } from './lazyPage';
import { ProtectedRoute } from './ProtectedRoute';
import { RouteError } from './RouteError';
import { storefront } from './storefrontPages';

/**
 * Only the home page is in the first download. Other storefront pages load when first visited
 * (and are prefetched once the first page is idle, see storefrontPages); the admin area, which
 * shoppers never see, loads page by page when an admin opens it.
 */

/** Nothing until a lazily loaded first page is ready (it's quick; a spinner would only flash). */
const Blank = () => null;

/** The account area: one download for its layout and every section. */
const account = () => import('@/app/account');

const admin = {
  orders: () => import('@/app/admin/orders'),
  products: () => import('@/app/admin/products'),
};

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    HydrateFallback: Blank,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/shop', lazy: page(storefront.shop, (m) => m.ShopPage) },
      { path: '/collections/:slug', lazy: page(storefront.shop, (m) => m.ShopPage) },
      { path: '/products/:slug', lazy: page(storefront.product, (m) => m.ProductDetailsPage) },
      { path: '/cart', lazy: page(storefront.cart, (m) => m.CartPage) },
      { path: '/photo-credits', lazy: page(() => import('@/app/photo-credits'), (m) => m.PhotoCreditsPage) },
      { path: '/privacy-policy', lazy: page(() => import('@/app/legal'), (m) => m.PrivacyPolicyPage) },
      { path: '/terms', lazy: page(() => import('@/app/legal'), (m) => m.TermsPage) },
      { path: '/guides', lazy: page(() => import('@/app/guides'), (m) => m.GuidesPage) },
      { path: '/guides/:slug', lazy: page(() => import('@/app/guides'), (m) => m.GuidePage) },
      { path: '/garden-services', lazy: page(() => import('@/app/garden-services'), (m) => m.GardenServicesPage) },
      { path: '/checkout', lazy: page(storefront.checkout, (m) => m.CheckoutPage) },
      { path: '/orders/:orderId/success', lazy: page(storefront.checkout, (m) => m.OrderSuccessPage) },
      // Open the sign-in modal over the home page.
      { path: '/login', element: <AuthEntry view="login" /> },
      { path: '/register', element: <AuthEntry view="register" /> },
      { path: '/sso-callback', element: <SsoCallbackPage /> },
      {
        path: '/account',
        lazy: page(account, (m) => function Account() {
          return <ProtectedRoute><m.AccountLayout /></ProtectedRoute>;
        }),
        children: [
          { index: true, element: <Navigate to="orders" replace /> },
          { path: 'orders', lazy: page(account, (m) => m.AccountOrders) },
          { path: 'orders/:orderId', lazy: page(account, (m) => m.AccountOrderDetails) },
          { path: 'wishlist', lazy: page(account, (m) => m.AccountWishlist) },
          { path: 'addresses', lazy: page(account, (m) => m.AccountAddresses) },
          { path: 'settings', lazy: page(account, (m) => m.AccountSettings) },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    // The 3D virtual store: full screen with its own top bar, so outside the storefront layout.
    // Three.js only downloads when someone opens it.
    path: '/virtual-store',
    lazy: page(() => import('@/app/virtual-store'), (m) => m.Hall3DPage),
    errorElement: <RouteError />,
    HydrateFallback: Blank,
  },
  {
    // Admin sign-in dialog (email → one-time code). Outside the guard so it can be reached signed-out.
    path: '/admin/login',
    lazy: page(() => import('@/app/admin/login'), (m) => m.AdminLoginPage),
    errorElement: <RouteError />,
    HydrateFallback: Blank,
  },
  {
    // Admin area: own layout (no storefront header/footer), ADMIN role only.
    path: '/admin',
    lazy: page(() => import('@/layouts/admin-layout'), (m) => function AdminShell() {
      return <AdminRoute><m.AdminLayout /></AdminRoute>;
    }),
    errorElement: <RouteError />,
    HydrateFallback: Blank,
    children: [
      { index: true, element: <Navigate to="orders" replace /> },
      { path: 'orders', lazy: page(admin.orders, (m) => m.OrdersAdminPage) },
      { path: 'orders/returns', lazy: page(admin.orders, (m) => m.ReturnsAdminPage) },
      { path: 'orders/:id', lazy: page(admin.orders, (m) => m.OrderDetailPage) },
      { path: 'coupons', lazy: page(() => import('@/app/admin/coupons'), (m) => m.CouponsAdminPage) },
      { path: 'reviews', lazy: page(() => import('@/app/admin/reviews'), (m) => m.ReviewsAdminPage) },
      { path: 'enquiries', lazy: page(() => import('@/app/admin/enquiries'), (m) => m.EnquiriesAdminPage) },
      { path: 'subscribers', lazy: page(() => import('@/app/admin/subscribers'), (m) => m.SubscribersAdminPage) },
      { path: 'settings', lazy: page(() => import('@/app/admin/settings'), (m) => m.StoreSettingsPage) },
      { path: 'guides', lazy: page(() => import('@/app/admin/guides'), (m) => m.GuidesAdminPage) },
      { path: 'size-guides', lazy: page(() => import('@/app/admin/size-guides'), (m) => m.SizeGuidesAdminPage) },
      { path: 'announcements', lazy: page(() => import('@/app/admin/announcements'), (m) => m.AnnouncementsAdminPage) },
      { path: 'menu', lazy: page(() => import('@/app/admin/menu'), (m) => m.MenuAdminPage) },
      { path: 'categories', lazy: page(() => import('@/app/admin/categories'), (m) => m.CategoriesAdminPage) },
      { path: 'hero-slides', lazy: page(() => import('@/app/admin/hero-slides'), (m) => m.HeroSlidesAdminPage) },
      { path: 'home-sections', lazy: page(() => import('@/app/admin/home-sections'), (m) => m.HomeSectionsAdminPage) },
      { path: 'products', lazy: page(admin.products, (m) => m.ProductsAdminPage) },
      { path: 'products/new', lazy: page(admin.products, (m) => m.ProductEditPage) },
      { path: 'products/:id', lazy: page(admin.products, (m) => m.ProductEditPage) },
    ],
  },
]);

trackDestination(() => {
  const to = router.state.navigation.location;
  return to ? to.pathname + to.search + to.hash : undefined;
});
