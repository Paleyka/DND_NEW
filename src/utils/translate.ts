/**
 * Browser client for the Lexicon's translation proxy (server/translate). The proxy holds the Google
 * Cloud key; this file only knows the proxy's public URL. Results are cached so that looking the
 * same expression up again costs no request.
 */

export type Provider = 'google' | 'stub';
export interface TranslateOk { ok: true; text: string; detected: string | null; provider: Provider; cached: boolean }
export interface TranslateErr { ok: false; error: 'not_configured' | 'unavailable' | 'rate_limited' | 'daily_limit' | 'too_long' | 'empty' | 'bad_language' | 'offline'; message: string }
export type TranslateResult = TranslateOk | TranslateErr;

const OVERRIDE_KEY = 'hollow-crown:translate-endpoint';
const CACHE_KEY = 'hollow-crown:translate-cache';
const MAX_CHARS = 2000;

/** Languages offered when the proxy cannot list them (all are supported by Cloud Translation v2). */
export const COMMON_LANGUAGES: { code: string; name: string }[] = [
  { code: 'en', name: 'English' }, { code: 'ru', name: 'Russian' }, { code: 'fi', name: 'Finnish' }, { code: 'uk', name: 'Ukrainian' },
  { code: 'sv', name: 'Swedish' }, { code: 'et', name: 'Estonian' }, { code: 'de', name: 'German' }, { code: 'fr', name: 'French' },
  { code: 'es', name: 'Spanish' }, { code: 'it', name: 'Italian' }, { code: 'pt', name: 'Portuguese' }, { code: 'pl', name: 'Polish' },
  { code: 'nl', name: 'Dutch' }, { code: 'tr', name: 'Turkish' }, { code: 'ar', name: 'Arabic' }, { code: 'fa', name: 'Persian' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' }, { code: 'ja', name: 'Japanese' }, { code: 'ko', name: 'Korean' }, { code: 'vi', name: 'Vietnamese' },
  { code: 'hi', name: 'Hindi' }, { code: 'so', name: 'Somali' }, { code: 'ka', name: 'Georgian' }, { code: 'kk', name: 'Kazakh' },
];

export function languageName(code: string | null | undefined): string {
  if (!code) return '';
  return COMMON_LANGUAGES.find((l) => l.code.toLowerCase() === code.toLowerCase())?.name ?? code;
}

function env(): string {
  try { return ((import.meta as unknown as { env?: Record<string, string | boolean | undefined> }).env?.VITE_TRANSLATE_ENDPOINT as string) || ''; } catch { return ''; }
}
function isDev(): boolean {
  try { return !!(import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV; } catch { return false; }
}

/** The proxy URL: teacher override → build setting → /api in development. Empty = not configured. */
export function endpoint(): string {
  let o = '';
  try { o = globalThis.localStorage?.getItem(OVERRIDE_KEY) ?? ''; } catch { /* storage unavailable */ }
  return (o || env() || (isDev() ? '/api' : '')).replace(/\/+$/, '');
}
export function setEndpointOverride(url: string) {
  try { if (url.trim()) globalThis.localStorage?.setItem(OVERRIDE_KEY, url.trim()); else globalThis.localStorage?.removeItem(OVERRIDE_KEY); } catch { /* ignore */ }
}
export function endpointOverride(): string { try { return globalThis.localStorage?.getItem(OVERRIDE_KEY) ?? ''; } catch { return ''; } }

// ── cache (memory + a small persistent copy) ──
const memory = new Map<string, TranslateOk>();
let loaded = false;
function loadCache() {
  if (loaded) return; loaded = true;
  try {
    const raw = globalThis.localStorage?.getItem(CACHE_KEY);
    if (raw) for (const [k, v] of JSON.parse(raw) as [string, TranslateOk][]) memory.set(k, v);
  } catch { /* ignore */ }
}
function saveCache() {
  try { globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify([...memory.entries()].slice(-300))); } catch { /* quota: memory cache still works */ }
}
const inflight = new Map<string, Promise<TranslateResult>>();

export function normalizeQuery(q: string): string { return q.replace(/\s+/g, ' ').trim(); }

export async function translate(qRaw: string, source: string, target: string, fetchImpl: typeof fetch = globalThis.fetch): Promise<TranslateResult> {
  const q = normalizeQuery(qRaw);
  if (!q) return { ok: false, error: 'empty', message: 'Write or select something to translate.' };
  if (q.length > MAX_CHARS) return { ok: false, error: 'too_long', message: `Please translate at most ${MAX_CHARS} characters at a time.` };
  const base = endpoint();
  if (!base) return { ok: false, error: 'not_configured', message: 'Translation is not connected yet. Your teacher can add the translation service address in the Teacher panel. You can still add words to your Lexicon by hand.' };
  loadCache();
  const key = `${base}|${source || 'auto'}|${target}|${q.toLowerCase()}`;
  const hit = memory.get(key);
  if (hit) return { ...hit, cached: true };
  const running = inflight.get(key);
  if (running) return running;
  const p = (async (): Promise<TranslateResult> => {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : undefined;
    const timer = ctl ? setTimeout(() => ctl.abort(), 12000) : undefined;
    try {
      const res = await fetchImpl(`${base}/translate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, source: source || 'auto', target }), signal: ctl?.signal });
      const data = await res.json().catch(() => ({})) as { translatedText?: string; detectedSourceLanguage?: string | null; provider?: Provider; error?: TranslateErr['error']; message?: string };
      if (!res.ok || typeof data.translatedText !== 'string') return { ok: false, error: data.error ?? 'unavailable', message: data.message ?? 'The translation service is temporarily unavailable. Your game is not affected — try again later.' };
      const out: TranslateOk = { ok: true, text: data.translatedText, detected: data.detectedSourceLanguage ?? null, provider: data.provider === 'google' ? 'google' : 'stub', cached: false };
      memory.set(key, out); saveCache();
      return out;
    } catch {
      return { ok: false, error: 'offline', message: 'The translation service could not be reached. Check the connection and try again — your game is not affected.' };
    } finally {
      if (timer) clearTimeout(timer);
      inflight.delete(key);
    }
  })();
  inflight.set(key, p);
  return p;
}

export async function fetchLanguages(fetchImpl: typeof fetch = globalThis.fetch): Promise<{ code: string; name: string }[]> {
  const base = endpoint();
  if (!base) return COMMON_LANGUAGES;
  try {
    const res = await fetchImpl(`${base}/languages`);
    const data = await res.json() as { languages?: { code: string; name: string }[] };
    return res.ok && data.languages?.length ? data.languages : COMMON_LANGUAGES;
  } catch { return COMMON_LANGUAGES; }
}

/** test helper */
export function _clearTranslateCache() { memory.clear(); inflight.clear(); loaded = true; }
