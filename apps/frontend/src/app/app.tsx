import { ClerkProvider } from '@clerk/react';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { AuthModalProvider, AuthProvider, CartProvider, WishlistProvider } from '@/context';
import { router } from '@/router';
import { GlobalStyles, theme } from '@/theme';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
if (!PUBLISHABLE_KEY) throw new Error('VITE_CLERK_PUBLISHABLE_KEY is missing — add it to apps/frontend/.env');

export default function App() {
  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      // Sign-in and account screens are our own (Clerk's hooks only): don't download Clerk's ready-made
      // screens (~215 KB) on every page. Clerk still fetches them on demand if it ever needs one.
      prefetchUI={false}
      afterSignOutUrl="/"
      routerPush={(to) => router.navigate(to)}
      routerReplace={(to) => router.navigate(to, { replace: true })}
    >
      <ThemeProvider theme={theme}>
        <GlobalStyles />
        <AuthProvider>
          <CartProvider>
            <AuthModalProvider>
              <WishlistProvider>
                <RouterProvider router={router} />
              </WishlistProvider>
            </AuthModalProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </ClerkProvider>
  );
}
