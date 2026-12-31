import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
const alias = { '@': fileURLToPath(new URL('./apps/web', import.meta.url)), 'server-only': fileURLToPath(new URL('./tests/empty.ts', import.meta.url)) };
export default defineConfig({ test: { projects: [
  { resolve: { alias }, test: { name: 'unit', include: ['packages/**/*.test.ts', 'apps/web/**/*.test.tsx', 'functions/tests/**/*.test.ts'], environment: 'jsdom', setupFiles: ['tests/setup.ts'], maxWorkers: 2 } },
  { resolve: { alias }, test: { name: 'integration', include: ['tests/integration/**/*.test.ts'], environment: 'node', maxWorkers: 1 } },
  { resolve: { alias }, test: { name: 'emulators', include: ['tests/emulators/**/*.test.ts'], environment: 'node', maxWorkers: 1, testTimeout: 30000, hookTimeout: 60000 } },
] } });
