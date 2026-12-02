import { createBrowserRouter } from 'react-router-dom';
import { AccountPage } from '@/app/account';
import { LoginPage, RegisterPage } from '@/app/auth';
import { CartPage } from '@/app/cart';
import { CheckoutPage, OrderSuccessPage } from '@/app/checkout';
import { HomePage } from '@/app/home';
import { NotFoundPage } from '@/app/not-found';
import { ProductDetailsPage } from '@/app/product-details';
import { ShopPage } from '@/app/shop';
import { MainLayout } from '@/layouts';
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
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/orders/:orderId/success', element: <OrderSuccessPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/account', element: <ProtectedRoute><AccountPage /></ProtectedRoute> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
