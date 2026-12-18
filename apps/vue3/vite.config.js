import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    outDir: '../../site/vue3',
    emptyOutDir: true
  },
  server: {
    port: 5174,
    fs: { allow: ['../..'] }
  }
});
