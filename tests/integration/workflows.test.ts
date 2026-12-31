import { beforeEach, describe, expect, it, vi } from 'vitest';
const { jar } = vi.hoisted(() => ({ jar: new Map<string, string>() }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: (name: string) => jar.has(name) ? { value: jar.get(name) } : undefined }) }));
import { makeDemoSession, COOKIE } from '@/lib/server/session';
import { GET as connectionGet, POST as connectionPost } from '@/app/api/connections/route';
import { POST as reviewPost } from '@/app/api/reviews/route';
import { POST as goalPost } from '@/app/api/goals/route';
import { scopedStudents, getStore } from '@/lib/server/store';
import { defaultMapping } from '@/lib/server/fixtures';
function login(role: string) { const result = makeDemoSession(role); jar.set(COOKIE, result.value); return result.session; }
function post(data: unknown) { return new Request('http://localhost:3000/api/connections', { method: 'POST', headers: { Origin: 'http://localhost:3000', 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); }
beforeEach(() => { jar.clear(); vi.stubEnv('NODE_ENV', 'test'); vi.stubEnv('GUIDEBOOK_MODE', 'demo'); vi.stubEnv('GUIDEBOOK_DEMO_SECRET', 'a-long-test-secret-for-session-workflows'); });
describe('mapping and atomic demo publication', () => {
  it('blocks connections for mentor and student roles', async () => { for (const role of ['student', 'mentor']) { login(role); expect((await connectionGet()).status).toBe(403); expect((await connectionPost(post({ action: 'connect' }))).status).toBe(403); } });
  it('preserves all last good records on invalid sync and publishes corrected rows together', async () => { const session = login('hod'); const old = JSON.stringify(scopedStudents(session)); const last = getStore(session).lastSuccess;
    expect((await connectionPost(post({ action: 'connect' }))).status).toBe(200);
    const failed = await connectionPost(post({ action: 'sync', mapping: defaultMapping, validSample: false })); expect(failed.status).toBe(422); expect((await failed.json()).preserved).toBe(true); expect(JSON.stringify(scopedStudents(session))).toBe(old); expect(getStore(session).lastSuccess).toBe(last);
    const passed = await connectionPost(post({ action: 'sync', mapping: defaultMapping, validSample: true })); expect(passed.status).toBe(200); const updated = scopedStudents(session); expect(updated.find(s => s.id === 'gb-0481')?.difficulty).toEqual([90, 48, 14]); expect(updated.find(s => s.id === 'gb-0482')?.difficulty).toEqual([165, 121, 18]);
    const snapshot = JSON.stringify(updated); await connectionPost(post({ action: 'sync', mapping: defaultMapping, validSample: true })); expect(JSON.stringify(scopedStudents(session))).toBe(snapshot);
  });
  it('isolates another session from simulated writes', async () => { const first = login('hod'); getStore(first).sourceConnected = true; const second = login('hod'); expect(getStore(second).sourceConnected).toBe(false); });
  it('rejects bad mappings even if the client tries to skip validation', async () => { login('hod'); await connectionPost(post({ action: 'connect' })); expect((await connectionPost(post({ action: 'sync', mapping: { ...defaultMapping, name: '' }, validSample: true }))).status).toBe(422); });
});
describe('mentoring and own goals', () => {
  it('persists assigned mentor notes for reload without changing imported fields', async () => { const session = login('mentor'); const old = JSON.stringify(scopedStudents(session)); const response = await reviewPost(post({ studentId: 'gb-0481', note: 'Please share the final report.', dueDate: '2027-01-12', action: 'review' })); expect(response.status).toBe(201); expect(getStore(session).reviews[0].note).toContain('final report'); expect(JSON.stringify(scopedStudents(session))).toBe(old); });
  it('rejects a review for an unassigned student and student-authored reviews', async () => { login('mentor'); expect((await reviewPost(post({ studentId: 'gb-0001', note: 'Please review this.', dueDate: '2027-01-12', action: 'review' }))).status).toBe(403); login('student'); expect((await reviewPost(post({ studentId: 'gb-0481', note: 'Please review this.', dueDate: '2027-01-12', action: 'review' }))).status).toBe(403); });
  it('only lets students update their own goal state', async () => { const session = login('student'); expect((await goalPost(post({ studentId: 'gb-0481', goalId: 'coding', complete: true }))).status).toBe(200); expect(getStore(session).goals.coding).toBe(true); expect((await goalPost(post({ studentId: 'gb-0482', goalId: 'coding', complete: true }))).status).toBe(403); });
});
