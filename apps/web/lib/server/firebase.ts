import 'server-only';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getDataConnect } from 'firebase-admin/data-connect';
export function firebaseConfig() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const serviceId = process.env.SQL_CONNECT_SERVICE_ID;
  const location = process.env.SQL_CONNECT_LOCATION;
  if (!projectId || !serviceId || !location) throw new Error('Firebase integration requires confirmed project, service and location.');
  const emulating = !!process.env.FIREBASE_AUTH_EMULATOR_HOST || !!process.env.DATA_CONNECT_EMULATOR_HOST;
  if (emulating && (!projectId.startsWith('demo-') || process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9099' || process.env.DATA_CONNECT_EMULATOR_HOST !== '127.0.0.1:9399')) throw new Error('Local integration requires the isolated demo project and both loopback emulators.');
  if (process.env.NODE_ENV === 'production' && emulating) throw new Error('Production refuses emulator configuration.');
  return { projectId, serviceId, location, emulating };
}
export function adminApp() { const config = firebaseConfig(); return getApps().find(a => a.name === 'guidebook') ?? initializeApp({ projectId: config.projectId }, 'guidebook'); }
export function adminAuth() { return getAuth(adminApp()); }
export function sql() { const { serviceId, location } = firebaseConfig(); return getDataConnect({ serviceId, location, connector: 'guidebook' }, adminApp()); }
