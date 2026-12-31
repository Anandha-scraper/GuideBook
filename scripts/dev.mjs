import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
const child = spawn('npm', ['run', 'dev', '-w', '@guidebook/web', '--', ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, GUIDEBOOK_MODE: 'demo', GUIDEBOOK_ORIGIN: 'http://127.0.0.1:3000', GUIDEBOOK_DEMO_SECRET: randomBytes(32).toString('hex') } });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
child.on('exit', code => process.exit(code ?? 1));
