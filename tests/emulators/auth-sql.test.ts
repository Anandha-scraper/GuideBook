import { beforeAll, describe, expect, it } from 'vitest';
import { adminApp, adminAuth, sql } from '@/lib/server/firebase';
import { resolveIdentity, liveStudents, liveDetail } from '@/lib/server/sql-repository';
import { exchangeToken, verifyLiveSession } from '@/lib/server/live-session';
import { publishSource } from '../../functions/src/sql-publish';
import { importRows } from '../../functions/src/importer';
import { acquireSourceLock, releaseSourceLock, importSource, sourceSnapshot, departmentStudents } from '@guidebook/sql-admin';

const dc = () => sql();
const base = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const fixtures = [
  { uid: 'local-student-a', email: 'student-a@example.test', role: 'student', name: 'Local Student A', dept: 'cse' },
  { uid: 'local-student-b', email: 'student-b@example.test', role: 'student', name: 'Local Student B', dept: 'cse' },
  { uid: 'local-mentor', email: 'mentor@example.test', role: 'mentor', name: 'Local Mentor', dept: 'cse' },
  { uid: 'local-hod', email: 'hod@example.test', role: 'hod', name: 'Local HoD', dept: 'cse' },
  { uid: 'other-hod', email: 'other@example.test', role: 'hod', name: 'Other HoD', dept: 'ece' },
];
async function mutation(query: string, variables: Record<string, unknown> = {}) { return dc().executeGraphql(query, { variables }); }
async function token(email: string) { const response = await fetch(`${base}/accounts:signInWithPassword?key=demo-key`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'local-only-password', returnSecureToken: true }) }); const result = await response.json(); if (!response.ok) throw new Error('Emulator sign-in failed'); return result.idToken as string; }
beforeAll(async () => {
  if (process.env.FIREBASE_PROJECT_ID !== 'demo-guidebook' || process.env.DATA_CONNECT_EMULATOR_HOST !== '127.0.0.1:9399') throw new Error('Refusing to run without isolated emulators.');
  adminApp();
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-guidebook/accounts', { method: 'DELETE' });
  for (const id of ['cse', 'ece']) await mutation('mutation SeedDepartment($id: String!) { department_upsert(data: {id: $id, name: $id}) }', { id });
  for (const f of fixtures) {
    await adminAuth().createUser({ uid: f.uid, email: f.email, emailVerified: true, password: 'local-only-password' });
    await mutation('mutation SeedUser($uid: String!, $email: String!, $role: String!, $name: String!, $dept: String!) { user_upsert(data: {uid: $uid, verifiedEmail: $email, role: $role, name: $name, departmentId: $dept, active: true, connectionAdmin: false}) }', f);
  }
  for (const [id, uid, dept] of [['db-a', 'local-student-a', 'cse'], ['db-b', 'local-student-b', 'cse'], ['db-foreign', null, 'ece']] as const) {
    await mutation('mutation SeedStudent($id: String!, $uid: String, $dept: String!) { student_upsert(data: {id: $id, accountUid: $uid, departmentId: $dept, registerNumber: $id, name: $id, year: 3, section: "A"}) }', { id, uid, dept });
  }
  await mutation('mutation { mentorAssignment_upsert(data: {mentorUid: "local-mentor", studentId: "db-a", startsAt: "2026-01-01", active: true}) }');
});
describe('real Auth and SQL Connect emulators', () => {
  it('exchanges verified tokens for HttpOnly-session-compatible cookies and resolves roles from SQL', async () => { const result = await exchangeToken(await token('student-a@example.test')); expect(result.identity.role).toBe('student'); expect(result.identity.studentId).toBe('db-a'); expect((await verifyLiveSession(result.cookie))?.identity.uid).toBe('local-student-a'); });
  it('denies an unprovisioned verified account', async () => { await adminAuth().createUser({ uid: 'unprovisioned', email: 'unprovisioned@example.test', emailVerified: true, password: 'local-only-password' }); await expect(exchangeToken(await token('unprovisioned@example.test'))).rejects.toThrow('not been provisioned'); });
  it('scopes own, assigned and department queries including direct URL IDs', async () => { const student = await resolveIdentity('local-student-a', 'student-a@example.test'); expect((await liveStudents(student)).map(s => s.id)).toEqual(['db-a']); await expect(liveDetail(student, 'db-b')).rejects.toThrow('unavailable'); const mentor = await resolveIdentity('local-mentor', 'mentor@example.test'); expect((await liveStudents(mentor)).map(s => s.id)).toEqual(['db-a']); await expect(liveDetail(mentor, 'db-b')).rejects.toThrow('unavailable'); const hod = await resolveIdentity('local-hod', 'hod@example.test'); expect((await liveStudents(hod)).map(s => s.id)).toEqual(['db-a', 'db-b']); await expect(liveDetail(hod, 'db-foreign')).rejects.toThrow('unavailable'); });
  it('denies direct client connector invocation even by authenticated users', async () => { await expect(departmentStudents(dc(), { departmentId: 'ece', limit: 50, offset: 0 }, { impersonate: { authClaims: { sub: 'local-student-a' } } })).rejects.toThrow(); });
  it('revokes access when an assignment or provisioned account is disabled', async () => { const mentor = await resolveIdentity('local-mentor', 'mentor@example.test'); await mutation('mutation { mentorAssignment_update(key: {mentorUid: "local-mentor", studentId: "db-a"}, data: {active: false}) }'); expect(await liveStudents(mentor)).toEqual([]); const logged = await exchangeToken(await token('hod@example.test')); await mutation('mutation { user_update(key: {uid: "local-hod"}, data: {active: false}) }'); expect(await verifyLiveSession(logged.cookie)).toBeNull(); });
  it('serves the Functions emulator health endpoint', async () => { const response = await fetch('http://127.0.0.1:5001/demo-guidebook/us-central1/health'); expect(response.status).toBe(200); expect((await response.json()).importsEnabled).toBe(false); });
});


describe('SQL import snapshots, locks and publication', () => {
  const mapping = { registerNumber: 'reg', name: 'name', year: 'year', easy: 'easy', medium: 'medium', hard: 'hard' };
  const config = { sourceId: 'test-source', workbookId: 'not-used-local-source', tab: 'Coding', mapping, mappingVersion: 1 };
  const rows = [{ reg: 'db-a', name: 'Local Student A', year: 3, easy: 10, medium: 4, hard: 1 }, { reg: 'db-b', name: 'Local Student B', year: 3, easy: 12, medium: 5, hard: null }];
  beforeAll(async () => { await mutation('mutation { datedSnapshot_deleteMany(where: {sourceId: {eq: "test-source"}}) syncRun_deleteMany(where: {sourceId: {eq: "test-source"}}) }'); await mutation('mutation { source_upsert(data: {id: "test-source", departmentId: "cse", label: "Synthetic source", approved: true, secretReference: "local-only-secret-reference", currentRunKey: null, lockOwner: null, lockExpiresAt: null}) }'); });
  it('publishes a validated batch once and keeps a dated immutable snapshot', async () => { const first = await importRows(config, { rows, revision: 'revision-one' }, dc()); expect(first.status).toBe('published'); const repeated = await importRows(config, { rows, revision: 'revision-one' }, dc()); expect(repeated.status).toBe('unchanged'); const records = (await sourceSnapshot(dc(), { sourceId: config.sourceId, runKey: first.runKey })).data.datedSnapshots; expect(records).toHaveLength(2); expect(JSON.parse(records.find(r => r.studentId === 'db-b')!.recordJson).hard).toBeNull(); });
  it('preserves current data on invalid and empty source batches', async () => { const old = (await importSource(dc(), { id: config.sourceId, runKey: 'none' })).data.source!.currentRunKey; expect((await importRows(config, { rows: [{ ...rows[0], easy: -1 }], revision: 'invalid' }, dc())).status).toBe('invalid'); expect((await importRows(config, { rows: [], revision: 'empty' }, dc())).status).toBe('invalid'); expect((await importSource(dc(), { id: config.sourceId, runKey: 'none' })).data.source!.currentRunKey).toBe(old); });
  it('retains absent records until withdrawal policy is approved', async () => { const result = await importRows(config, { rows: [{ ...rows[0], easy: 15 }], revision: 'revision-two' }, dc()); const records = (await sourceSnapshot(dc(), { sourceId: config.sourceId, runKey: result.runKey })).data.datedSnapshots; expect(records).toHaveLength(2); expect(JSON.parse(records.find(r => r.studentId === 'db-a')!.recordJson).easy).toBe(15); });
  it('prevents overlapping manual and scheduled imports', async () => { await acquireSourceLock(dc(), { sourceId: config.sourceId, owner: 'local-owner', until: new Date(Date.now() + 60000).toISOString() }); await expect(importRows(config, { rows, revision: 'overlap' }, dc())).rejects.toThrow(); await releaseSourceLock(dc(), { sourceId: config.sourceId, owner: 'local-owner' }); });
  it('rolls back all snapshot writes if any row violates a foreign key', async () => { const old = (await importSource(dc(), { id: config.sourceId, runKey: 'none' })).data.source!.currentRunKey; await acquireSourceLock(dc(), { sourceId: config.sourceId, owner: 'atomic-owner', until: new Date(Date.now() + 60000).toISOString() }); const now = new Date().toISOString(); await expect(publishSource(dc(), { sourceId: config.sourceId, runKey: 'atomic-failure', owner: 'atomic-owner', observedAt: now, count: 2, snapshots: [{ sourceId: config.sourceId, runKey: 'atomic-failure', studentId: 'db-a', observedAt: now, mappingVersion: 1, recordJson: '{}' }, { sourceId: config.sourceId, runKey: 'atomic-failure', studentId: 'does-not-exist', observedAt: now, mappingVersion: 1, recordJson: '{}' }] })).rejects.toThrow(); expect((await sourceSnapshot(dc(), { sourceId: config.sourceId, runKey: 'atomic-failure' })).data.datedSnapshots).toEqual([]); expect((await importSource(dc(), { id: config.sourceId, runKey: 'none' })).data.source!.currentRunKey).toBe(old); await releaseSourceLock(dc(), { sourceId: config.sourceId, owner: 'atomic-owner' }); });
  it('enforces unique department registration numbers at the database', async () => { await expect(mutation('mutation { student_insert(data: {id: "duplicate-register", departmentId: "cse", registerNumber: "db-a", name: "Duplicate", year: 3, section: "A"}) }')).rejects.toThrow(); });
});
