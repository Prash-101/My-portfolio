import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

/**
 * Vite configuration.
 * The `@` alias points at `src/` so imports stay short and refactor-safe,
 * e.g. `import { projects } from '@/data/projects.js'`.
 */
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Note: component SCSS files explicitly `@use` the global tokens/mixins
  // from src/styles/. Explicit imports keep the dependency graph visible
  // and avoid Sass module loops that `additionalData` injection can cause.
});
