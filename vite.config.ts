import path from 'node:path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      app: path.resolve(import.meta.dirname, 'src/app'),
      features: path.resolve(import.meta.dirname, 'src/features'),
      shared: path.resolve(import.meta.dirname, 'src/shared'),
      store: path.resolve(import.meta.dirname, 'src/store'),
    },
  },
});
