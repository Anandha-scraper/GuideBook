// Copy into scripts/ and adapt to the final repository layout.
// Run: node scripts/classify-deploy.mjs --base <sha> --head <sha>
// If base is absent/invalid/not ancestor, conservatively deploy all.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const all = () => ({ sql: true, functions: true, web: true });
const none = () => ({ sql: false, functions: false, web: false });

export function classify(paths, trustedBaseline = true) {
  if (!trustedBaseline) return all();
  const result = none();
  for (const raw of paths) {
    const p = raw.replaceAll('\\', '/').replace(/^\.\//, '');
    if (!p) continue;
    if (/^(?:docs|handoff|Guidebook-Codex-Handoff|tests)\//.test(p) ||
        /^(?:README(?:\.[^/]*)?|LICENSE(?:\.[^/]*)?|CHANGELOG(?:\.[^/]*)?)$/i.test(p) ||
        /^(?:apps\/web|functions)\/tests\//.test(p) ||
        /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(p)) continue;
    if (/^apps\/web\//.test(p)) result.web = true;
    else if (/^functions\//.test(p)) result.functions = true;
    else if (/^dataconnect\//.test(p) || /^packages\//.test(p) ||
             /^(?:\.github|scripts)\//.test(p) ||
             /^(?:package(?:-lock)?\.json|firebase\.json|\.firebaserc|\.npmrc|\.gitignore|tsconfig(?:\.[^/]+)?\.json)$/.test(p))
      return all();
    else return all(); // unknown paths may affect builds
  }
  return result;
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

export function fromGit(base, head, force = false) {
  if (force || !base || !head || !/^[0-9a-f]{40,64}$/i.test(base) || !/^[0-9a-f]{40,64}$/i.test(head) ||
      /^0+$/.test(base)) return all();
  try {
    git(['merge-base', '--is-ancestor', base, head]);
    // Disable rename detection: renamed files count as deletion AND addition.
    const changed = git(['diff', '--name-only', '-z', '--no-renames', base, head]);
    return classify(changed.split('\0'));
  } catch {
    return all();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const get = k => args.includes(k) ? args[args.indexOf(k) + 1] : undefined;
  const result = fromGit(get('--base'), get('--head'), args.includes('--force'));
  console.log(JSON.stringify(result));
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(result).map(([k, v]) => `${k}=${v}\n`).join(''));
  }
}
