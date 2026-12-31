import { isDemoMode } from '@/lib/server/session';
import { json } from '@/lib/server/http';
export async function GET() {
  if (isDemoMode()) return json({ status: 'ok', mode: 'local-demo', liveReady: false });
  try { const { sql } = await import('@/lib/server/firebase'); await sql().executeGraphqlRead('query { departments(limit: 1) { id } }'); return json({ status: 'ok', mode: 'production', liveReady: true }); } catch { return json({ status: 'unavailable', liveReady: false }, 503); }
}
