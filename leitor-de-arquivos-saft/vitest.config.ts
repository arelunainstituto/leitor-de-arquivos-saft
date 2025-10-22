import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.test.ts',
        '**/*.spec.ts',
        'tests/fixtures/',
        'tests/setup.ts',
        'src/index.ts',
        '**/*.d.ts'
      ],
      lines: 80,
      functions: 80,
      branches: 80,
      statements: 80
    },
    setupFiles: ['./tests/setup.ts'],
    testTimeout: 30000,
    hookTimeout: 30000
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/parsers': path.resolve(__dirname, './parsers'),
      '@/validators': path.resolve(__dirname, './validators'),
      '@/extractors': path.resolve(__dirname, './extractors')
    }
  }
});

