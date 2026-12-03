import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Use the shared package's source directly so edits hot-reload without a build.
      '@ecotrivia/shared-utility': fileURLToPath(
        new URL('../../packages/shared-utility/src/index.ts', import.meta.url),
      ),
    },
  },
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      // Override with API_PROXY_TARGET=http://localhost:8090 when 8080 is taken.
      '/api': { target: process.env.API_PROXY_TARGET ?? 'http://localhost:8080', changeOrigin: true },
    },
  },
});
