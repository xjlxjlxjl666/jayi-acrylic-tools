import { defineConfig } from 'vite';
import vue2 from '@vitejs/plugin-vue2';

export default defineConfig({
  plugins: [vue2()],
  base: './',
  build: {
    outDir: '../../site/vue2',
    emptyOutDir: true
  },
  server: {
    port: 5175,
    fs: { allow: ['../..'] }
  }
});
