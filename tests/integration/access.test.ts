import { beforeEach, describe, expect, it, vi } from 'vitest';
const { jar } = vi.hoisted(() => ({ jar: new Map<string, string>() }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: (name: string) => jar.has(name) ? { value: jar.get(name) } : undefined }) }));
import { makeDemoSession, COOKIE, parseDemoSession } from '@/lib/server/session';
import { GET as detail } from '@/app/api/students/[id]/route';
import { GET as list } from '@/app/api/students/route';
import { POST as login } from '@/app/api/demo/session/route';
import { POST as review } from '@/app/api/reviews/route';
const request = (path: string) => new Request(`http://localhost:3000${path}`);
function signIn(role: string) { const { value } = makeDemoSession(role); jar.set(COOKIE, value); }
beforeEach(() => { jar.clear(); vi.stubEnv('GUIDEBOOK_MODE', 'demo'); vi.stubEnv('GUIDEBOOK_DEMO_SECRET', 'a-local-test-secret-at-least-32-characters'); vi.stubEnv('NODE_ENV', 'test'); });
describe('actual route handlers with local signed sessions', () => {
  it('blocks anonymous requests', async () => { expect((await list(request('/api/students'))).status).toBe(401); });
  it('returns exactly one own record and rejects ID tampering', async () => { signIn('student'); const rows = await (await list(request('/api/students'))).json(); expect(rows.total).toBe(1); expect(rows.students[0].id).toBe('gb-0481'); expect((await detail(request('/api/students/gb-0482'), { params: Promise.resolve({ id: 'gb-0482' }) })).status).toBe(404); });
  it('limits mentor lists and direct reads to active assignments', async () => { signIn('mentor'); expect((await (await list(request('/api/students?limit=50'))).json()).total).toBe(24); expect((await detail(request('/'), { params: Promise.resolve({ id: 'gb-0001' }) })).status).toBe(404); });
  it('bounds department pagination and rejects invalid query', async () => { signIn('hod'); const data = await (await list(request('/api/students?year=2&limit=12'))).json(); expect(data.total).toBe(240); expect(data.students).toHaveLength(12); expect((await list(request('/api/students?limit=99999'))).status).toBe(422); });
  it('rejects altered and expired sessions', () => { const { value } = makeDemoSession('hod'); expect(parseDemoSession(value + 'x')).toBeNull(); vi.spyOn(Date, 'now').mockReturnValueOnce(Date.now() + 9 * 3600000); expect(parseDemoSession(value)).toBeNull(); vi.restoreAllMocks(); });
  it('production mode rejects demo auth even with the flag set', async () => { vi.stubEnv('NODE_ENV', 'production'); const response = await login(new Request('http://localhost:3000/api/demo/session', { method: 'POST', headers: { Origin: 'http://localhost:3000', 'Content-Type': 'application/json' }, body: '{"role":"hod"}' })); expect(response.status).toBe(404); });
  it('checks origins for state changes', async () => { signIn('mentor'); expect((await review(new Request('http://localhost:3000/api/reviews', { method: 'POST', headers: { Origin: 'https://other.invalid', 'Content-Type': 'application/json' }, body: '{}' }))).status).toBe(403); });
});
