import { NextResponse } from 'next/server';
import { COOKIE } from '@/lib/server/session';
import { body, failure } from '@/lib/server/http';
export async function POST(request: Request) { try { await body(request); const response = NextResponse.json({ ok: true }); response.cookies.delete(COOKIE); response.cookies.delete('guidebook-live-session'); return response; } catch(error) { return failure(error); } }
