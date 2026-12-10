import { defineConfig } from 'vite';

// Served from https://<user>.github.io/monkey-island/ on GitHub Pages.
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 8192 },
});
