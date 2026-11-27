import { defineConfig } from 'vite';

// base './' deixa o build funcionar em qualquer pasta: GitHub Pages, pendrive ou servidor da escola.
export default defineConfig({
  base: './',
  build: { target: 'es2022', sourcemap: true },
});
