import { describe, it, expect, vi, beforeEach } from 'vitest';
// @ts-expect-error plain ESM module without types
import { createTranslator } from '../server/translate/core.mjs';
import { translate, _clearTranslateCache, setEndpointOverride } from '../src/utils/translate';

const KEY = 'AIzaSECRET-test-key-123';
function googleOk(text = 'клятва', detected = 'en') {
  return vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify({ data: { translations: [{ translatedText: text, detectedSourceLanguage: detected }] } }), { status: 200 }));
}
const post = (t: { handle: (r: unknown) => Promise<{ status: number; headers: Record<string, string>; body: string }> }, body: unknown, extra: Record<string, unknown> = {}) =>
  t.handle({ method: 'POST', path: '/translate', body, origin: 'https://paleyka.github.io', ip: '1.2.3.4', ...extra });

describe('translation proxy (server)', () => {
  it('calls the official Cloud Translation v2 endpoint with the key server-side and never returns the key', async () => {
    const f = googleOk();
    const t = createTranslator({ apiKey: KEY, allowedOrigins: ['https://paleyka.github.io'], fetchImpl: f });
    const r = await post(t, { q: 'oath', source: 'auto', target: 'ru' });
    expect(r.status).toBe(200);
    const url = String(f.mock.calls[0][0]);
    expect(url.startsWith('https://translation.googleapis.com/language/translate/v2?key=')).toBe(true);
    const sent = JSON.parse(String(f.mock.calls[0][1]!.body));
    expect(sent).toEqual({ q: 'oath', target: 'ru', format: 'text' });       // auto-detect: no source sent
    expect(JSON.parse(r.body)).toMatchObject({ translatedText: 'клятва', detectedSourceLanguage: 'en', provider: 'google', cached: false });
    expect(r.body).not.toContain(KEY);
    expect(r.headers['Access-Control-Allow-Origin']).toBe('https://paleyka.github.io');
  });

  it('caches repeated requests', async () => {
    const f = googleOk();
    const t = createTranslator({ apiKey: KEY, fetchImpl: f });
    await post(t, { q: 'oath', target: 'ru' });
    const r = await post(t, { q: 'oath', target: 'ru' });
    expect(JSON.parse(r.body).cached).toBe(true);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('does not echo Google error bodies (which can contain the key)', async () => {
    const f = vi.fn(async () => new Response(`bad request for key=${KEY}`, { status: 400 }));
    const t = createTranslator({ apiKey: KEY, fetchImpl: f });
    const r = await post(t, { q: 'oath', target: 'ru' });
    expect(r.status).toBe(502);
    expect(r.body).not.toContain(KEY);
  });

  it('validates input, limits length, rate-limits per client and reports a missing key', async () => {
    const t = createTranslator({ apiKey: KEY, fetchImpl: googleOk(), limits: { perMinute: 2, maxChars: 10 } });
    expect((await post(t, { q: '', target: 'ru' })).status).toBe(400);
    expect((await post(t, { q: 'x', target: 'r u!' })).status).toBe(400);
    expect((await post(t, { q: 'x'.repeat(11), target: 'ru' })).status).toBe(413);
    expect((await post(t, { q: 'a', target: 'ru' })).status).toBe(200);
    expect((await post(t, { q: 'b', target: 'ru' })).status).toBe(200);
    expect((await post(t, { q: 'c', target: 'ru' })).status).toBe(429);
    const none = createTranslator({});
    const r = await post(none, { q: 'oath', target: 'ru' });
    expect(r.status).toBe(503);
    expect(JSON.parse(r.body).error).toBe('not_configured');
  });

  it('stub mode is clearly marked and never claims to be Google', async () => {
    const t = createTranslator({ stub: true });
    const r = JSON.parse((await post(t, { q: 'oath', target: 'fi' })).body);
    expect(r.provider).toBe('stub');
    expect(r.translatedText).toContain('[stub fi]');
  });

  it('daily character budget protects the billing account', async () => {
    const t = createTranslator({ apiKey: KEY, fetchImpl: googleOk(), limits: { dailyChars: 8 } });
    expect((await post(t, { q: 'abcde', target: 'ru' })).status).toBe(200);
    const r = await post(t, { q: 'fghij', target: 'ru' });
    expect(r.status).toBe(429);
    expect(JSON.parse(r.body).error).toBe('daily_limit');
  });
});

describe('translation client', () => {
  beforeEach(() => { _clearTranslateCache(); });

  it('without a configured service it explains, rather than inventing a translation', async () => {
    setEndpointOverride('');
    const f = vi.fn();
    const r = await translate('oath', 'en', 'ru', f as unknown as typeof fetch);
    // in tests there is no VITE endpoint and no dev server: either not configured or a clear failure — never a fake result
    if (r.ok) throw new Error('should not succeed');
    expect(['not_configured', 'offline', 'unavailable']).toContain(r.error);
  });

  it('labels the provider from the server answer, defaults to non-Google, de-duplicates and caches', async () => {
    const stubOrUnknown = vi.fn(async () => new Response(JSON.stringify({ translatedText: 'x' }), { status: 200 }));
    const r1 = await translate('one', 'en', 'ru', stubOrUnknown as unknown as typeof fetch);
    expect(r1.ok && r1.provider).toBe('stub');
    const g = vi.fn(async () => new Response(JSON.stringify({ translatedText: 'клятва', provider: 'google', detectedSourceLanguage: 'en' }), { status: 200 }));
    const [a, b] = await Promise.all([translate('oath', 'auto', 'ru', g as unknown as typeof fetch), translate('oath', 'auto', 'ru', g as unknown as typeof fetch)]);
    expect(g).toHaveBeenCalledTimes(1);
    expect(a.ok && a.provider).toBe('google');
    expect(b.ok && b.text).toBe('клятва');
    const c = await translate('  OATH ', 'auto', 'ru', g as unknown as typeof fetch);
    expect(c.ok && c.cached).toBe(true);
  });

  it('passes server errors through as readable messages and survives network failure', async () => {
    const lim = vi.fn(async () => new Response(JSON.stringify({ error: 'rate_limited', message: 'Too many translations.' }), { status: 429 }));
    const r = await translate('a', 'en', 'ru', lim as unknown as typeof fetch);
    expect(!r.ok && r.error).toBe('rate_limited');
    const down = vi.fn(async () => { throw new TypeError('network'); });
    const d = await translate('b', 'en', 'ru', down as unknown as typeof fetch);
    expect(!d.ok && d.error).toBe('offline');
    expect((await translate('x'.repeat(2001), 'en', 'ru')).ok).toBe(false);
  });
});
