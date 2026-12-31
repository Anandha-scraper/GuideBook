import { GoogleAuth } from 'google-auth-library';
import { createHash } from 'node:crypto';
export class ProviderError extends Error { constructor(public readonly retryable: boolean, message: string) { super(message); } }
export async function withRetry<T>(operation: () => Promise<T>, pause: (ms: number) => Promise<void> = ms => new Promise(resolve => setTimeout(resolve, ms))) {
  for (let attempt = 0; ; attempt++) {
    try { return await operation(); } catch (error) { if (!(error instanceof ProviderError) || !error.retryable || attempt >= 2) throw error; await pause(200 * 2 ** attempt + Math.floor(Math.random() * 100)); }
  }
}
async function readJson(url: string, headers: Record<string, string>) {
  return withRetry(async () => { let response: Response; try { response = await fetch(url, { headers, signal: AbortSignal.timeout(10000) }); } catch { throw new ProviderError(true, 'Source is temporarily unavailable.'); }
    if (!response.ok) throw new ProviderError(response.status === 429 || response.status >= 500, response.status === 403 ? 'Source reader access is not authorized.' : 'Source read failed.');
    return response.json();
  });
}
export function revisionFor(rows: Record<string, unknown>[]) { return createHash('sha256').update(JSON.stringify(rows)).digest('hex'); }
export async function readSheet(workbookId: string, tab: string, fetchJson = readJson, getToken?: () => Promise<string>) {
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(workbookId) || !tab.trim() || tab.length > 100) throw new ProviderError(false, 'Invalid authorized source configuration.');
  const token = getToken ? await getToken() : await new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'] }).getAccessToken();
  if (!token) throw new ProviderError(false, 'A source reader identity is required.');
  const range = `'${tab.replaceAll("'", "''")}'!A1:ZZ10000`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(workbookId)}/values/${encodeURIComponent(range)}?valueRenderOption=UNFORMATTED_VALUE`;
  async function read() {
    const result = await fetchJson(url, { Authorization: `Bearer ${token}` });
    if (!Array.isArray(result.values) || !result.values.length || result.values.length > 10000) throw new ProviderError(false, 'Source is empty or exceeds the import limit.');
    const columns = result.values[0].map((value: unknown) => String(value).trim()) as string[];
    if (!columns.length || columns.some(c => !c) || new Set(columns).size !== columns.length) throw new ProviderError(false, 'Source headers must be distinct and nonempty.');
    return result.values.slice(1).map((row: unknown[]) => Object.fromEntries(columns.map((c, i) => [c, row[i] ?? null]))) as Record<string, unknown>[];
  }
  const rows = await read(), repeated = await read();
  const revision = revisionFor(rows);
  if (revisionFor(repeated) !== revision) throw new ProviderError(true, 'Source changed during the read. Try again after edits settle.');
  return { rows, revision };
}
export async function readGithubActivity(handle: string, token: string | undefined, consentLinked: boolean, from: string, to: string, fetcher: typeof fetch = fetch) {
  if (!consentLinked || !token) return { status: 'unavailable' as const, days: [] };
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(handle)) throw new ProviderError(false, 'Invalid consent-linked GitHub handle.');
  // GitHub REST public event history does not provide an authoritative contribution calendar.
  // Read the GraphQL contribution collection with an owner-authorized server token.
  const response = await withRetry(async () => {
    let result: Response;
    try { result = await fetcher('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: 'query Activity($login: String!, $from: DateTime!, $to: DateTime!) { user(login: $login) { contributionsCollection(from: $from, to: $to) { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }', variables: { login: handle, from, to } }), signal: AbortSignal.timeout(10000) }); } catch { throw new ProviderError(true, 'GitHub activity is temporarily unavailable.'); }
    if (!result.ok) throw new ProviderError(result.status === 429 || result.status >= 500, 'GitHub activity could not be read.');
    return result.json();
  });
  const calendar = response.data?.user?.contributionsCollection?.contributionCalendar;
  if (response.errors || !calendar) return { status: 'unavailable' as const, days: [] };
  const days = calendar.weeks.flatMap((week: { contributionDays: { date: string; contributionCount: number }[] }) => week.contributionDays.map(d => ({ date: d.date, count: Number.isSafeInteger(d.contributionCount) && d.contributionCount >= 0 ? d.contributionCount : null })));
  return { status: 'available' as const, days };
}
