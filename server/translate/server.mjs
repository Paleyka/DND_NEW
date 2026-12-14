#!/usr/bin/env node
/**
 * Stand-alone translation proxy (Node 18+, no dependencies).
 *   node server/translate/server.mjs
 * Reads server/translate/.env if present, then the process environment. Suitable for Cloud Run,
 * a small VPS, or local development (Vite proxies /api to it, see vite.config.ts).
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromEnv } from './core.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
try {
  for (const line of fs.readFileSync(path.join(here, '.env'), 'utf8').split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch { /* no .env file: use the environment */ }

const translator = fromEnv();
const port = Number(process.env.PORT || 8787);

http.createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => { raw += c; if (raw.length > 20000) req.destroy(); });
  req.on('end', async () => {
    let body;
    try { body = raw ? JSON.parse(raw) : undefined; } catch { body = undefined; }
    const url = new URL(req.url || '/', 'http://local');
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    const out = await translator.handle({ method: req.method || 'GET', path: url.pathname, body, origin: req.headers.origin, ip });
    res.writeHead(out.status, out.headers);
    res.end(out.body);
  });
}).listen(port, () => {
  const mode = process.env.TRANSLATE_STUB === '1' ? 'STUB (fake output, development only)' : process.env.GOOGLE_TRANSLATE_API_KEY ? 'Google Cloud Translation v2' : 'NOT CONFIGURED (set GOOGLE_TRANSLATE_API_KEY)';
  console.log(`Lexicon translation proxy on :${port} — ${mode}`);
});
