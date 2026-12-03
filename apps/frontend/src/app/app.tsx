import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { AuthModalProvider, AuthProvider, CartProvider } from '@/context';
import { router } from '@/router';
import { GlobalStyles, theme } from '@/theme';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <AuthProvider>
        <CartProvider>
          <AuthModalProvider>
            <RouterProvider router={router} />
          </AuthModalProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
