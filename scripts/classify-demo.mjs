import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export function classifyDemo(paths, trusted = true) {
  if (!trusted) return true;
  return paths.some(raw => {
    const p = raw.replaceAll('\\', '/').replace(/^\.\//, '');
    if (!p || /^(?:docs|tests|handoff|functions|dataconnect|packages\/sql-(?:admin|client))\//.test(p) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(p) || /^(?:README|LICENSE|CHANGELOG)(?:\.[^/]*)?$/i.test(p)) return false;
    // The static app shares only client components, CSS, assets and demo data.
    if (/^apps\/web\//.test(p)) return /^apps\/web\/(?:components|public)\//.test(p) || /^apps\/web\/lib\/demo-activity\.ts$/.test(p) || /^apps\/web\/app\/globals\.css$/.test(p) || /^apps\/web\/package\.json$/.test(p);
    return true; // unknown/shared/build/workflow changes conservatively rebuild Hosting only
  });
}
export function fromGit(base, head) {
  if (!/^[0-9a-f]{40,64}$/i.test(base ?? '') || !/^[0-9a-f]{40,64}$/i.test(head ?? '') || /^0+$/.test(base)) return true;
  try { execFileSync('git',['merge-base','--is-ancestor',base,head],{stdio:'ignore'}); return classifyDemo(execFileSync('git',['diff','--name-only','-z','--no-renames',base,head],{encoding:'utf8'}).split('\0')); } catch { return true; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
 const hosting = fromGit(process.env.RELEASE_BASE, process.env.RELEASE_HEAD); console.log(JSON.stringify({hosting}));
 if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `hosting=${hosting}\n`);
}
