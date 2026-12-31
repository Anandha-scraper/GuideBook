import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRelease } from './release-preflight.mjs';
const env = { GITHUB_REF: 'refs/heads/main', PRODUCTION_ENABLED: 'true', RELEASE_READINESS_APPROVED: 'true', FIREBASE_PROJECT_ID: 'approved-project', APP_HOSTING_BACKEND_ID: 'approved-backend', GUIDEBOOK_ORIGIN: 'https://example.com', SQL_CONNECT_SERVICE_ID: 'approved-service', SQL_CONNECT_LOCATION: 'approved-region', FUNCTION_REGION: 'approved-region', GUIDEBOOK_MODE: 'production', DEPLOY_SQL: 'true', GITHUB_SHA: 'reviewed-sha', SCHEMA_APPROVED_SHA: 'reviewed-sha' };
const config = 'serviceId: approved-service\nlocation: approved-region\nschemaValidation: COMPATIBLE';
test('preflight blocks development, unknown projects and emulator or demo bypass', () => { assert.ok(validateRelease({}, '').length); assert.ok(validateRelease({ ...env, GITHUB_REF: 'refs/heads/dev' }, config).length); assert.ok(validateRelease({ ...env, FIREBASE_PROJECT_ID: 'demo-guidebook' }, config).length); assert.ok(validateRelease({ ...env, FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' }, config).length); });
test('schema approval must match the actual release commit', () => { assert.ok(validateRelease({ ...env, SCHEMA_APPROVED_SHA: 'previous' }, config).length); assert.equal(validateRelease(env, config).length, 0); });
