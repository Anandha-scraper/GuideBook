import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
export function validateRelease(env, config) {
  const errors = [];
  if (env.GITHUB_REF !== 'refs/heads/main') errors.push('Only reviewed main releases may deploy.');
  if (env.PRODUCTION_ENABLED !== 'true' || env.RELEASE_READINESS_APPROVED !== 'true') errors.push('Owner-approved production and release-readiness gates are required.');
  for (const key of ['FIREBASE_PROJECT_ID', 'APP_HOSTING_BACKEND_ID', 'GUIDEBOOK_ORIGIN', 'SQL_CONNECT_SERVICE_ID', 'SQL_CONNECT_LOCATION', 'FUNCTION_REGION']) if (!env[key] || /placeholder|local-only|guidebook-local|change-me/i.test(env[key])) errors.push(`Confirm ${key}.`);
  if (env.FIREBASE_PROJECT_ID?.startsWith('demo-')) errors.push('Demo project IDs cannot receive production releases.');
  if (env.GUIDEBOOK_MODE !== 'production' || env.FIREBASE_AUTH_EMULATOR_HOST || env.DATA_CONNECT_EMULATOR_HOST) errors.push('Production must disable demo mode and emulator endpoints.');
  try { if (new URL(env.GUIDEBOOK_ORIGIN).protocol !== 'https:') errors.push('Production origin must use HTTPS.'); } catch { errors.push('A valid production origin is required.'); }
  if (!config.includes(`serviceId: ${env.SQL_CONNECT_SERVICE_ID}`) || !config.includes(`location: ${env.SQL_CONNECT_LOCATION}`) || config.includes('guidebook-local') || !config.includes('schemaValidation: COMPATIBLE')) errors.push('Replace local SQL configuration with the reviewed compatible production configuration.');
  if (env.DEPLOY_SQL === 'true' && env.SCHEMA_APPROVED_SHA !== env.GITHUB_SHA) errors.push('Schema changes need explicit migration approval for this exact commit; destructive migrations are never auto-approved.');
  return errors;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = validateRelease(process.env, readFileSync('dataconnect/dataconnect.yaml', 'utf8'));
  const git = args => execFileSync('git', args, { encoding: 'utf8' }).trim();
  if (git(['status', '--porcelain', '--untracked-files=no'])) errors.push('Release source must match its reviewed commit.');
  if (!readFileSync('firebase.json', 'utf8').includes('apphosting')) errors.push('Owner-approved App Hosting configuration has not been initialized.');
  if (errors.length) { console.error(errors.map(e => `- ${e}`).join('\n')); process.exit(1); }
  console.log('Reviewed production configuration passed preflight.');
}
