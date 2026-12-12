import { defineConfig } from 'vite';

// Served from https://sardine-borgne.robinmonteil.fr/ (GitHub Pages custom domain)
// and https://rmonteil.github.io/monkey-island/; relative base works for both.
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 8192 },
});
