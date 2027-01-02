// Runs after every build (see package.json). Writes a Content-Security-Policy into each built page that names, by
// fingerprint, the exact scripts that page is allowed to run. Anything else (an injected script, a script from
// another site) is refused by the browser. Framing, HSTS and the other headers are set in public/_headers.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const dist = new URL('../dist/', import.meta.url);
let pages = 0, scripts = 0;
// Every page, including those in folders (the Portfolio profiles). recursive needs Node 20.
for (const name of readdirSync(dist, { recursive: true })) {
  if (!name.endsWith('.html')) continue;
  const file = new URL(name.split('\\').join('/'), dist);
  let html = readFileSync(file, 'utf8');
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  const hashes = new Set();
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1] || '';
    if (/\ssrc=/.test(attrs) || /application\/ld\+json/.test(attrs) || !m[2]) continue;
    hashes.add(`'sha256-${createHash('sha256').update(m[2]).digest('base64')}'`);
  }
  if (/\son[a-z]+=["']/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) {
    throw new Error(`${name}: inline event handler found; move it into a script so the policy can allow it`);
  }
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
  html = html.replace(/<meta charset="utf-8"\s*\/?>/i, (m) => `${m}<meta http-equiv="Content-Security-Policy" content="${csp}">`);
  if (!html.includes('http-equiv="Content-Security-Policy"')) throw new Error(`${name}: could not place the policy`);
  writeFileSync(file, html);
  pages++; scripts += hashes.size;
}
console.log(`secure: policy written into ${pages} pages (${scripts} script fingerprints)`);
