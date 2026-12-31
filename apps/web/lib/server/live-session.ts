import 'server-only';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth, firebaseConfig } from './firebase';
import { resolveIdentity } from './sql-repository';
import { ApiError } from './http';
import type { Session } from './session';
export const LIVE_COOKIE = 'guidebook-live-session';
function verified(token: DecodedIdToken) {
  const { emulating } = firebaseConfig();
  if (!token.email_verified || !token.email || (!emulating && token.firebase.sign_in_provider !== 'google.com')) throw new ApiError(403, 'IDENTITY_NOT_ALLOWED', 'Use your verified, provisioned college Google account.');
}
export async function exchangeToken(idToken: string) {
  let token: DecodedIdToken; try { token = await adminAuth().verifyIdToken(idToken, true); } catch { throw new ApiError(401, 'INVALID_SIGN_IN', 'Your sign-in has expired or is invalid. Please sign in again.'); } verified(token);
  if (Math.abs(Date.now() / 1000 - token.auth_time) > 300) throw new ApiError(401, 'RECENT_LOGIN_REQUIRED', 'Please sign in again.');
  const identity = await resolveIdentity(token.uid, token.email);
  const cookie = await adminAuth().createSessionCookie(idToken, { expiresIn: 8 * 3600000 });
  return { identity, cookie };
}
export async function verifyLiveSession(cookie: string | undefined): Promise<Session | null> {
  if (!cookie || !process.env.FIREBASE_PROJECT_ID || process.env.GUIDEBOOK_MODE === 'demo') return null;
  try { const token = await adminAuth().verifySessionCookie(cookie, true); verified(token); const identity = await resolveIdentity(token.uid, token.email); return { id: `firebase:${token.uid}`, identity, expires: token.exp * 1000, mode: 'firebase' }; } catch { return null; }
}
