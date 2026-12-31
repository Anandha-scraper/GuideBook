const origin = 'https://guidebook-cse.web.app';
const expected = process.env.RELEASE_HEAD;
if (!/^[0-9a-f]{40,64}$/.test(expected ?? '')) throw new Error('Exact release SHA required.');
for (const route of ['/login/', '/student/', '/mentor/mentees/?student=gb-0481', '/hod/connections/']) {
  const response = await fetch(origin + route, { cache: 'no-store' });
  if (response.status !== 200) throw new Error(`${route}: ${response.status}`);
  const html = await response.text();
  if (!html.includes(expected)) throw new Error(`${route}: deployed commit does not match ${expected}`);
  if (!response.headers.get('content-security-policy')?.includes("connect-src 'self'")) throw new Error('Expected static-only CSP missing.');
}
for (const route of ['/api/students/', '/unknown-route/']) if ((await fetch(origin + route)).status !== 404) throw new Error(`Expected static 404: ${route}`);
console.log(`Verified HTTPS Hosting release ${expected}`);
