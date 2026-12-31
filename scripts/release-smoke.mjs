const checks = [];
if (process.env.DEPLOY_WEB === 'true') { if (!process.env.GUIDEBOOK_ORIGIN?.startsWith('https://')) throw new Error('Confirm the production origin.'); checks.push([`${process.env.GUIDEBOOK_ORIGIN}/api/health`, 'json'], [`${process.env.GUIDEBOOK_ORIGIN}/brand/guidebook-logo.svg`, 'svg'], [`${process.env.GUIDEBOOK_ORIGIN}/login`, 'html']); }
if (process.env.DEPLOY_FUNCTIONS === 'true') { if (!process.env.FUNCTIONS_HEALTH_URL?.startsWith('https://')) throw new Error('Confirm the Functions health URL.'); checks.push([process.env.FUNCTIONS_HEALTH_URL, 'json']); }
if (process.env.DEPLOY_SQL === 'true' && !checks.some(([url]) => url.endsWith('/api/health'))) { if (!process.env.GUIDEBOOK_ORIGIN?.startsWith('https://')) throw new Error('SQL smoke requires the scoped backend health endpoint.'); checks.push([`${process.env.GUIDEBOOK_ORIGIN}/api/health`, 'json']); }
for (const [url, type] of checks) {
  let verified = false;
  for (let attempt = 0; attempt < 6; attempt++) {
    try { const response = await fetch(url, { signal: AbortSignal.timeout(10000), redirect: 'error' }); const value = type === 'json' ? await response.json() : await response.text(); if (response.ok && (type === 'json' ? value.status === 'ok' : type === 'svg' ? value.includes('<svg') : value.includes('Guidebook'))) { verified = true; break; } } catch { /* rollout can still be becoming ready */ }
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  if (!verified) throw new Error(`Smoke check failed for ${new URL(url).pathname}. Release baseline must not advance.`);
  console.log(`Verified ${new URL(url).pathname}`);
}
