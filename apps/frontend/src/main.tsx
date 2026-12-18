import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/app';
import { seedInitialData } from './hooks/useQuery';

// Data the server sent with the page (categories, menu, this product …): no waiting for the API.
seedInitialData();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
