import { randomUUID } from 'node:crypto';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getDataConnect } from 'firebase-admin/data-connect';
import { importSource, acquireSourceLock, releaseSourceLock, sourceSnapshot, recordFailedImport } from '@guidebook/sql-admin';
import { validateRows, type Mapping } from '../../packages/shared/src/index';
import { publishSource } from './sql-publish';
import { readSheet, revisionFor } from './providers';
export interface SourceConfig { sourceId: string; workbookId: string; tab: string; mapping: Mapping; mappingVersion: number; }
export function importSql() {
  const projectId = process.env.FIREBASE_PROJECT_ID ?? process.env.GCLOUD_PROJECT;
  const serviceId = process.env.SQL_CONNECT_SERVICE_ID, location = process.env.SQL_CONNECT_LOCATION;
  if (!projectId || !serviceId || !location) throw new Error('Confirmed SQL Connect configuration is required.');
  if (process.env.DATA_CONNECT_EMULATOR_HOST && (!projectId.startsWith('demo-') || process.env.DATA_CONNECT_EMULATOR_HOST !== '127.0.0.1:9399')) throw new Error('Refusing a nonlocal test configuration.');
  const app = getApps().find(a => a.name === 'guidebook-imports') ?? initializeApp({ projectId }, 'guidebook-imports');
  return getDataConnect({ serviceId, location, connector: 'guidebook' }, app);
}
export async function importRows(config: SourceConfig, input: { rows: Record<string, unknown>[]; revision: string }, client = importSql()) {
  const runKey = revisionFor([{ sourceId: config.sourceId, revision: input.revision, mapping: config.mapping, version: config.mappingVersion }]);
  const source = (await importSource(client, { id: config.sourceId, runKey })).data;
  if (!source.source?.approved) throw new Error('Source must be explicitly authorized.');
  if (source.syncRun?.status === 'Published') return { status: 'unchanged' as const, runKey, valid: source.syncRun.validCount };
  const owner = randomUUID();
  await acquireSourceLock(client, { sourceId: config.sourceId, owner, until: new Date(Date.now() + 120000).toISOString() });
  try {
    const validation = validateRows(input.rows, config.mapping);
    if (validation.invalid || !input.rows.length) {
      const errors = input.rows.length ? validation.errors : [{ row: 0, field: 'source', message: 'Empty source batches cannot replace the current dataset.' }];
      await recordFailedImport(client, { sourceId: config.sourceId, runKey, owner, valid: validation.valid, invalid: Math.max(1, validation.invalid), errors: JSON.stringify(errors), startedAt: new Date().toISOString() });
      return { status: 'invalid' as const, runKey, valid: validation.valid, invalid: Math.max(1, validation.invalid), errors };
    }
    const { data } = await client.executeGraphqlRead<{ students: { id: string; registerNumber: string; year: number }[] }, { department: string }>('query ImportStudents($department: String!) { students(where: {departmentId: {eq: $department}}, limit: 10000) {id registerNumber year} }', { variables: { department: source.source.department.id } });
    const known = new Map(data.students.map(s => [s.registerNumber, s])); const observedAt = new Date().toISOString();
    const snapshots = validation.records.map(record => { const student = known.get(record.registerNumber); if (!student || student.year !== record.year) throw new Error('Source contains an unrecognized or mismatched department record.'); return { sourceId: config.sourceId, runKey, studentId: student.id, observedAt, mappingVersion: config.mappingVersion, recordJson: JSON.stringify(record) }; });
    // Retain absent rows until an owner-approved withdrawal policy exists.
    if (source.source.currentRunKey) {
      const old = (await sourceSnapshot(client, { sourceId: config.sourceId, runKey: source.source.currentRunKey })).data.datedSnapshots;
      const present = new Set(snapshots.map(s => s.studentId));
      for (const previous of old) if (!present.has(previous.studentId)) snapshots.push({ sourceId: config.sourceId, runKey, ...previous });
    }
    await publishSource(client, { sourceId: config.sourceId, runKey, owner, observedAt, snapshots, count: validation.valid });
    return { status: 'published' as const, runKey, valid: snapshots.length };
  } finally { await releaseSourceLock(client, { sourceId: config.sourceId, owner }); }
}
export async function importAuthorizedSheet(config: SourceConfig) {
  if (process.env.IMPORTS_ENABLED !== 'true') throw new Error('Real imports are disabled until owner approval.');
  const input = await readSheet(config.workbookId, config.tab); return importRows(config, input);
}
