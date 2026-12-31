import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { defineSecret } from 'firebase-functions/params';
import { z } from 'zod';
import { resolveUser, importSource } from '@guidebook/sql-admin';
import { mappingSchema } from '../../packages/shared/src/index';
import { importAuthorizedSheet, importSql } from './importer';
const region = process.env.FUNCTION_REGION ?? 'us-central1';
const sourceSecret = defineSecret('GUIDEBOOK_SOURCE_CONFIG');
const sourceSchema = z.object({ sourceId: z.string().min(1).max(100), workbookId: z.string().min(10).max(200), tab: z.string().min(1).max(100), mapping: mappingSchema, mappingVersion: z.number().int().min(1) });
export const health = onRequest({ region, maxInstances: 1 }, (request, response) => {
  if (request.method !== 'GET') { response.status(405).set('Allow', 'GET').json({ error: 'METHOD_NOT_ALLOWED' }); return; }
  response.set('Cache-Control', 'no-store').json({ service: 'guidebook-functions', status: 'ok', importsEnabled: process.env.IMPORTS_ENABLED === 'true' });
});
export const manualImport = onCall({ region, secrets: [sourceSecret], maxInstances: 1, timeoutSeconds: 120 }, async request => {
  if (process.env.IMPORTS_ENABLED !== 'true') throw new HttpsError('failed-precondition', 'Source imports await owner approval.');
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', 'Sign in to continue.');
  const client = importSql(); const user = (await resolveUser(client, { uid: request.auth.uid })).data.user;
  if (!user?.active || user.role !== 'hod' || !user.connectionAdmin || !request.auth.token.email_verified || user.verifiedEmail.toLowerCase() !== String(request.auth.token.email).toLowerCase()) throw new HttpsError('permission-denied', 'A provisioned connection administrator is required.');
  const config = sourceSchema.parse(JSON.parse(sourceSecret.value()));
  const source = (await importSource(client, { id: config.sourceId, runKey: 'authorization-check' })).data.source;
  if (!source?.approved || source.department.id !== user.department.id) throw new HttpsError('permission-denied', 'Source access is outside your department.');
  try { return await importAuthorizedSheet(config); } catch { throw new HttpsError('failed-precondition', 'The source could not be imported. The last good dataset is preserved.'); }
});
export const scheduledImport = onSchedule({ schedule: 'every 30 minutes', timeZone: 'Asia/Kolkata', region, secrets: [sourceSecret], maxInstances: 1, timeoutSeconds: 120, retryCount: 2, minBackoffSeconds: 60, maxBackoffSeconds: 300 }, async () => {
  if (process.env.IMPORTS_ENABLED !== 'true') return;
  const config = sourceSchema.parse(JSON.parse(sourceSecret.value()));
  await importAuthorizedSheet(config);
});
