import 'server-only';
import { randomUUID } from 'node:crypto';
import { getSession } from './session';
export class ApiError extends Error { constructor(public status: number, public code: string, message: string) { super(message); } }
export function json(value: unknown, status = 200) { return Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } }); }
export async function authenticated() { const session = await getSession(); if (!session) throw new ApiError(401, 'UNAUTHENTICATED', 'Sign in to continue.'); return session; }
export async function body(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin || origin !== (process.env.GUIDEBOOK_ORIGIN ?? new URL(request.url).origin)) throw new ApiError(403, 'ORIGIN_DENIED', 'Request origin is not allowed.');
  if (!request.headers.get('content-type')?.includes('application/json')) throw new ApiError(415, 'CONTENT_TYPE', 'Send JSON.');
  if (Number(request.headers.get('content-length') ?? 0) > 16000) throw new ApiError(413, 'TOO_LARGE', 'Request is too large.');
  const text = await request.text(); if (text.length > 16000) throw new ApiError(413, 'TOO_LARGE', 'Request is too large.');
  try { return JSON.parse(text); } catch { throw new ApiError(400, 'INVALID_JSON', 'Send valid JSON.'); }
}
export function failure(error: unknown) {
  if (error instanceof ApiError) return json({ error: { code: error.code, message: error.message, requestId: randomUUID() } }, error.status);
  return json({ error: { code: 'UNEXPECTED', message: 'Something went wrong. Please try again.', requestId: randomUUID() } }, 500);
}
