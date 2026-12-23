import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    manifest: true, // read, then removed, by scripts/prerender.mjs
    // Rewrites newer syntax (three.js uses static blocks) that iPhones before iOS 16.4 cannot read
    target: ['es2020', 'safari15', 'ios15'],
  },
});
