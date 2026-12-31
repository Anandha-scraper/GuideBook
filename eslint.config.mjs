import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypes from 'eslint-config-next/typescript';
export default defineConfig([...nextVitals, ...nextTypes, { settings: { next: { rootDir: 'apps/web/' } }, rules: { '@next/next/no-img-element': 'off' } }, globalIgnores(['.local/**', '**/.next/**', '**/out/**', '**/node_modules/**', 'handoff/**', 'output/**', 'playwright-report/**', 'test-results/**', 'functions/lib/**', 'packages/sql-admin/**', 'packages/sql-client/**'])]);
