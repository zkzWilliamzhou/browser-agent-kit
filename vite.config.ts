import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  build: {
    lib: {
      entry: {
        index: 'src/index.ts',
        playwright: 'src/playwright/index.ts',
        agents: 'src/agents/index.ts',
      },
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: ['playwright'],
      output: {
        globals: {},
        entryFileNames: '[name].[format].js',
        chunkFileNames: '[name].[format].js',
      },
    },
    sourcemap: true,
    minify: 'terser',
    target: 'es2022',
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
});