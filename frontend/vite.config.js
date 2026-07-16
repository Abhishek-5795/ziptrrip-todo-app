import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  build: {
    // Two separate HTML entry points -> two separate JS bundles.
    // This is what makes the app a true Multi-Page Application:
    // each page is a full document load, not a client-side route.
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        todo: resolve(__dirname, 'todo.html'),
        auth: resolve(__dirname, 'auth.html'),
      },
    },
  },
});
