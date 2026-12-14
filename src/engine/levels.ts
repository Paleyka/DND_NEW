import type { Cefr, DocumentDef, ExerciseDef, GameState, McqQuestion } from '../types';

/**
 * Language level (CEFR band) system.
 *
 * Every challenge has one stable id and three versions: A1–A2, B1–B2 and C1. The base fields of an
 * ExerciseDef are the B1–B2 version; `variants['A1-A2']` and `variants.C1` are complete, separately
 * written versions (own frame, instructions, passage, questions, options, answers and feedback).
 * Rewards, timers, flags and quest links are shared, so a level change never changes what can be earned.
 * The language level is independent of RPG difficulty: it never changes DCs, enemies or dice.
 */
export const LEVELS: Cefr[] = ['A1-A2', 'B1-B2', 'C1'];
export const LEVEL_LABEL: Record<Cefr, string> = { 'A1-A2': 'A1–A2', 'B1-B2': 'B1–B2', C1: 'C1' };
export const LEVEL_BLURB: Record<Cefr, string> = {
  'A1-A2': 'Short texts, everyday words, clear questions.',
  'B1-B2': 'Longer texts, inference, phrasal verbs and collocations.',
  C1: 'Long, subtle texts: implication, register, hedging and idiom.',
};
/** Listening challenges are switched off in this version: dialogues are shown as printed transcripts. */
export const LISTENING_ENABLED = false;

/** Accepts old saved values ('C1-C2') and anything unexpected. */
export function normalizeLevel(x: unknown): Cefr {
  if (x === 'A1-A2' || x === 'B1-B2' || x === 'C1') return x;
  if (x === 'C1-C2' || x === 'C2') return 'C1';
  if (x === 'A1' || x === 'A2') return 'A1-A2';
  return 'B1-B2';
}

/** The fields a non-default level must supply itself (never inherited from B1–B2). */
export const REQUIRED_LEVEL_FIELDS = ['narrativeFrame', 'instructions', 'body'] as const;

export function hasLevel(ex: ExerciseDef, level: Cefr): boolean {
  if (level === 'B1-B2') return true;
  const v = ex.variants?.[level];
  return !!v && REQUIRED_LEVEL_FIELDS.every((f) => v[f] !== undefined);
}

/**
 * Strict resolution. If the level version is missing, the B1–B2 text is NOT silently used:
 * `missing` is true and the interface must say so (and offer the teacher a choice).
 */
export function resolveLevel(ex: ExerciseDef, level: Cefr): { ex: ExerciseDef; missing: boolean } {
  if (level === 'B1-B2') return { ex, missing: false };
  if (!hasLevel(ex, level)) return { ex, missing: true };
  const v = ex.variants![level]!;
  return { ex: { ...ex, ...v, id: ex.id, ability: ex.ability, timed: ex.timed, timedReward: ex.timedReward, variants: ex.variants, audio: v.audio ?? (v.body ? undefined : ex.audio) } as ExerciseDef, missing: false };
}

export function resolveDocument(doc: DocumentDef, level: Cefr): DocumentDef & { missingLevel?: boolean } {
  if (level === 'B1-B2') return doc;
  const v = doc.levels?.[level];
  if (!v) return { ...doc, missingLevel: true };
  return { ...doc, title: v.title ?? doc.title, body: v.body };
}

// ───────────────────────── stable ids and answer order ─────────────────────────

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const canon = (t: string) => t.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
/** Stable answer id: derived from the option text, never from its position. */
export const optionId = (text: string) => 'o' + hashStr(canon(text)).toString(36);
export const optionIndexById = (q: { options: string[] }, id: string | null | undefined) => (id == null ? -1 : q.options.findIndex((o) => optionId(o) === id));
export const keyIds = (q: McqQuestion | { options: string[]; answer: number | number[] }) =>
  (Array.isArray(q.answer) ? q.answer : [q.answer]).map((i) => optionId(q.options[i]));

/** Seed for one attempt at one challenge at one level: stable across reloads, new on a retry. */
export function challengeSeed(g: Pick<GameState, 'seed' | 'startedAt' | 'attempts'> | null | undefined, exId: string, level: Cefr, extra = 0): number {
  const base = g ? (g.seed ?? g.startedAt ?? 1) : 1;
  const attempt = g?.attempts?.[exId] ?? 0;
  return hashStr(`${base}|${exId}|${level}|${attempt}|${extra}`) || 1;
}

const TFNG = ['true', 'false', 'not given'];
/** Options whose order carries meaning (True/False/Not given, Yes/No, scales) are never shuffled. */
export function isFixedOrder(q: { options: string[]; fixedOrder?: boolean }): boolean {
  if (q.fixedOrder) return true;
  const o = q.options.map(canon);
  if (o.length <= 3 && o.every((x) => TFNG.includes(x) || x === 'yes' || x === 'no')) return true;
  return false;
}

function mix32(x: number) {
  x = (x ^ 61) ^ (x >>> 16); x = Math.imul(x, 9); x ^= x >>> 4; x = Math.imul(x, 0x27d4eb2d); x ^= x >>> 15;
  return x >>> 0;
}
/** Park–Miller generator on a mixed seed (neighbouring seeds no longer give correlated first draws). */
function lcg(seed: number) {
  let s = (mix32(seed) % 2147483646) + 1;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
function shuffled<T>(a: T[], r: () => number): T[] {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}

/**
 * Balanced positions for the keys of a set of questions: positions are dealt from shuffled
 * permutations of A–D, so every letter is used equally often, and the same letter never
 * appears twice in a row (including across the boundary between two permutations).
 */
export function balancedKeyPositions(n: number, seed: number, width = 4): number[] {
  const r = lcg(seed);
  const out: number[] = [];
  while (out.length < n) {
    let block = shuffled(Array.from({ length: width }, (_, i) => i), r);
    if (out.length && block[0] === out[out.length - 1]) block = [...block.slice(1), block[0]];
    out.push(...block);
  }
  return out.slice(0, n);
}

/**
 * Display order (a list of AUTHORED option indices) for each question of a set.
 * Single-answer questions with 4 options get a balanced key position; others are shuffled; fixed-order
 * questions keep their order. Pure function of (questions, seed) → the same order after a reload.
 */
export function arrangeOptions(qs: { options: string[]; answer: number | number[]; fixedOrder?: boolean }[], seed: number): number[][] {
  const r = lcg(seed ^ 0x5bd1e995);
  const balanceable = qs.map((q) => !isFixedOrder(q) && !Array.isArray(q.answer) && q.options.length === 4);
  const positions = balancedKeyPositions(balanceable.filter(Boolean).length, seed);
  let k = 0;
  return qs.map((q, qi) => {
    const idx = q.options.map((_, i) => i);
    if (isFixedOrder(q)) return idx;
    if (!balanceable[qi]) return shuffled(idx, r);
    const key = q.answer as number;
    const target = positions[k++];
    const others = shuffled(idx.filter((i) => i !== key), r);
    others.splice(target, 0, key);
    return others;
  });
}

// ───────────────────────── classification and validation ─────────────────────────

const READING_ABILITIES = ['READ', 'INF', 'UND', 'LIST'];
/** A “reading challenge”: comprehension questions about a passage, extract or transcript. Exactly 2 assessed items. */
export function isReadingChallenge(ex: ExerciseDef): boolean {
  const t = ex.body.type;
  if (t === 'listening') return true;                 // listening is disabled → read as a transcript
  return (t === 'mcq' || t === 'gapfill' || t === 'matching') && READING_ABILITIES.includes(ex.ability);
}
export function assessedItems(ex: ExerciseDef): number {
  const b = ex.body;
  switch (b.type) {
    case 'mcq': return b.questions.length;
    case 'gapfill': return b.items.length;
    case 'matching': return b.pairs.length;
    case 'listening': return b.questions.length + (b.sequence ? 1 : 0);
    default: return -1;
  }
}
export function wordsIn(paragraphs: string[]): number {
  return paragraphs.join(' ').split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
}
export const PASSAGE_RANGE: Record<Cefr, [number, number]> = { 'A1-A2': [60, 120], 'B1-B2': [150, 250], C1: [250, 400] };

/** All MCQ-style questions inside a body (incl. mini-game follow-ups). */
export function mcqsOf(ex: ExerciseDef): McqQuestion[] {
  const b = ex.body;
  if (b.type === 'mcq') return b.questions;
  if (b.type === 'listening') return b.questions;
  if (b.type === 'mystery') return b.questions;
  if (b.type === 'cryptogram') return b.followUp ?? [];
  if (b.type === 'logic') return b.question ? [b.question] : [];
  return [];
}

/** Words a learner must produce or find at a level — used to check that vocabulary banks do not repeat across levels. */
export function targetWords(ex: ExerciseDef): string[] {
  const b = ex.body;
  const low = (s: string) => s.toLowerCase();
  switch (b.type) {
    case 'crossword': return b.entries.map((e) => low(e.answer));
    case 'wordsearch': return b.targets.map((t) => low(t.word));
    case 'scramble': return b.items.map((i) => low(i.answers[0]));
    case 'connections': return b.groups.flatMap((g) => g.words.map(low));
    case 'memory': return b.pairs.flatMap((p) => [low(p.a), low(p.b)]);
    case 'wordbuild': return b.items.map((i) => low(i.answers[0]));
    case 'oddone': return b.sets.flatMap((s) => s.options.map(low));
    case 'ladder': return [low(b.start), low(b.end)];
    case 'matching': return ex.ability === 'VOC' ? b.pairs.map((p) => low(p.left)) : [];
    case 'gapfill': return ex.ability === 'VOC' ? b.items.map((i) => low(i.answers[0])) : [];
    default: return [];
  }
}

export interface LevelReport {
  missing: { id: string; level: Cefr }[];
  missingDocs: { id: string; level: Cefr }[];
  problems: string[];
}
export function validateLevels(exercises: Record<string, ExerciseDef>, documents: Record<string, DocumentDef>): LevelReport {
  const missing: LevelReport['missing'] = [];
  const missingDocs: LevelReport['missingDocs'] = [];
  const problems: string[] = [];
  const usedDocs = new Map<string, Set<Cefr>>();
  for (const ex of Object.values(exercises)) {
    for (const level of LEVELS) {
      const r = resolveLevel(ex, level);
      if (r.missing) { missing.push({ id: ex.id, level }); continue; }
      const e = r.ex;
      if (level !== 'B1-B2' && e.body.type !== ex.body.type) problems.push(`${ex.id} ${level}: format changed (${ex.body.type} → ${e.body.type})`);
      if (isReadingChallenge(e) && assessedItems(e) !== 2) problems.push(`${ex.id} ${level}: reading challenge has ${assessedItems(e)} items (must be 2)`);
      for (const q of mcqsOf(e)) {
        const keys = Array.isArray(q.answer) ? q.answer : [q.answer];
        if (keys.some((k) => k < 0 || k >= q.options.length)) problems.push(`${ex.id} ${level}: answer out of range in “${q.prompt.slice(0, 40)}”`);
        if (new Set(q.options.map(canon)).size !== q.options.length) problems.push(`${ex.id} ${level}: duplicate options in “${q.prompt.slice(0, 40)}”`);
        if (!isFixedOrder(q) && q.options.length !== 4 && !Array.isArray(q.answer)) problems.push(`${ex.id} ${level}: MCQ should have 4 options (“${q.prompt.slice(0, 40)}”)`);
      }
      for (const d of e.documents ?? []) { if (!usedDocs.has(d)) usedDocs.set(d, new Set()); usedDocs.get(d)!.add(level); }
      // hidden objectives must stay identical (same flag) at every level
      const flagOf = (x: ExerciseDef) => { const b = x.body as { secret?: { flag: string }; bonus?: { flag: string }; signature?: { flag: string } }; return b.secret?.flag ?? b.bonus?.flag ?? b.signature?.flag; };
      if (flagOf(e) !== flagOf(ex)) problems.push(`${ex.id} ${level}: hidden-objective flag differs from B1–B2`);
    }
  }
  for (const [d, levels] of usedDocs) {
    const doc = documents[d];
    if (!doc) { problems.push(`missing document ${d}`); continue; }
    for (const level of levels) if (level !== 'B1-B2' && !doc.levels?.[level]) missingDocs.push({ id: d, level });
  }
  return { missing, missingDocs, problems };
}
