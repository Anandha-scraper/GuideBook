import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
import { demoIdentities, roleSchema, type Identity } from '@guidebook/shared';

export const COOKIE = 'guidebook-session';
export function isDemoMode() { return process.env.NODE_ENV !== 'production' && process.env.GUIDEBOOK_MODE === 'demo'; }
export interface Session { id: string; identity: Identity; expires: number; mode?: 'demo' | 'firebase'; }
function signature(value: string) {
  const secret = process.env.GUIDEBOOK_DEMO_SECRET;
  if (!secret || secret.length < 32) throw new Error('Local demo must be started with npm run dev.');
  return createHmac('sha256', secret).update(value).digest('base64url');
}
export function makeDemoSession(role: string): { session: Session; value: string } {
  if (!isDemoMode()) throw new Error('Demo sign-in is disabled.');
  const parsed = roleSchema.parse(role);
  const session: Session = { id: randomUUID(), identity: demoIdentities[parsed], expires: Date.now() + 8 * 3600000 };
  const payload = Buffer.from(JSON.stringify({ id: session.id, role: parsed, expires: session.expires })).toString('base64url');
  return { session, value: `${payload}.${signature(payload)}` };
}
export function parseDemoSession(value: string | undefined): Session | null {
  if (!isDemoMode() || !value || value.length > 2048) return null;
  try {
    const [payload, supplied, extra] = value.split('.');
    if (!payload || !supplied || extra) return null;
    const expected = signature(payload);
    if (supplied.length !== expected.length || !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    const role = roleSchema.safeParse(data.role);
    if (!role.success || typeof data.expires !== 'number' || data.expires < Date.now() || typeof data.id !== 'string') return null;
    return { id: data.id, identity: demoIdentities[role.data], expires: data.expires };
  } catch { return null; }
}
export async function getSession() { const jar = await cookies(); if (isDemoMode()) return parseDemoSession(jar.get(COOKIE)?.value); const { verifyLiveSession, LIVE_COOKIE } = await import('./live-session'); return verifyLiveSession(jar.get(LIVE_COOKIE)?.value); }
export async function requireSession() { const session = await getSession(); if (!session) redirect('/login'); return session; }
