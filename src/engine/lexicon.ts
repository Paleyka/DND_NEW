/**
 * The Lexicon of the Wanderer — pure logic (no React, no storage).
 * A profile holds one student's personal vocabulary, preferences, revision schedule and
 * Lexicon achievements. Every function returns a new profile object.
 */

export type LexStatus = 'discovered' | 'learning' | 'learned';
export type LexProvider = 'google' | 'stub' | 'manual' | 'edited';
export type LexMode = 'free' | 'assisted' | 'independent';

export interface LexSrs { box: number; due: number; lastReviewed?: number; correct: number; wrong: number }

export interface LexEntry {
  id: string;                 // stable id, never reused
  seq: number;                // creation order (chronological sort); display numbers are derived
  term: string;               // English word or expression as the student saved it
  termKey: string;            // normalised for duplicate detection
  translation: string;
  alternatives: string[];     // other meanings added by the student or teacher
  sourceLang: string;
  targetLang: string;
  provider: LexProvider;      // where the translation came from ('edited' once changed by hand)
  context?: string;           // sentence from the game where the word was met
  chapter?: number;
  location?: string;
  addedAt: number;
  lookups: number;
  status: LexStatus;
  learnedAt?: number;
  learnedVia?: 'revision' | 'manual' | 'teacher';
  notes?: string;
  teacherNotes?: string;
  sense?: number;             // 2, 3… when the same term is kept with a separate contextual meaning
  srs: LexSrs;
}

export interface LexPrefs { source: string; target: string; autoSave: boolean; animations: boolean; sounds: boolean }

export interface LexStats {
  collectedKeys: string[];        // every unique term ever collected (never shrinks: no farming by delete/re-add)
  learnedByRevision: string[];    // unique terms that reached Learned through revision
  revisionSessions: number;       // completed personal revision sessions (≥ 5 different words each)
  sessions: number;               // separate Lexicon study sessions
  lastActivity?: number;
  translations: number;           // requests made (for the teacher; earns nothing)
}

export interface LexProfile {
  id: string;
  name: string;
  createdAt: number;
  prefs: LexPrefs;
  entries: LexEntry[];
  nextSeq: number;
  stats: LexStats;
  achievements: Record<string, number>;
}

export const DEFAULT_PREFS: LexPrefs = { source: 'en', target: 'ru', autoSave: true, animations: true, sounds: true };
export const SESSION_GAP_MS = 2 * 3600 * 1000;
/** Spaced-repetition intervals per box, in days (box 0 = again within the session). */
export const SRS_DAYS = [0, 1, 3, 7, 14, 30, 60];
export const LEARNED_BOX = 4;   // four successful spaced recalls in a row → Learned through revision
const DAY = 86400000;

let idCounter = 0;
export function newId(prefix = 'lx'): string {
  idCounter = (idCounter + 1) % 1679616;
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36).padStart(4, '0')}${Math.floor(Math.random() * 1296).toString(36)}`;
}

export function createProfile(name: string, now = Date.now()): LexProfile {
  return {
    id: newId('st'), name: name.trim() || 'Student', createdAt: now, prefs: { ...DEFAULT_PREFS }, entries: [], nextSeq: 1,
    stats: { collectedKeys: [], learnedByRevision: [], revisionSessions: 0, sessions: 0, translations: 0 }, achievements: {},
  };
}

/** "  To Give in! " → "to give in"; curly quotes and edge punctuation removed. */
export function termKey(term: string): string {
  return term.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”"«»]/g, '').replace(/\s+/g, ' ').trim().replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '');
}

/** Words or short expressions are worth keeping automatically; whole sentences are not. */
export function isShortExpression(text: string): boolean {
  const t = text.trim();
  if (!t || t.length > 60) return false;
  const words = t.split(/\s+/).filter(Boolean);
  return words.length <= 6 && !/[.!?;]\s+\S/.test(t);
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const sameMeaning = (a: string, b: string) => clean(a).toLowerCase() === clean(b).toLowerCase();

export interface AddInput {
  term: string; translation: string; sourceLang?: string; targetLang?: string; provider?: LexProvider;
  context?: string; chapter?: number; location?: string; notes?: string;
  asNewSense?: boolean;       // keep as a separate contextual meaning even if the term exists
}
export interface AddResult { profile: LexProfile; entry: LexEntry; created: boolean; duplicateOf?: LexEntry }

/** Find an existing entry for the same term and target language. */
export function findEntry(p: LexProfile, term: string, targetLang = p.prefs.target): LexEntry | undefined {
  const k = termKey(term);
  return p.entries.find((e) => e.termKey === k && e.targetLang === targetLang);
}

export function addEntry(p: LexProfile, inp: AddInput, now = Date.now()): AddResult {
  const term = clean(inp.term);
  const translation = clean(inp.translation);
  const targetLang = inp.targetLang ?? p.prefs.target;
  const key = termKey(term);
  if (!key) throw new Error('empty term');
  const existing = p.entries.filter((e) => e.termKey === key && e.targetLang === targetLang);
  if (existing.length && !inp.asNewSense) {
    // the same expression again: count the look-up, keep the first context, offer the new meaning as an alternative
    const e = existing.find((x) => sameMeaning(x.translation, translation) || x.alternatives.some((a) => sameMeaning(a, translation))) ?? existing[0];
    const alt = translation && !sameMeaning(e.translation, translation) && !e.alternatives.some((a) => sameMeaning(a, translation)) ? [...e.alternatives, translation] : e.alternatives;
    const upd: LexEntry = { ...e, lookups: e.lookups + 1, alternatives: alt, context: e.context ?? inp.context, chapter: e.chapter ?? inp.chapter, location: e.location ?? inp.location };
    return { profile: touch({ ...p, entries: p.entries.map((x) => (x.id === e.id ? upd : x)) }, now), entry: upd, created: false, duplicateOf: e };
  }
  const entry: LexEntry = {
    id: newId(), seq: p.nextSeq, term, termKey: key, translation, alternatives: [], sourceLang: inp.sourceLang ?? 'en', targetLang,
    provider: inp.provider ?? 'manual', context: inp.context ? clean(inp.context) : undefined, chapter: inp.chapter, location: inp.location,
    addedAt: now, lookups: 1, status: 'discovered', notes: inp.notes, sense: existing.length ? existing.length + 1 : undefined,
    srs: { box: 0, due: now, correct: 0, wrong: 0 },
  };
  const collected = p.stats.collectedKeys.includes(key) ? p.stats.collectedKeys : [...p.stats.collectedKeys, key];
  const np = touch({ ...p, entries: [...p.entries, entry], nextSeq: p.nextSeq + 1, stats: { ...p.stats, collectedKeys: collected } }, now);
  return { profile: np, entry, created: true, duplicateOf: existing[0] };
}

/** Records a look-up of a term that is already saved (translating again never creates a duplicate). */
export function countLookup(p: LexProfile, term: string, now = Date.now()): LexProfile {
  const e = findEntry(p, term);
  const stats = { ...p.stats, translations: p.stats.translations + 1 };
  if (!e) return touch({ ...p, stats }, now);
  return touch({ ...p, stats, entries: p.entries.map((x) => (x.id === e.id ? { ...x, lookups: x.lookups + 1 } : x)) }, now);
}

export function updateEntry(p: LexProfile, id: string, patch: Partial<Pick<LexEntry, 'term' | 'translation' | 'alternatives' | 'notes' | 'teacherNotes' | 'context'>>): LexProfile {
  return {
    ...p, entries: p.entries.map((e) => {
      if (e.id !== id) return e;
      const n = { ...e, ...patch };
      if (patch.term !== undefined) n.termKey = termKey(patch.term) || e.termKey;
      if (patch.translation !== undefined && !sameMeaning(patch.translation, e.translation)) n.provider = 'edited';
      return n;
    }),
  };
}

export function removeEntry(p: LexProfile, id: string): LexProfile {
  return { ...p, entries: p.entries.filter((e) => e.id !== id) };
}

export interface StatusRules { learnedRequiresRevision: boolean }

/** Changes the learning status. Returns null when the rules do not allow it (e.g. Learned needs revision). */
export function setStatus(p: LexProfile, id: string, status: LexStatus, by: 'student' | 'teacher', rules: StatusRules, now = Date.now()): LexProfile | null {
  const e = p.entries.find((x) => x.id === id);
  if (!e) return null;
  if (status === 'learned' && by === 'student' && rules.learnedRequiresRevision && e.learnedVia !== 'revision') return null;
  const n: LexEntry = status === 'learned'
    ? { ...e, status, learnedAt: e.learnedAt ?? now, learnedVia: e.learnedVia ?? (by === 'teacher' ? 'teacher' : 'manual') }
    : { ...e, status, learnedAt: undefined, learnedVia: e.learnedVia === 'revision' ? 'revision' : undefined };
  return { ...p, entries: p.entries.map((x) => (x.id === id ? n : x)) };
}

/** Spaced repetition: one answer in a revision activity. */
export function review(p: LexProfile, id: string, correct: boolean, now = Date.now()): LexProfile {
  let learnedKey: string | null = null;
  const entries = p.entries.map((e) => {
    if (e.id !== id) return e;
    // only a recall at (or after) the due time moves the word up: drilling it ten times in a row is not spaced recall
    const isDue = e.srs.due <= now;
    const box = correct ? (isDue ? Math.min(SRS_DAYS.length - 1, e.srs.box + 1) : e.srs.box) : 0;
    const due = correct ? (isDue ? now + SRS_DAYS[box] * DAY : e.srs.due) : now + 10 * 60000;
    const srs: LexSrs = { box, due, lastReviewed: now, correct: e.srs.correct + (correct ? 1 : 0), wrong: e.srs.wrong + (correct ? 0 : 1) };
    let n: LexEntry = { ...e, srs, status: e.status === 'discovered' ? 'learning' : e.status };
    if (correct && box >= LEARNED_BOX && n.status !== 'learned') { n = { ...n, status: 'learned', learnedAt: now, learnedVia: 'revision' }; learnedKey = e.termKey; }
    if (correct && box >= LEARNED_BOX && n.learnedVia !== 'revision') { n = { ...n, learnedVia: 'revision' }; learnedKey = e.termKey; }
    return n;
  });
  const lk = learnedKey as string | null;
  const lbr = lk && !p.stats.learnedByRevision.includes(lk) ? [...p.stats.learnedByRevision, lk] : p.stats.learnedByRevision;
  return touch({ ...p, entries, stats: { ...p.stats, learnedByRevision: lbr } }, now);
}

/** A revision session counts only with at least 5 different words answered. */
export function completeRevisionSession(p: LexProfile, distinctWords: number, now = Date.now()): LexProfile {
  if (distinctWords < 5) return p;
  return touch({ ...p, stats: { ...p.stats, revisionSessions: p.stats.revisionSessions + 1 } }, now);
}

/** Marks Lexicon activity; a new study session starts after a two-hour break. */
export function touch(p: LexProfile, now = Date.now()): LexProfile {
  const last = p.stats.lastActivity;
  const sessions = !last || now - last >= SESSION_GAP_MS ? p.stats.sessions + 1 : p.stats.sessions;
  return { ...p, stats: { ...p.stats, sessions, lastActivity: now } };
}

// ── views ──
export function displayNumber(n: number): string { return String(n).padStart(3, '0'); }

/** Chronological numbering of the whole collection (deleting an entry renumbers the ones after it). */
export function numbered(entries: LexEntry[]): { n: number; e: LexEntry }[] {
  return [...entries].sort((a, b) => a.seq - b.seq).map((e, i) => ({ n: i + 1, e }));
}

export function needsRevision(e: LexEntry, now = Date.now()): boolean {
  if (e.status === 'learned') return false;
  return (e.status === 'learning' && e.srs.due <= now) || e.srs.wrong > e.srs.correct || e.lookups >= 3;
}

export function statsOf(p: LexProfile, now = Date.now()) {
  return {
    discovered: p.entries.length,
    learning: p.entries.filter((e) => e.status === 'learning').length,
    learned: p.entries.filter((e) => e.status === 'learned').length,
    toRevise: p.entries.filter((e) => needsRevision(e, now)).length,
  };
}

export type SortKey = 'chrono' | 'alpha' | 'lookups';
export interface Filter { q?: string; status?: LexStatus | 'all'; chapter?: number | 'all'; sort?: SortKey }

export function filterEntries(p: LexProfile, f: Filter): { n: number; e: LexEntry }[] {
  const q = (f.q ?? '').toLowerCase().trim();
  let list = numbered(p.entries).filter(({ e }) =>
    (!q || e.term.toLowerCase().includes(q) || e.translation.toLowerCase().includes(q) || e.alternatives.some((a) => a.toLowerCase().includes(q)) || (e.context ?? '').toLowerCase().includes(q))
    && (!f.status || f.status === 'all' || e.status === f.status)
    && (f.chapter === undefined || f.chapter === 'all' || e.chapter === f.chapter));
  if (f.sort === 'alpha') list = [...list].sort((a, b) => a.e.termKey.localeCompare(b.e.termKey));
  if (f.sort === 'lookups') list = [...list].sort((a, b) => b.e.lookups - a.e.lookups || a.n - b.n);
  return list;
}

// ── revision ──
/** Higher = more urgent: looked up often, answered wrongly, not revised lately, currently Learning. */
export function priority(e: LexEntry, now = Date.now()): number {
  const days = e.srs.lastReviewed ? (now - e.srs.lastReviewed) / DAY : 10;
  return Math.min(e.lookups, 6) * 2 + e.srs.wrong * 3 + (e.status === 'learning' ? 4 : 0) + Math.min(days, 10) + (e.srs.due <= now ? 5 : -5) + (e.status === 'learned' ? -8 : 0);
}

export function pickForRevision(p: LexProfile, n: number, now = Date.now()): LexEntry[] {
  return [...p.entries].filter((e) => e.translation.trim()).sort((a, b) => priority(b, now) - priority(a, now) || a.seq - b.seq).slice(0, n);
}

export type ActivityKind = 'flash-en' | 'flash-native' | 'quiz' | 'quiz-reverse' | 'match' | 'memory' | 'scramble' | 'spelling' | 'gap';

export interface Activity {
  kind: ActivityKind;
  items: LexEntry[];
  // quiz: options per item (translations or terms of OTHER real entries — never invented)
  options?: Record<string, string[]>;
  // scramble: shuffled letters per item
  scrambled?: Record<string, string>;
  // gap: the context with the term blanked
  gaps?: Record<string, string>;
}

function rng(seed: number) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function shuffle<T>(a: T[], r: () => number): T[] { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

export const LEVEL_FORMATS: Record<'A1-A2' | 'B1-B2' | 'C1', { count: number; kinds: ActivityKind[] }> = {
  'A1-A2': { count: 6, kinds: ['flash-en', 'memory', 'quiz', 'match', 'flash-native', 'scramble'] },
  'B1-B2': { count: 8, kinds: ['quiz', 'flash-native', 'match', 'scramble', 'gap', 'spelling', 'memory', 'flash-en', 'quiz-reverse'] },
  C1: { count: 10, kinds: ['spelling', 'gap', 'quiz-reverse', 'flash-native', 'scramble', 'match', 'quiz'] },
};

const wordOnly = (t: string) => /^[A-Za-z][A-Za-z'-]{3,15}$/.test(t);
export function blankContext(e: LexEntry): string | null {
  if (!e.context) return null;
  const re = new RegExp(`\\b${e.term.replace(/^to\s+/i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  if (!re.test(e.context)) return null;
  return e.context.replace(re, '_____');
}

/**
 * Builds a revision activity of the requested kind from real entries only. Returns null when the
 * collection cannot support that format honestly (too few words, no context, no distinct distractors).
 */
export function buildActivity(kind: ActivityKind, pool: LexEntry[], all: LexEntry[], seed = Date.now()): Activity | null {
  const r = rng(seed);
  const items = pool.filter((e) => e.translation.trim());
  if (!items.length) return null;
  switch (kind) {
    case 'flash-en': case 'flash-native': return { kind, items };
    case 'match': return items.length >= 3 && new Set(items.map((e) => e.translation.toLowerCase())).size === items.length ? { kind, items: items.slice(0, 6) } : null;
    case 'memory': { const it = items.slice(0, 6); return it.length >= 3 && new Set(it.map((e) => e.translation.toLowerCase())).size === it.length ? { kind, items: it } : null; }
    case 'quiz': case 'quiz-reverse': {
      const field = kind === 'quiz' ? 'translation' : 'term';
      const options: Record<string, string[]> = {};
      const usable: LexEntry[] = [];
      for (const e of items) {
        const right = e[field];
        const others = [...new Set(all.filter((o) => o.id !== e.id && o.termKey !== e.termKey && o[field].trim() && !sameMeaning(o[field], right) && !e.alternatives.some((a) => sameMeaning(a, o[field]))).map((o) => o[field]))];
        if (others.length < 3) continue;
        options[e.id] = shuffle([right, ...shuffle(others, r).slice(0, 3)], r);
        usable.push(e);
      }
      return usable.length ? { kind, items: usable, options } : null;
    }
    case 'scramble': {
      const scrambled: Record<string, string> = {};
      const usable = items.filter((e) => wordOnly(e.term));
      for (const e of usable) {
        let s = e.term;
        for (let i = 0; i < 8 && s.toLowerCase() === e.term.toLowerCase(); i++) s = shuffle([...e.term.toLowerCase()], r).join('');
        scrambled[e.id] = s.toUpperCase();
      }
      const ok = usable.filter((e) => scrambled[e.id].toLowerCase() !== e.term.toLowerCase());
      return ok.length ? { kind, items: ok, scrambled } : null;
    }
    case 'spelling': return { kind, items };
    case 'gap': {
      const gaps: Record<string, string> = {};
      const usable = items.filter((e) => { const g = blankContext(e); if (g) gaps[e.id] = g; return !!g; });
      return usable.length ? { kind, items: usable, gaps } : null;
    }
  }
}

/** A session plan for the level: the first formats the collection can support, in level order. */
export function planSession(p: LexProfile, level: 'A1-A2' | 'B1-B2' | 'C1', seed = Date.now(), now = Date.now()): Activity[] {
  const cfg = LEVEL_FORMATS[level];
  const pool = pickForRevision(p, cfg.count, now);
  const out: Activity[] = [];
  for (const k of cfg.kinds) {
    const a = buildActivity(k, pool, p.entries, seed + out.length);
    if (a) out.push(a);
    if (out.length >= 3) break;
  }
  return out;
}

export function normalizeAnswer(s: string): string { return s.toLowerCase().replace(/[’‘]/g, "'").replace(/^to\s+/, '').replace(/[^\p{L}\p{N}' -]/gu, '').replace(/\s+/g, ' ').trim(); }
export function checkTyped(e: LexEntry, typed: string): boolean { return normalizeAnswer(typed) === normalizeAnswer(e.term) && !!normalizeAnswer(typed); }

// ── achievements ──
export interface LexAchievement { id: string; title: string; condition: string; icon: 'ink' | 'quill' | 'book' | 'seal' | 'candle' | 'scroll'; category: 'collecting' | 'learning' | 'practice' | 'habit'; test: (p: LexProfile) => boolean }

export const LEX_ACHIEVEMENTS: LexAchievement[] = [
  { id: 'lex_first_ink', title: 'The First Ink', condition: 'Add the first word to the Lexicon', icon: 'ink', category: 'collecting', test: (p) => p.stats.collectedKeys.length >= 1 },
  { id: 'lex_apprentice', title: 'Apprentice Scribe', condition: 'Collect 10 unique vocabulary entries', icon: 'quill', category: 'collecting', test: (p) => p.stats.collectedKeys.length >= 10 },
  { id: 'lex_keeper', title: 'The Keeper of Words', condition: 'Collect 50 unique vocabulary entries', icon: 'book', category: 'collecting', test: (p) => p.stats.collectedKeys.length >= 50 },
  { id: 'lex_hundred', title: 'A Hundred Words', condition: 'Collect 100 unique vocabulary entries', icon: 'book', category: 'collecting', test: (p) => p.stats.collectedKeys.length >= 100 },
  { id: 'lex_living', title: 'The Living Lexicon', condition: 'Collect 250 unique vocabulary entries', icon: 'scroll', category: 'collecting', test: (p) => p.stats.collectedKeys.length >= 250 },
  { id: 'lex_remembered', title: 'Words Remembered', condition: 'Learn 25 words through successful revision', icon: 'seal', category: 'learning', test: (p) => p.stats.learnedByRevision.length >= 25 },
  { id: 'lex_never_fades', title: 'Ink Never Fades', condition: 'Learn 100 words through successful revision', icon: 'seal', category: 'learning', test: (p) => p.stats.learnedByRevision.length >= 100 },
  { id: 'lex_beyond', title: 'Beyond Translation', condition: 'Complete 10 personalised vocabulary revision sessions', icon: 'quill', category: 'practice', test: (p) => p.stats.revisionSessions >= 10 },
  { id: 'lex_habit', title: "A Scholar's Habit", condition: 'Use the Lexicon across 5 separate learning sessions', icon: 'candle', category: 'habit', test: (p) => p.stats.sessions >= 5 },
];

/** Unlocks any newly earned achievements; returns the profile and the ones just unlocked. */
export function checkAchievements(p: LexProfile, now = Date.now()): { profile: LexProfile; unlocked: LexAchievement[] } {
  const unlocked = LEX_ACHIEVEMENTS.filter((a) => !p.achievements[a.id] && a.test(p));
  if (!unlocked.length) return { profile: p, unlocked };
  const achievements = { ...p.achievements };
  for (const a of unlocked) achievements[a.id] = now;
  return { profile: { ...p, achievements }, unlocked };
}

// ── export / import ──
export const STATUS_LABEL: Record<LexStatus, string> = { discovered: 'Discovered', learning: 'Learning', learned: 'Learned' };

const csvCell = (v: string | number | undefined) => {
  let s = v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;                     // no spreadsheet formulas from game text
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(p: LexProfile, only?: LexStatus): string {
  const rows = numbered(p.entries).filter(({ e }) => !only || e.status === only);
  const head = ['Number', 'English', 'Translation', 'Context', 'Learning Status', 'Other meanings', 'Chapter', 'Location', 'Added', 'Look-ups', 'Notes', 'Teacher notes'];
  const lines = rows.map(({ n, e }) => [displayNumber(n), e.term, e.translation, e.context, STATUS_LABEL[e.status], e.alternatives.join('; '), e.chapter, e.location, new Date(e.addedAt).toISOString().slice(0, 10), e.lookups, e.notes, e.teacherNotes].map(csvCell).join(','));
  return '﻿' + [head.join(','), ...lines].join('\r\n');
}

export interface LexBackup { format: 'hollow-crown-lexicon'; version: 1; exportedAt: number; profile: LexProfile }

export function toBackup(p: LexProfile, now = Date.now()): LexBackup { return { format: 'hollow-crown-lexicon', version: 1, exportedAt: now, profile: p }; }

/** Validates and repairs an imported backup; never trusts the file's shape. */
export function fromBackup(raw: unknown): { ok: true; profile: LexProfile } | { ok: false; error: string } {
  const b = raw as Partial<LexBackup> | null;
  if (!b || b.format !== 'hollow-crown-lexicon' || !b.profile || typeof b.profile !== 'object') return { ok: false, error: 'This is not a Lexicon backup file.' };
  const src = b.profile as Partial<LexProfile>;
  if (!Array.isArray(src.entries)) return { ok: false, error: 'The backup has no vocabulary list.' };
  const str = (v: unknown, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : undefined);
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const now = Date.now();
  const entries: LexEntry[] = [];
  for (const [i, x] of (src.entries as Partial<LexEntry>[]).entries()) {
    const term = str(x?.term, 200); const translation = str(x?.translation, 1000) ?? '';
    if (!term || !termKey(term)) continue;
    const st: LexStatus = x.status === 'learning' || x.status === 'learned' ? x.status : 'discovered';
    entries.push({
      id: str(x.id, 60) || newId(), seq: num(x.seq, i + 1), term, termKey: termKey(term), translation,
      alternatives: Array.isArray(x.alternatives) ? x.alternatives.filter((a): a is string => typeof a === 'string').slice(0, 20) : [],
      sourceLang: str(x.sourceLang, 12) || 'en', targetLang: str(x.targetLang, 12) || 'ru',
      provider: (['google', 'stub', 'manual', 'edited'] as const).includes(x.provider as LexProvider) ? (x.provider as LexProvider) : 'manual',
      context: str(x.context), chapter: typeof x.chapter === 'number' ? x.chapter : undefined, location: str(x.location, 120),
      addedAt: num(x.addedAt, now), lookups: Math.max(1, Math.round(num(x.lookups, 1))), status: st,
      learnedAt: typeof x.learnedAt === 'number' ? x.learnedAt : undefined, learnedVia: (['revision', 'manual', 'teacher'] as const).includes(x.learnedVia as 'revision') ? x.learnedVia : undefined,
      notes: str(x.notes), teacherNotes: str(x.teacherNotes), sense: typeof x.sense === 'number' ? x.sense : undefined,
      srs: { box: Math.max(0, Math.min(SRS_DAYS.length - 1, Math.round(num(x.srs?.box, 0)))), due: num(x.srs?.due, now), lastReviewed: typeof x.srs?.lastReviewed === 'number' ? x.srs.lastReviewed : undefined, correct: num(x.srs?.correct, 0), wrong: num(x.srs?.wrong, 0) },
    });
  }
  const ids = new Set<string>();
  for (const e of entries) { if (ids.has(e.id)) e.id = newId(); ids.add(e.id); }
  const s = (src.stats ?? {}) as Partial<LexStats>;
  const keys = new Set([...(Array.isArray(s.collectedKeys) ? s.collectedKeys.filter((k): k is string => typeof k === 'string') : []), ...entries.map((e) => e.termKey)]);
  const profile: LexProfile = {
    id: str(src.id, 60) || newId('st'), name: str(src.name, 60) || 'Student', createdAt: num(src.createdAt, now),
    prefs: { ...DEFAULT_PREFS, ...(typeof src.prefs === 'object' && src.prefs ? src.prefs : {}) },
    entries, nextSeq: Math.max(num(src.nextSeq, 1), ...entries.map((e) => e.seq + 1), 1),
    stats: {
      collectedKeys: [...keys], learnedByRevision: Array.isArray(s.learnedByRevision) ? s.learnedByRevision.filter((k): k is string => typeof k === 'string') : [],
      revisionSessions: Math.max(0, Math.round(num(s.revisionSessions, 0))), sessions: Math.max(0, Math.round(num(s.sessions, 0))), lastActivity: typeof s.lastActivity === 'number' ? s.lastActivity : undefined, translations: Math.max(0, Math.round(num(s.translations, 0))),
    },
    achievements: typeof src.achievements === 'object' && src.achievements ? Object.fromEntries(Object.entries(src.achievements).filter(([, v]) => typeof v === 'number')) as Record<string, number> : {},
  };
  return { ok: true, profile };
}
