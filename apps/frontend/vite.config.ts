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
  build: {
    rollupOptions: {
      output: {
        // Libraries change far less often than our code: separate files stay cached across deploys.
        manualChunks(id) {
          // Vite's lazy-load helper is used by every page: keep it in a file every page loads anyway.
          if (id.includes('vite/preload-helper')) return 'vendor';
          if (!id.includes('node_modules')) return undefined;
          // The 3D store's libraries: their own file, downloaded only when the virtual store opens.
          if (/node_modules\/(three|three-stdlib|@react-three|troika-[^/]+|maath|camera-controls|meshline|stats-gl|stats\.js|suspend-react|its-fine|react-reconciler|react-use-measure|detect-gpu|hls\.js|@monogrid|@use-gesture|tunnel-rat|webgl-[^/]+|bidi-js|zustand|glsl-noise|@mediapipe|three-mesh-bvh|lil-gui|utility-types|potpack)\//.test(id)) return 'three';
          if (id.includes('@clerk')) return 'clerk';
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react';
          if (/node_modules\/(styled-components|@emotion|stylis|shallowequal)\//.test(id)) return 'styled';
          return 'vendor';
        },
      },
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
