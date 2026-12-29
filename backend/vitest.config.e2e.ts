import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    testTimeout: 30_000,
    hookTimeout: 60_000,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Les fichiers partagent la base de test : un seul à la fois.
    fileParallelism: false,
  },
});
