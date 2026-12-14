/**
 * Lexicon of the Wanderer — translation proxy core.
 *
 * Forwards translation requests to the official Google Cloud Translation API (Basic, v2):
 *   POST https://translation.googleapis.com/language/translate/v2
 *   GET  https://translation.googleapis.com/language/translate/v2/languages
 * The API key lives only in this process (environment variable GOOGLE_TRANSLATE_API_KEY);
 * it is never sent to the browser. No scraping or unofficial endpoints are used.
 *
 * Framework-free: `handle(req)` takes a plain request object and returns { status, headers, body },
 * so it can run behind Node's http server (server.mjs), a Cloud Run / Cloud Functions handler
 * (function.mjs) or tests.
 */

const GOOGLE_BASE = 'https://translation.googleapis.com/language/translate/v2';
const LANG_RE = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})?$/;

export const LIMITS = {
  maxChars: 2000,          // a short passage; longer text is refused rather than silently cut
  perMinute: 30,           // per client address
  dailyChars: 250000,      // whole proxy, protects the billing account
  cacheEntries: 5000,
  cacheTtlMs: 7 * 24 * 3600 * 1000,
};

/** Small LRU cache with expiry. */
class Lru {
  constructor(max, ttl) { this.max = max; this.ttl = ttl; this.map = new Map(); }
  get(k) {
    const e = this.map.get(k);
    if (!e) return undefined;
    if (Date.now() - e.at > this.ttl) { this.map.delete(k); return undefined; }
    this.map.delete(k); this.map.set(k, e);
    return e.v;
  }
  set(k, v) {
    this.map.set(k, { v, at: Date.now() });
    if (this.map.size > this.max) this.map.delete(this.map.keys().next().value);
  }
}

/**
 * @param {object} o
 * @param {string} [o.apiKey]          Google Cloud API key restricted to the Cloud Translation API
 * @param {string[]} [o.allowedOrigins] browser origins allowed by CORS ("*" for any)
 * @param {boolean} [o.stub]           local development only: returns clearly-marked fake output, never labelled Google
 * @param {typeof fetch} [o.fetchImpl]
 * @param {Partial<typeof LIMITS>} [o.limits]
 */
export function createTranslator(o = {}) {
  const limits = { ...LIMITS, ...(o.limits ?? {}) };
  const fetchImpl = o.fetchImpl ?? globalThis.fetch;
  const cache = new Lru(limits.cacheEntries, limits.cacheTtlMs);
  const buckets = new Map();
  let day = new Date().toISOString().slice(0, 10);
  let charsToday = 0;
  let languagesCache = null;
  const allowed = (o.allowedOrigins ?? []).map((s) => s.trim()).filter(Boolean);

  const cors = (origin) => {
    const h = { 'Vary': 'Origin' };
    if (allowed.includes('*')) h['Access-Control-Allow-Origin'] = '*';
    else if (origin && allowed.includes(origin)) h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
    return h;
  };
  const json = (status, body, origin, extra = {}) => ({ status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(origin), ...extra }, body: JSON.stringify(body) });

  const allow = (ip) => {
    const now = Date.now();
    const b = buckets.get(ip) ?? { tokens: limits.perMinute, at: now };
    b.tokens = Math.min(limits.perMinute, b.tokens + ((now - b.at) / 60000) * limits.perMinute);
    b.at = now;
    if (b.tokens < 1) { buckets.set(ip, b); return false; }
    b.tokens -= 1; buckets.set(ip, b);
    if (buckets.size > 10000) buckets.clear();
    return true;
  };

  async function translate(body, origin, ip) {
    const q = typeof body?.q === 'string' ? body.q.trim() : '';
    const target = typeof body?.target === 'string' ? body.target : '';
    const source = typeof body?.source === 'string' && body.source && body.source !== 'auto' ? body.source : undefined;
    if (!q) return json(400, { error: 'empty', message: 'Nothing to translate.' }, origin);
    if (q.length > limits.maxChars) return json(413, { error: 'too_long', message: `Text is longer than ${limits.maxChars} characters.` }, origin);
    if (!LANG_RE.test(target) || (source && !LANG_RE.test(source))) return json(400, { error: 'bad_language', message: 'Unknown language code.' }, origin);

    const key = `${source ?? 'auto'}|${target}|${q}`;
    const hit = cache.get(key);
    if (hit) return json(200, { ...hit, cached: true }, origin);

    if (o.stub) {
      // Development stub: obviously not a translation, never attributed to Google.
      const out = { translatedText: `[stub ${target}] ${q}`, detectedSourceLanguage: source ?? 'en', provider: 'stub' };
      cache.set(key, out);
      return json(200, { ...out, cached: false }, origin);
    }
    if (!o.apiKey) return json(503, { error: 'not_configured', message: 'The translation service has not been configured yet.' }, origin);
    if (!allow(ip || 'unknown')) return json(429, { error: 'rate_limited', message: 'Too many translations in a short time. Wait a moment and try again.' }, origin, { 'Retry-After': '20' });

    const today = new Date().toISOString().slice(0, 10);
    if (today !== day) { day = today; charsToday = 0; }
    if (charsToday + q.length > limits.dailyChars) return json(429, { error: 'daily_limit', message: 'The daily translation allowance has been used up. It resets tomorrow.' }, origin);

    let res;
    try {
      res = await fetchImpl(`${GOOGLE_BASE}?key=${encodeURIComponent(o.apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q, target, format: 'text', ...(source ? { source } : {}) }),
      });
    } catch {
      return json(502, { error: 'unavailable', message: 'The translation service could not be reached.' }, origin);
    }
    if (!res.ok) {
      // Never echo Google's error body: it can contain the request URL with the key.
      const status = res.status === 429 ? 429 : 502;
      return json(status, { error: res.status === 429 ? 'rate_limited' : 'unavailable', message: 'The translation service is temporarily unavailable.' }, origin);
    }
    const data = await res.json().catch(() => null);
    const t = data?.data?.translations?.[0];
    if (!t || typeof t.translatedText !== 'string') return json(502, { error: 'unavailable', message: 'The translation service returned an unexpected answer.' }, origin);
    charsToday += q.length;
    const out = { translatedText: t.translatedText, detectedSourceLanguage: t.detectedSourceLanguage ?? source ?? null, provider: 'google' };
    cache.set(key, out);
    return json(200, { ...out, cached: false }, origin);
  }

  async function languages(origin) {
    if (languagesCache) return json(200, languagesCache, origin, { 'Cache-Control': 'public, max-age=86400' });
    if (o.stub || !o.apiKey) return json(o.stub ? 200 : 503, o.stub ? { languages: [], provider: 'stub' } : { error: 'not_configured', message: 'The translation service has not been configured yet.' }, origin);
    try {
      const res = await fetchImpl(`${GOOGLE_BASE}/languages?target=en&key=${encodeURIComponent(o.apiKey)}`);
      if (!res.ok) return json(502, { error: 'unavailable', message: 'Language list unavailable.' }, origin);
      const data = await res.json();
      languagesCache = { languages: (data?.data?.languages ?? []).map((l) => ({ code: l.language, name: l.name })), provider: 'google' };
      return json(200, languagesCache, origin, { 'Cache-Control': 'public, max-age=86400' });
    } catch {
      return json(502, { error: 'unavailable', message: 'Language list unavailable.' }, origin);
    }
  }

  /** @param {{ method: string, path: string, body?: any, origin?: string, ip?: string }} req */
  async function handle(req) {
    const path = (req.path || '/').replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return { status: 204, headers: cors(req.origin), body: '' };
    if (req.method === 'GET' && (path === '/' || path.endsWith('/health'))) return json(200, { ok: true, configured: !!o.apiKey || !!o.stub, provider: o.stub ? 'stub' : 'google' }, req.origin);
    if (req.method === 'GET' && path.endsWith('/languages')) return languages(req.origin);
    if (req.method === 'POST' && (path.endsWith('/translate') || path === '/')) return translate(req.body, req.origin, req.ip);
    return json(404, { error: 'not_found' }, req.origin);
  }

  return { handle, _cache: cache };
}

/** Reads the configuration from environment variables (see .env.example). */
export function fromEnv(env = process.env) {
  return createTranslator({
    apiKey: env.GOOGLE_TRANSLATE_API_KEY || undefined,
    allowedOrigins: (env.ALLOWED_ORIGINS || '').split(','),
    stub: env.TRANSLATE_STUB === '1',
    limits: {
      ...(env.MAX_CHARS ? { maxChars: Number(env.MAX_CHARS) } : {}),
      ...(env.RATE_PER_MINUTE ? { perMinute: Number(env.RATE_PER_MINUTE) } : {}),
      ...(env.DAILY_CHAR_LIMIT ? { dailyChars: Number(env.DAILY_CHAR_LIMIT) } : {}),
    },
  });
}
