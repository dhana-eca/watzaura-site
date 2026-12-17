/**
 * Checks that every kind of response carries the security headers.
 *
 *   npm run build && npm run check:headers            # local production build
 *   npm run check:headers -- https://www.watzaura.com # the live site
 */
import { spawn } from 'node:child_process';

const port = 4396;
const remote = process.argv[2];
const base = remote ? remote.replace(/[/]$/, '') : `http://127.0.0.1:${port}`;
const WANT = {
  'x-frame-options': 'SAMEORIGIN',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000',
};
// [path, expected status]: page, file, redirect, not found.
const PATHS = [['/', 200], ['/legal/privacy', 200], ['/google5b38515883e9ee3d.html', 200], ['/robots.txt', 200], ['/favicon.ico', 200], ['/legal/privacy/', 301], ['/pricing', 301], ['/early-access', 301], ['/api/waitlist', 404], ['/no-such-page', 404]];

const server = remote ? null : spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) }, stdio: ['ignore', 'ignore', 'inherit'] });
let failures = 0;
try {
  for (let i = 0; i < 50; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  const home = await fetch(base).then((r) => r.text());
  const asset = home.match(/\/_astro\/[^"' )]+/)?.[0];
  for (const [path, status] of [...PATHS, ...(asset ? [[asset, 200]] : [])]) {
    const r = await fetch(`${base}${path}`, { redirect: 'manual' });
    const wrong = Object.entries(WANT).filter(([k, v]) => r.headers.get(k) !== v).map(([k]) => `${k}=${r.headers.get(k)}`);
    if (r.status !== status) wrong.unshift(`status ${r.status}, expected ${status}`);
    if (wrong.length) failures++;
    console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${path}${wrong.length ? ` — ${wrong.join(', ')}` : ''}`);
  }
} finally {
  server?.kill();
}
console.log(failures ? `\n${failures} failure(s)` : '\nall responses carry the security headers');
process.exit(failures ? 1 : 0);
