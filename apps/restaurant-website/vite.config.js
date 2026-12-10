import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: { guest: resolve(import.meta.dirname, 'index.html'), staff: resolve(import.meta.dirname, 'admin.html') },
    },
  },
});
