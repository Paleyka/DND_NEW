import type { Cefr } from '../types';

/**
 * CEFR-adaptive NARRATIVE layer.
 *
 * Every player-facing narrative string (scene text, choices, outcomes, quests, clues, NPC profiles,
 * locations, items, spells, enemies, endings, epilogues, glossary…) is a SLOT with a stable path ID,
 * e.g. `nodes/bh_arrival/text/0` or `nodes/bh_inn/choices/ask_r7/label`. The authored content is the
 * B1–B2 version. Overlays supply `[A1–A2, C1]` text for the same IDs. `applyNarrativeLevel()` swaps
 * the text in place, so every screen shows the new level on its next render — game state (flags,
 * clues, quests, trust, inventory) only ever stores IDs and is never touched.
 *
 * Text that was COPIED earlier (story log, journal entries, the outcome on screen) is translated at
 * render time with `localize()`, which recognises any of the three versions of a slot.
 */

export type NarrativeEntry = readonly [a1: string, c1: string];
export type NarrativeOverlay = Record<string, NarrativeEntry>;

/** Fields whose string values are player-facing narrative. Names of people and places stay as authored. */
export const NARRATIVE_FIELDS = new Set([
  'text', 'description', 'effectText', 'label', 'intent', 'title', 'journal', 'biography', 'goals', 'personality',
  'summary', 'fears', 'playstyle', 'telegraph', 'weakness', 'lockedHint', 'message', 'question', 'hint', 'role',
  'secret', 'challenge', 'foreshadowing', 'alias', 'lockedText', 'flavour', 'tagline',
]);
/** Containers whose every string value is narrative (keyed by term, not by field). */
const ALL_STRINGS = new Set(['glossary', 'glossaryExamples']);
/** Never walked: exercises and documents have their own level system (engine/levels.ts). */
const SKIP = new Set(['exercises', 'documents', 'when', 'requires', 'id', 'next', 'image', 'portrait']);

interface Slot { key: string; holder: Record<string | number, unknown>; field: string | number; base: string }

let slots: Slot[] = [];
let overlay: NarrativeOverlay = {};
const canonByBase = new Map<string, string>();      // B1 text → first slot key with that text
const canonByAny = new Map<string, string>();       // any level's text → canonical key
let current: Cefr = 'B1-B2';

/** Collect every narrative slot under the given roots (call once, before any level is applied). */
export function registerNarrative(roots: Record<string, unknown>, ov: NarrativeOverlay) {
  slots = []; overlay = ov; canonByBase.clear(); canonByAny.clear(); current = 'B1-B2'; baseCache = null; fragments = null; localCache.clear();
  const walk = (node: unknown, path: string, all: boolean) => {
    if (Array.isArray(node)) {
      node.forEach((el, i) => {
        if (typeof el === 'string') return;
        const seg = el && typeof el === 'object' && typeof (el as { id?: unknown }).id === 'string' ? (el as { id: string }).id : String(i);
        walk(el, `${path}/${seg}`, all);
      });
      return;
    }
    if (!node || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (SKIP.has(k)) continue;
      const take = all || NARRATIVE_FIELDS.has(k);
      const p = path ? `${path}/${k}` : k;
      if (typeof v === 'string') { if (take && v.trim()) add(p, node as Record<string, unknown>, k, v); continue; }
      if (Array.isArray(v) && take && v.every((x) => typeof x === 'string')) {
        v.forEach((s, i) => { if ((s as string).trim()) add(`${p}/${i}`, v as unknown as Record<number, unknown>, i, s as string); });
        continue;
      }
      walk(v, p, all || ALL_STRINGS.has(k));
    }
  };
  const add = (key: string, holder: Record<string | number, unknown>, field: string | number, base: string) => {
    slots.push({ key, holder, field, base });
    if (!canonByBase.has(base)) canonByBase.set(base, key);
  };
  walk(roots, '', false);
  for (const s of slots) {
    const c = canonOf(s);
    canonByAny.set(s.base, c);
    const e = overlay[c];
    if (e) { canonByAny.set(e[0], c); canonByAny.set(e[1], c); }
  }
}

function canonOf(s: Slot) { return overlay[s.key] ? s.key : (canonByBase.get(s.base) ?? s.key); }

function textFor(key: string, base: string, level: Cefr): string {
  if (level === 'B1-B2') return base;
  const e = overlay[key];
  if (!e) return base;                     // reported by validateNarrative(); never blank
  return level === 'A1-A2' ? e[0] : e[1];
}

/** Swap every slot to the given level. Idempotent and cheap; safe to call during render. */
export function applyNarrativeLevel(level: Cefr) {
  if (level === current) return;
  current = level;
  for (const s of slots) s.holder[s.field] = textFor(canonOf(s), s.base, level);
}

export function narrativeLevel() { return current; }

const baseByKey = () => { if (!baseCache) { baseCache = new Map(); for (const s of slots) if (!baseCache.has(s.key)) baseCache.set(s.key, s.base); } return baseCache; };
let baseCache: Map<string, string> | null = null;
let fragments: [string, string][] | null = null;
const localCache = new Map<string, string>();

/**
 * Re-expresses text that was copied out of the content (log lines, outcome messages, decisions)
 * at the current level. Whole slot texts are matched first; composed messages ("Success. " + outcome)
 * have every embedded slot text replaced.
 */
export function localize(text: string): string {
  if (!text) return text;
  const ck = current + '\u0000' + text;
  const hit = localCache.get(ck);
  if (hit !== undefined) return hit;
  let out = text;
  const key = canonByAny.get(text);
  if (key) out = textFor(key, baseByKey().get(key) ?? text, current);
  else {
    if (!fragments) fragments = [...canonByAny.entries()].filter(([t]) => t.length >= 24).sort((a, b) => b[0].length - a[0].length);
    for (const [t, k] of fragments) if (out.includes(t)) out = out.split(t).join(textFor(k, baseByKey().get(k) ?? t, current));
  }
  if (localCache.size > 4000) localCache.clear();
  localCache.set(ck, out);
  return out;
}

const strip = (s: string) => s.replace(/\[\[([^\]]+)\]\]/g, '$1');
const numbers = (s: string) => (strip(s).match(/\d+/g) ?? []).sort().join(',');

/** Automated content validation: which slots lack a level version, and which overlay keys are stale. */
export function validateNarrative(names: string[] = []) {
  const unique = new Map<string, Slot>();
  for (const s of slots) { const c = canonOf(s); if (!unique.has(c)) unique.set(c, s); }
  const missing: { key: string; base: string }[] = [];
  const problems: string[] = [];
  for (const [key, s] of unique) {
    const e = overlay[key];
    if (!e) { missing.push({ key, base: s.base }); continue; }
    e.forEach((t, i) => {
      const lv = i === 0 ? 'A1-A2' : 'C1';
      if (!t || !t.trim()) problems.push(`${key}@${lv}: empty`);
      // information equivalence: the same numbers (times, dates, counts) and the same named people
      if (numbers(t) !== numbers(s.base)) problems.push(`${key}@${lv}: numbers differ (“${numbers(s.base)}” vs “${numbers(t)}”)`);
      for (const n of names) if (s.base.includes(n) && !strip(t).includes(n)) problems.push(`${key}@${lv}: “${n}” missing`);
    });
  }
  const known = new Set(slots.map((s) => s.key));
  const stale = Object.keys(overlay).filter((k) => !known.has(k));
  return { total: unique.size, missing, stale, problems };
}

export function narrativeSlots() { return slots.map((s) => ({ key: s.key, base: s.base, canon: canonOf(s), text: String(s.holder[s.field]) })); }
