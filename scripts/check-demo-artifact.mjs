import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
const root = 'apps/demo/out';
if (!existsSync(root)) throw new Error('Build the static demo first.');
let files = 0, bytes = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) { walk(file); continue; }
    files++; bytes += statSync(file).size;
    if (/\.(map|env|pem|key)$/.test(name) || /(?:handoff|node_modules|service.account)/i.test(file)) throw new Error(`Forbidden artifact: ${file}`);
    if (/\.(js|json|html|txt)$/.test(name)) {
      const text = readFileSync(file, 'utf8');
      if (/BEGIN (?:RSA |EC )?PRIVATE KEY|firebase-admin|guidebook-sql-admin|GOOGLE_APPLICATION_CREDENTIALS|GUIDEBOOK_DEMO_SECRET/.test(text)) throw new Error(`Server/secret marker in ${file}`);
    }
  }
}
walk(root);
for (const file of ['index.html','login/index.html','404.html','student/index.html','mentor/mentees/index.html','hod/connections/index.html','brand/guidebook-logo.svg']) if (!existsSync(path.join(root,file))) throw new Error(`Missing route/asset: ${file}`);
if (existsSync(path.join(root,'api'))) throw new Error('Static demo must not publish APIs.');
console.log(`Static artifact verified: ${files} files, ${(bytes / 1048576).toFixed(2)} MiB; no server or secret markers.`);
