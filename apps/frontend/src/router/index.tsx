import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AccountPage } from '@/app/account';
import {
  AdminLoginPage,
  AnnouncementsAdminPage,
  CategoriesAdminPage,
  CouponsAdminPage,
  HeroSlidesAdminPage,
  HomeSectionsAdminPage,
  MenuAdminPage,
  OrderDetailPage,
  OrdersAdminPage,
  ProductEditPage,
  ProductsAdminPage,
  ReviewsAdminPage,
  EnquiriesAdminPage,
  SubscribersAdminPage,
  SizeGuidesAdminPage,
  StoreSettingsPage,
} from '@/app/admin';
import { AuthEntry, SsoCallbackPage } from '@/app/auth';
import { CartPage } from '@/app/cart';
import { CheckoutPage, OrderSuccessPage } from '@/app/checkout';
import { HomePage } from '@/app/home';
import { NotFoundPage } from '@/app/not-found';
import { ProductDetailsPage } from '@/app/product-details';
import { ShopPage } from '@/app/shop';
import { PhotoCreditsPage } from '@/app/photo-credits';
import { GardenServicesPage } from '@/app/garden-services';
import { AdminLayout, MainLayout } from '@/layouts';
import { AdminRoute } from './AdminRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { RouteError } from './RouteError';

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/shop', element: <ShopPage /> },
      { path: '/products/:slug', element: <ProductDetailsPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/photo-credits', element: <PhotoCreditsPage /> },
      { path: '/garden-services', element: <GardenServicesPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/orders/:orderId/success', element: <OrderSuccessPage /> },
      // Open the sign-in modal over the home page.
      { path: '/login', element: <AuthEntry view="login" /> },
      { path: '/register', element: <AuthEntry view="register" /> },
      { path: '/sso-callback', element: <SsoCallbackPage /> },
      { path: '/account', element: <ProtectedRoute><AccountPage /></ProtectedRoute> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    // Admin sign-in dialog (email → one-time code). Outside the guard so it can be reached signed-out.
    path: '/admin/login',
    element: <AdminLoginPage />,
    errorElement: <RouteError />,
  },
  {
    // Admin area: own layout (no storefront header/footer), ADMIN role only.
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="orders" replace /> },
      { path: 'orders', element: <OrdersAdminPage /> },
      { path: 'orders/:id', element: <OrderDetailPage /> },
      { path: 'coupons', element: <CouponsAdminPage /> },
      { path: 'reviews', element: <ReviewsAdminPage /> },
      { path: 'enquiries', element: <EnquiriesAdminPage /> },
      { path: 'subscribers', element: <SubscribersAdminPage /> },
      { path: 'settings', element: <StoreSettingsPage /> },
      { path: 'size-guides', element: <SizeGuidesAdminPage /> },
      { path: 'announcements', element: <AnnouncementsAdminPage /> },
      { path: 'menu', element: <MenuAdminPage /> },
      { path: 'categories', element: <CategoriesAdminPage /> },
      { path: 'hero-slides', element: <HeroSlidesAdminPage /> },
      { path: 'home-sections', element: <HomeSectionsAdminPage /> },
      { path: 'products', element: <ProductsAdminPage /> },
      { path: 'products/new', element: <ProductEditPage /> },
      { path: 'products/:id', element: <ProductEditPage /> },
    ],
  },
]);
