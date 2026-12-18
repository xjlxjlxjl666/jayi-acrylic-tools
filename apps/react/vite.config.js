import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '../../site/react',
    emptyOutDir: true
  },
  server: {
    port: 5173,
    fs: { allow: ['../..'] }
  }
});
