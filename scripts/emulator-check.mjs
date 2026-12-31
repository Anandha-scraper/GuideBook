import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
const isolated = { ...process.env };
for (const name of ['GOOGLE_APPLICATION_CREDENTIALS', 'FIREBASE_TOKEN', 'GCLOUD_ACCESS_TOKEN', 'CLOUDSDK_AUTH_ACCESS_TOKEN']) delete isolated[name];
isolated.CLOUDSDK_CONFIG = resolve('.local/isolated-gcloud');
// Explicit fake project and loopback endpoints prevent accidental cloud tests.
const args = ['firebase', 'emulators:exec', '--project', 'demo-guidebook', '--only', 'auth,dataconnect,functions', 'npm run test:emulator-suite'];
const build = spawnSync('npm', ['run', 'build', '-w', '@guidebook/functions'], { stdio: 'inherit' });
if (build.status !== 0) process.exit(build.status ?? 1);
const result = spawnSync('npx', args, { stdio: 'inherit', env: { ...isolated, FIREBASE_PROJECT_ID: 'demo-guidebook', GCLOUD_PROJECT: 'demo-guidebook', SQL_CONNECT_SERVICE_ID: 'guidebook-local', SQL_CONNECT_LOCATION: 'us-central1', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099', DATA_CONNECT_EMULATOR_HOST: '127.0.0.1:9399', GUIDEBOOK_MODE: 'firebase', FUNCTIONS_EMULATOR: 'true' } });
process.exit(result.status ?? 1);
