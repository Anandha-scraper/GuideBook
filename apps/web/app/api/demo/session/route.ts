import { NextResponse } from 'next/server';
import { COOKIE, isDemoMode, makeDemoSession } from '@/lib/server/session';
import { body, failure, ApiError } from '@/lib/server/http';
import { roleSchema } from '@guidebook/shared';
export async function POST(request: Request) {
  try {
    if (!isDemoMode()) throw new ApiError(404, 'NOT_FOUND', 'Demo sign-in is unavailable.');
    const parsed = roleSchema.safeParse((await body(request)).role);
    if (!parsed.success) throw new ApiError(422, 'INVALID_ROLE', 'Choose an available demo role.');
    const { value } = makeDemoSession(parsed.data);
    const response = NextResponse.json({ redirect: `/${parsed.data}` });
    response.cookies.set(COOKIE, value, { httpOnly: true, sameSite: 'strict', secure: false, path: '/', maxAge: 8 * 3600 });
    return response;
  } catch (error) { return failure(error); }
}
