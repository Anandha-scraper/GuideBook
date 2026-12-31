import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession, isDemoMode } from '@/lib/server/session';
import { body, failure, ApiError, json } from '@/lib/server/http';
export async function GET() { const session = await getSession(); return session ? json({ identity: session.identity, demo: isDemoMode() }) : json({ error: { code: 'UNAUTHENTICATED', message: 'Sign in to continue.' } }, 401); }
export async function POST(request: Request) { try {
  if (isDemoMode()) throw new ApiError(409, 'USE_DEMO_LOGIN', 'Use the explicit local demo sign-in.');
  const parsed = z.object({ idToken: z.string().min(10).max(12000) }).safeParse(await body(request)); if (!parsed.success) throw new ApiError(422, 'INVALID_TOKEN', 'A valid sign-in token is required.');
  const { exchangeToken, LIVE_COOKIE } = await import('@/lib/server/live-session');
  const { identity, cookie } = await exchangeToken(parsed.data.idToken); const response = NextResponse.json({ redirect: `/${identity.role}` });
  response.cookies.set(LIVE_COOKIE, cookie, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 8 * 3600 }); return response;
} catch (error) { return failure(error); } }
