import type { ExerciseBody, ItemResult, LogicConstraint } from '../types';
import { accepts, normalize } from './evaluation';

/**
 * The fifteen mini-game formats: deterministic generators, content
 * validators (used by tests and the teacher import), and evaluators.
 * Every evaluator returns { items, score, total } like evaluation.evaluate.
 */

export type MgBody = Extract<ExerciseBody, { type: MgType }>;
export type MgType = 'crossword' | 'wordsearch' | 'scramble' | 'connections' | 'ladder' | 'cryptogram' | 'builder' | 'detective' | 'oddone' | 'memory' | 'wordbuild' | 'logic' | 'story' | 'mystery' | 'listening';
export const MG_TYPES: MgType[] = ['crossword', 'wordsearch', 'scramble', 'connections', 'ladder', 'cryptogram', 'builder', 'detective', 'oddone', 'memory', 'wordbuild', 'logic', 'story', 'mystery', 'listening'];
export const MG_NAMES: Record<MgType, string> = {
  crossword: 'Crossword', wordsearch: 'Word Search', scramble: 'Word Scramble', connections: 'Connections', ladder: 'Word Ladder',
  cryptogram: 'Cryptogram', builder: 'Sentence Builder', detective: 'Error Detective', oddone: 'Odd One Out', memory: 'Memory Match',
  wordbuild: 'Word Building Machine', logic: 'Logic Grid', story: 'Story Reconstruction', mystery: 'Mystery Investigation', listening: 'Listening Challenge',
};
export const isMinigame = (t: string): t is MgType => (MG_TYPES as string[]).includes(t);

export type Eval = { items: ItemResult[]; score: number; total: number; hiddenFound?: boolean };

// ── seeded RNG ───────────────────────────────────────────────
export function rng(seed: number) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const up = (w: string) => w.toUpperCase().replace(/[^A-Z]/g, '');

// ── 1. CROSSWORD ─────────────────────────────────────────────
export interface CwPlaced { answer: string; clue: string; row: number; col: number; dir: 'across' | 'down'; num: number }
export interface Crossword { rows: number; cols: number; placed: CwPlaced[]; unplaced: string[]; grid: (string | null)[][] }

/** Greedy deterministic layout: each word must cross an already-placed word, with no illegal adjacency. */
export function buildCrossword(entries: { answer: string; clue: string }[]): Crossword {
  const N = 41, mid = 20;
  const g: (string | null)[][] = Array.from({ length: N }, () => Array(N).fill(null));
  const words = entries.map((e) => ({ ...e, answer: up(e.answer) })).sort((a, b) => b.answer.length - a.answer.length);
  const placed: Omit<CwPlaced, 'num'>[] = [];
  const unplaced: string[] = [];
  const at = (r: number, c: number) => (r >= 0 && c >= 0 && r < N && c < N ? g[r][c] : null);
  const canPlace = (w: string, r: number, c: number, dir: 'across' | 'down') => {
    const dr = dir === 'down' ? 1 : 0, dc = dir === 'across' ? 1 : 0;
    if (r < 0 || c < 0 || r + dr * (w.length - 1) >= N || c + dc * (w.length - 1) >= N) return -1;
    if (at(r - dr, c - dc) || at(r + dr * w.length, c + dc * w.length)) return -1;
    let crosses = 0;
    for (let i = 0; i < w.length; i++) {
      const rr = r + dr * i, cc = c + dc * i;
      const cur = g[rr][cc];
      if (cur) { if (cur !== w[i]) return -1; crosses++; continue; }
      // perpendicular neighbours must be empty for new letters
      if (at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) return -1;
    }
    return crosses;
  };
  const write = (w: string, r: number, c: number, dir: 'across' | 'down') => {
    for (let i = 0; i < w.length; i++) g[r + (dir === 'down' ? i : 0)][c + (dir === 'across' ? i : 0)] = w[i];
  };
  words.forEach((e, idx) => {
    const w = e.answer;
    if (idx === 0) { write(w, mid, mid - Math.floor(w.length / 2), 'across'); placed.push({ ...e, row: mid, col: mid - Math.floor(w.length / 2), dir: 'across' }); return; }
    let best: { r: number; c: number; dir: 'across' | 'down'; score: number } | null = null;
    for (const p of placed) {
      for (let i = 0; i < p.answer.length; i++) {
        for (let j = 0; j < w.length; j++) {
          if (p.answer[i] !== w[j]) continue;
          const dir = p.dir === 'across' ? 'down' : 'across';
          const pr = p.row + (p.dir === 'down' ? i : 0), pc = p.col + (p.dir === 'across' ? i : 0);
          const r = dir === 'down' ? pr - j : pr, c = dir === 'across' ? pc - j : pc;
          const sc = canPlace(w, r, c, dir);
          if (sc > 0 && (!best || sc > best.score)) best = { r, c, dir, score: sc };
        }
      }
    }
    if (best) { write(w, best.r, best.c, best.dir); placed.push({ ...e, row: best.r, col: best.c, dir: best.dir }); }
    else unplaced.push(e.answer);
  });
  // crop
  let r0 = N, r1 = 0, c0 = N, c1 = 0;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (g[r][c]) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
  const grid = g.slice(r0, r1 + 1).map((row) => row.slice(c0, c1 + 1));
  // numbering in reading order
  const starts = placed.map((p) => ({ ...p, row: p.row - r0, col: p.col - c0 }));
  const keys = [...new Set(starts.map((p) => p.row * 1000 + p.col))].sort((a, b) => a - b);
  const out: CwPlaced[] = starts.map((p) => ({ ...p, num: keys.indexOf(p.row * 1000 + p.col) + 1 }));
  out.sort((a, b) => a.num - b.num || (a.dir === 'across' ? -1 : 1));
  return { rows: r1 - r0 + 1, cols: c1 - c0 + 1, placed: out, unplaced, grid };
}

export function evalCrossword(body: Extract<ExerciseBody, { type: 'crossword' }>, cells: Record<string, string>, secretGuess?: string): Eval {
  const cw = buildCrossword(body.entries);
  const items: ItemResult[] = cw.placed.map((p) => {
    let given = '';
    for (let i = 0; i < p.answer.length; i++) given += (cells[`${p.row + (p.dir === 'down' ? i : 0)},${p.col + (p.dir === 'across' ? i : 0)}`] ?? '').toUpperCase() || '·';
    const correct = given === p.answer;
    return { prompt: `${p.num} ${p.dir}: ${p.clue}`, given, correct, expected: p.answer, explanation: correct ? 'Correct.' : `The answer is ${p.answer}.` };
  });
  const hiddenFound = !!body.secret && !!secretGuess && normalize(secretGuess) === normalize(body.secret.word);
  return { items, score: items.filter((i) => i.correct).length, total: items.length, hiddenFound };
}

// ── 2. WORD SEARCH ───────────────────────────────────────────
export interface WsPlaced { word: string; r: number; c: number; dr: number; dc: number }
export function buildWordSearch(body: Extract<ExerciseBody, { type: 'wordsearch' }>): { grid: string[][]; placed: WsPlaced[]; failed: string[] } {
  const n = body.size;
  const R = rng(body.seed);
  const dirs: [number, number][] = [[0, 1], [1, 0]];
  if (body.diagonal !== false) dirs.push([1, 1], [-1, 1]);
  if (body.reversed) dirs.push([0, -1], [-1, 0], [-1, -1], [1, -1]);
  const grid: string[][] = Array.from({ length: n }, () => Array(n).fill(''));
  const placed: WsPlaced[] = [];
  const failed: string[] = [];
  const all = [...body.targets.map((t) => up(t.word)), ...(body.bonus ? [up(body.bonus.word)] : [])].sort((a, b) => b.length - a.length);
  for (const w of all) {
    let ok = false;
    for (let attempt = 0; attempt < 400 && !ok; attempt++) {
      const [dr, dc] = dirs[Math.floor(R() * dirs.length)];
      const r = Math.floor(R() * n), c = Math.floor(R() * n);
      const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
      if (er < 0 || ec < 0 || er >= n || ec >= n) continue;
      let fits = true;
      for (let i = 0; i < w.length; i++) { const ch = grid[r + dr * i][c + dc * i]; if (ch && ch !== w[i]) { fits = false; break; } }
      if (!fits) continue;
      for (let i = 0; i < w.length; i++) grid[r + dr * i][c + dc * i] = w[i];
      placed.push({ word: w, r, c, dr, dc });
      ok = true;
    }
    if (!ok) failed.push(w);
  }
  // fill with letters that avoid forming the target words accidentally (checked by validator)
  const filler = 'EEAAIOTNRSLHDCUMWFGYPBVK';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!grid[r][c]) grid[r][c] = filler[Math.floor(R() * filler.length)];
  return { grid, placed, failed };
}

/** Counts every occurrence of a word in all 8 directions (validator: each target must occur exactly once). */
export function countInGrid(grid: string[][], word: string): number {
  const w = up(word), n = grid.length;
  let count = 0;
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  for (let r = 0; r < n; r++) for (let c = 0; c < grid[r].length; c++) for (const [dr, dc] of dirs) {
    let i = 0;
    while (i < w.length) { const rr = r + dr * i, cc = c + dc * i; if (rr < 0 || cc < 0 || rr >= n || cc >= grid[rr].length || grid[rr][cc] !== w[i]) break; i++; }
    if (i === w.length) count++;
  }
  // palindromes are counted twice by the opposite direction
  return w.length > 1 && w === [...w].reverse().join('') ? count / 2 : count;
}

export function readLine(grid: string[][], a: [number, number], b: [number, number]): string | null {
  const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]);
  const len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) + 1;
  if (!(a[0] === b[0] || a[1] === b[1] || Math.abs(b[0] - a[0]) === Math.abs(b[1] - a[1]))) return null;
  let s = '';
  for (let i = 0; i < len; i++) s += grid[a[0] + dr * i]?.[a[1] + dc * i] ?? '';
  return s;
}

export function evalWordSearch(body: Extract<ExerciseBody, { type: 'wordsearch' }>, found: string[]): Eval {
  const f = found.map(up);
  const items = body.targets.map((t) => {
    const correct = f.includes(up(t.word));
    return { prompt: t.clue, given: correct ? up(t.word) : '—', correct, expected: up(t.word), explanation: correct ? 'Found.' : `Look for ${up(t.word)}.` };
  });
  return { items, score: items.filter((i) => i.correct).length, total: items.length, hiddenFound: !!body.bonus && f.includes(up(body.bonus.word)) };
}

// ── 3. SCRAMBLE ──────────────────────────────────────────────
export function scrambleWord(w: string, seed: number): string {
  const letters = up(w).split('');
  const R = rng(seed + w.length * 31);
  for (let t = 0; t < 10; t++) {
    for (let i = letters.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [letters[i], letters[j]] = [letters[j], letters[i]]; }
    if (letters.join('') !== up(w)) break;
  }
  return letters.join('');
}
export function evalScramble(body: Extract<ExerciseBody, { type: 'scramble' }>, values: string[]): Eval {
  const items = body.items.map((it, i) => {
    const given = values[i] ?? '';
    const correct = accepts(given, it.answers);
    return { prompt: it.context, given: given || '—', correct, expected: it.answers[0], explanation: it.explanation };
  });
  return { items, score: items.filter((i) => i.correct).length, total: items.length };
}

// ── 4. CONNECTIONS ───────────────────────────────────────────
export function evalConnections(body: Extract<ExerciseBody, { type: 'connections' }>, solved: number[], mistakes: number): Eval {
  const items = body.groups.map((g, i) => ({ prompt: g.name, given: solved.includes(i) ? g.words.join(', ') : '—', correct: solved.includes(i), expected: g.words.join(', '), explanation: g.explanation }));
  const raw = items.filter((i) => i.correct).length;
  // each mistake beyond the first costs half a point (never below zero)
  const score = Math.max(0, raw - Math.max(0, mistakes - 1) * 0.5);
  return { items, score, total: items.length };
}
/** Is the selected set of 4 exactly one group? Returns the group index or -1 (and how many words share the closest group). */
export function checkConnectionGuess(body: Extract<ExerciseBody, { type: 'connections' }>, words: string[]): { group: number; closest: number } {
  let closest = 0;
  for (let i = 0; i < body.groups.length; i++) {
    const n = words.filter((w) => body.groups[i].words.includes(w)).length;
    if (n === 4 && words.length === 4) return { group: i, closest: 4 };
    closest = Math.max(closest, n);
  }
  return { group: -1, closest };
}

// ── 5. WORD LADDER ───────────────────────────────────────────
export const oneLetterApart = (a: string, b: string) => a.length === b.length && [...a].filter((ch, i) => ch !== b[i]).length === 1;
export function ladderPath(start: string, end: string, dict: Set<string>): string[] | null {
  const s = start.toLowerCase(), e = end.toLowerCase();
  const prev = new Map<string, string>([[s, '']]);
  const q = [s];
  while (q.length) {
    const w = q.shift()!;
    if (w === e) { const path = [w]; let p = prev.get(w)!; while (p) { path.unshift(p); p = prev.get(p)!; } return path; }
    for (const d of dict) if (!prev.has(d) && oneLetterApart(w, d)) { prev.set(d, w); q.push(d); }
  }
  return null;
}
export function evalLadder(body: Extract<ExerciseBody, { type: 'ladder' }>, steps: string[], dict: Set<string>): Eval {
  const items: ItemResult[] = [];
  let prev = body.start.toLowerCase();
  let valid = 0;
  for (const raw of steps) {
    const w = raw.toLowerCase().trim();
    const isWord = dict.has(w);
    const ok = isWord && oneLetterApart(prev, w);
    items.push({ prompt: `${prev.toUpperCase()} →`, given: w.toUpperCase(), correct: ok, expected: 'a real word, one letter different', explanation: ok ? 'Valid step.' : !isWord ? `“${w}” is not in the ladder's word list.` : 'Change exactly one letter.' });
    if (!ok) break;
    valid++;
    prev = w;
  }
  const reached = prev === body.end.toLowerCase();
  const shortest = ladderPath(body.start, body.end, dict);
  items.push({ prompt: `Reach ${body.end.toUpperCase()} in at most ${body.maxSteps} steps`, given: reached ? `${valid} steps` : 'not reached', correct: reached && valid <= body.maxSteps, expected: shortest ? shortest.map((x) => x.toUpperCase()).join(' → ') : '—', explanation: reached ? 'Any valid route counts — there is more than one.' : 'One possible route is shown.' });
  const total = 2;
  const score = reached && valid <= body.maxSteps ? 2 : reached ? 1.5 : Math.min(1, valid / Math.max(1, (shortest?.length ?? 2) - 1));
  return { items, score, total };
}

// ── 6. CRYPTOGRAM ────────────────────────────────────────────
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function cipherMap(body: Extract<ExerciseBody, { type: 'cryptogram' }>): Record<string, string> {
  const m: Record<string, string> = {};
  if (body.cipher === 'caesar') { const k = body.shift ?? 3; for (let i = 0; i < 26; i++) m[A[i]] = A[(i + k) % 26]; }
  else { const key = up(body.key ?? 'ZYXWVUTSRQPONMLKJIHGFEDCBA'); for (let i = 0; i < 26; i++) m[A[i]] = key[i]; }
  return m;
}
export function encode(body: Extract<ExerciseBody, { type: 'cryptogram' }>): string {
  const m = cipherMap(body);
  return body.plaintext.toUpperCase().split('').map((ch) => m[ch] ?? ch).join('');
}
export const SYMBOLS = '☉☽♁♃♄♅♆✶✦✧❖◈◇◆○●□■△▲▽▼☐☒✕✚';
export function evalCryptogram(body: Extract<ExerciseBody, { type: 'cryptogram' }>, guesses: Record<string, string>, followPicks: (number | null)[], signatureGuess?: string): Eval {
  const m = cipherMap(body);
  const plainLetters = [...new Set(up(body.plaintext).split(''))];
  const solvedLetters = plainLetters.filter((p) => (guesses[m[p]] ?? '').toUpperCase() === p).length;
  const decodedOk = solvedLetters === plainLetters.length;
  const items: ItemResult[] = [{ prompt: 'Decode the message', given: `${solvedLetters}/${plainLetters.length} letters`, correct: decodedOk, expected: body.plaintext, explanation: decodedOk ? 'Message decoded.' : 'Some letters are still wrong.' }];
  (body.followUp ?? []).forEach((q, i) => {
    const correct = followPicks[i] === q.answer;
    items.push({ prompt: q.prompt, given: followPicks[i] == null ? '—' : q.options[followPicks[i]!], correct, expected: q.options[q.answer as number], explanation: q.explanation });
  });
  const decodeScore = 2 * (solvedLetters / Math.max(1, plainLetters.length));
  const score = decodeScore + items.slice(1).filter((x) => x.correct).length;
  const hiddenFound = !!body.signature && !!signatureGuess && normalize(signatureGuess) === normalize(body.signature.text);
  return { items, score: Math.round(score * 10) / 10, total: 2 + (body.followUp?.length ?? 0), hiddenFound };
}

// ── 7. SENTENCE BUILDER ──────────────────────────────────────
export function evalBuilder(body: Extract<ExerciseBody, { type: 'builder' }>, built: string[][]): Eval {
  const items = body.items.map((it, i) => {
    const s = (built[i] ?? []).join(' ');
    const correct = accepts(s, it.accepted);
    return { prompt: it.context, given: s || '—', correct, expected: it.accepted[0], explanation: it.explanation + (it.accepted.length > 1 ? ` (Also accepted: ${it.accepted.slice(1).join(' / ')})` : '') };
  });
  return { items, score: items.filter((i) => i.correct).length, total: items.length };
}

// ── 8. ERROR DETECTIVE ───────────────────────────────────────
/** picks[i]: null = "this sentence is correct"; otherwise the wrong word chosen and the player's correction. */
export function evalDetective(body: Extract<ExerciseBody, { type: 'detective' }>, picks: ({ wrong: string; fix: string } | null | undefined)[]): Eval {
  const items = body.sentences.map((s, i) => {
    const p = picks[i];
    let correct = false, half = false;
    if (!s.error) correct = p === null;
    else if (p) {
      const spotted = normalize(p.wrong) === normalize(s.error.wrong);
      correct = spotted && accepts(p.fix, s.error.corrections);
      half = spotted && !correct;
    }
    return { item: { prompt: s.text, given: p === undefined ? '—' : p === null ? 'marked correct' : `${p.wrong} → ${p.fix || '…'}`, correct, expected: s.error ? `${s.error.wrong} → ${s.error.corrections[0]}` : 'no error', explanation: s.explanation }, pts: correct ? 1 : half ? 0.5 : 0 };
  });
  return { items: items.map((x) => x.item), score: items.reduce((a, x) => a + x.pts, 0), total: items.length };
}

// ── 9. ODD ONE OUT ───────────────────────────────────────────
export function evalOddOne(body: Extract<ExerciseBody, { type: 'oddone' }>, picks: { odd: number | null; reason: number | null }[]): Eval {
  const items = body.sets.map((s, i) => {
    const p = picks[i] ?? { odd: null, reason: null };
    const full = s.accepted.some((a) => a.odd === p.odd && a.reason === p.reason);
    const half = !full && s.accepted.some((a) => a.odd === p.odd);
    const exp = s.accepted.map((a) => `${s.options[a.odd]} — ${s.reasons[a.reason]}`).join(' OR ');
    return { item: { prompt: s.options.join(' · '), given: p.odd == null ? '—' : `${s.options[p.odd]}${p.reason != null ? ` — ${s.reasons[p.reason]}` : ''}`, correct: full, expected: exp, explanation: (half ? 'Right word, but the reason does not explain it. ' : '') + s.explanation }, pts: full ? 1 : half ? 0.5 : 0 };
  });
  return { items: items.map((x) => x.item), score: items.reduce((a, x) => a + x.pts, 0), total: items.length };
}

// ── 10. MEMORY MATCH ─────────────────────────────────────────
export function evalMemory(body: Extract<ExerciseBody, { type: 'memory' }>, matched: number[], mismatches: number): Eval {
  const n = body.pairs.length;
  const items = body.pairs.map((p, i) => ({ prompt: p.a, given: matched.includes(i) ? p.b : '—', correct: matched.includes(i), expected: p.b, explanation: `${p.a} ↔ ${p.b} (${body.relation})` }));
  // generous allowance: one free mismatch per pair, then −0.25 each
  const score = Math.max(Math.ceil(matched.length / 2), matched.length - Math.max(0, mismatches - n) * 0.25);
  return { items, score, total: n };
}

// ── 11. WORD BUILDING MACHINE ────────────────────────────────
export function evalWordBuild(body: Extract<ExerciseBody, { type: 'wordbuild' }>, picks: { prefix: string; suffix: string }[]): Eval {
  const items = body.items.map((it, i) => {
    const p = picks[i] ?? { prefix: '', suffix: '' };
    const word = joinMorphemes(p.prefix, it.root, p.suffix);
    const correct = accepts(word, it.answers);
    return { prompt: it.sentence, given: word, correct, expected: it.answers[0], explanation: it.explanation };
  });
  return { items, score: items.filter((i) => i.correct).length, total: items.length };
}
/** Simple English spelling join: drop a final silent e before a vowel suffix, y→i before most suffixes. */
export function joinMorphemes(prefix: string, root: string, suffix: string): string {
  let r = root;
  const s = suffix.replace(/^-/, '');
  if (s) {
    if (/e$/.test(r) && /^[aeiouy]/.test(s) && !/(ee|ge|ce)$/.test(r)) r = r.slice(0, -1);
    else if (/[^aeiou]y$/.test(r) && !/^i/.test(s)) r = r.slice(0, -1) + 'i';
  }
  return `${prefix.replace(/-$/, '')}${r}${s}`;
}

// ── 12. LOGIC GRID ───────────────────────────────────────────
type LogicBody = Extract<ExerciseBody, { type: 'logic' }>;
function permutations<T>(a: T[]): T[][] { if (a.length <= 1) return [a]; return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])); }
/** Every assignment that satisfies all constraints (validator: must be exactly one, equal to `solution`). */
export function solveLogic(body: LogicBody): Record<string, string[]>[] {
  const rows = body.rowCategory.items;
  const perCol = body.columns.map((c) => permutations(c.items));
  const out: Record<string, string[]>[] = [];
  const rec = (ci: number, chosen: string[][]) => {
    if (ci === perCol.length) {
      const asg: Record<string, string[]> = {};
      rows.forEach((r, ri) => { asg[r] = chosen.map((col) => col[ri]); });
      if (body.constraints.every((k) => satisfies(asg, k))) out.push(asg);
      return;
    }
    for (const p of perCol[ci]) rec(ci + 1, [...chosen, p]);
  };
  rec(0, []);
  return out;
}
function rowOf(asg: Record<string, string[]>, item: string): string | undefined {
  if (asg[item]) return item;
  return Object.keys(asg).find((r) => asg[r].includes(item));
}
function satisfies(asg: Record<string, string[]>, k: LogicConstraint): boolean {
  const same = (a: string, b: string) => rowOf(asg, a) === rowOf(asg, b);
  if ('is' in k) return same(k.is[0], k.is[1]);
  if ('not' in k) return !same(k.not[0], k.not[1]);
  if ('oneOf' in k) return k.oneOf[1].filter((x) => same(k.oneOf[0], x)).length === 1;
  return !same(k.ifThen[0][0], k.ifThen[0][1]) || same(k.ifThen[1][0], k.ifThen[1][1]);
}
export function evalLogic(body: LogicBody, grid: Record<string, string[]>, qPick?: number | null): Eval {
  const items: ItemResult[] = body.rowCategory.items.map((r) => {
    const g = grid[r] ?? [];
    const correct = body.solution[r].every((v, i) => g[i] === v);
    return { prompt: r, given: g.map((x) => x || '?').join(' · '), correct, expected: body.solution[r].join(' · '), explanation: correct ? 'Correct.' : 'Re-read the clues about this row.' };
  });
  if (body.question) items.push({ prompt: body.question.prompt, given: qPick == null ? '—' : body.question.options[qPick], correct: qPick === body.question.answer, expected: body.question.options[body.question.answer as number], explanation: body.question.explanation });
  return { items, score: items.filter((i) => i.correct).length, total: items.length };
}

// ── 13. STORY RECONSTRUCTION ─────────────────────────────────
export function evalStory(body: Extract<ExerciseBody, { type: 'story' }>, order: number[]): Eval {
  const canonical = body.fragments.map((_, i) => i);
  const valid = [canonical, ...(body.alsoAccept ?? [])];
  const exact = valid.some((v) => v.every((x, i) => order[i] === x));
  // partial credit: longest run of correctly adjacent pairs against the closest valid order
  const best = Math.max(...valid.map((v) => order.slice(1).filter((x, i) => v.indexOf(x) === v.indexOf(order[i]) + 1).length));
  const items: ItemResult[] = order.map((idx, pos) => ({ prompt: `Part ${pos + 1}`, given: body.fragments[idx], correct: valid.some((v) => v[pos] === idx), expected: body.fragments[pos], explanation: body.cues[pos] ?? '' }));
  const total = body.fragments.length - 1;
  return { items, score: exact ? total : best, total };
}

// ── 14. MYSTERY INVESTIGATION ────────────────────────────────
export function evalMystery(body: Extract<ExerciseBody, { type: 'mystery' }>, kinds: Record<string, string>, pairs: [string, string][], picks: (number | null)[]): Eval {
  const items: ItemResult[] = [];
  const kindOk = body.statements.filter((s) => kinds[s.id] === s.kind).length;
  items.push({ prompt: 'Sort each statement: fact, claim or assumption', given: `${kindOk}/${body.statements.length}`, correct: kindOk === body.statements.length, expected: body.statements.map((s) => `${s.who}: ${s.kind}`).join('; '), explanation: 'A fact can be checked; a claim is what someone says; an assumption is what someone takes for granted.' });
  const key = (p: [string, string]) => [...p].sort().join('|');
  const want = new Set(body.contradictions.map(key));
  const got = pairs.map(key);
  const hits = got.filter((g) => want.has(g)).length;
  const wrong = got.length - hits;
  items.push({ prompt: 'Find the statements that cannot both be true', given: `${hits} found${wrong ? `, ${wrong} wrong` : ''}`, correct: hits === want.size && !wrong, expected: body.contradictions.map((c) => c.map((id) => body.statements.find((s) => s.id === id)?.who).join(' vs ')).join('; '), explanation: 'Contradictions are pairs of statements that cannot both be true.' });
  body.questions.forEach((q, i) => items.push({ prompt: q.prompt, given: picks[i] == null ? '—' : q.options[picks[i]!], correct: picks[i] === q.answer, expected: q.options[q.answer as number], explanation: q.explanation }));
  const score = (kindOk / body.statements.length) + Math.max(0, (hits - wrong * 0.5) / Math.max(1, want.size)) + items.slice(2).filter((x) => x.correct).length;
  return { items, score: Math.round(score * 10) / 10, total: 2 + body.questions.length };
}

// ── 15. LISTENING CHALLENGE ──────────────────────────────────
export function evalListening(body: Extract<ExerciseBody, { type: 'listening' }>, picks: (number | null)[], order?: number[]): Eval {
  const items: ItemResult[] = body.questions.map((q, i) => ({ prompt: `[${q.skill}] ${q.prompt}`, given: picks[i] == null ? '—' : q.options[picks[i]!], correct: picks[i] === q.answer, expected: q.options[q.answer as number], explanation: q.explanation }));
  if (body.sequence) {
    const ok = !!order && order.every((x, i) => x === i);
    items.push({ prompt: body.sequence.prompt, given: order ? order.map((i) => body.sequence!.events[i]).join(' → ') : '—', correct: ok, expected: body.sequence.events.join(' → '), explanation: 'Listen for sequence words: first, then, after that, finally.' });
  }
  return { items, score: items.filter((i) => i.correct).length, total: items.length };
}

// ── CONTENT VALIDATION ───────────────────────────────────────
/** Returns a list of problems; empty means the puzzle is valid and solvable. */
export function validateMinigame(body: ExerciseBody, dict?: Set<string>): string[] {
  const e: string[] = [];
  switch (body.type) {
    case 'crossword': {
      const cw = buildCrossword(body.entries);
      if (cw.unplaced.length) e.push(`Crossword words could not be connected: ${cw.unplaced.join(', ')}`);
      // every placed word must read back from the grid
      for (const p of cw.placed) { let s = ''; for (let i = 0; i < p.answer.length; i++) s += cw.grid[p.row + (p.dir === 'down' ? i : 0)][p.col + (p.dir === 'across' ? i : 0)]; if (s !== p.answer) e.push(`Crossword intersection broken at ${p.answer}`); }
      if (body.secret) { const letters = cw.placed.map((p) => p.answer).join(''); for (const ch of up(body.secret.word)) if (!letters.includes(ch)) e.push(`Secret word letter ${ch} not in grid`); }
      break;
    }
    case 'wordsearch': {
      const ws = buildWordSearch(body);
      if (ws.failed.length) e.push(`Word search could not place: ${ws.failed.join(', ')}`);
      for (const t of [...body.targets.map((x) => x.word), ...(body.bonus ? [body.bonus.word] : [])]) { const n = countInGrid(ws.grid, t); if (n !== 1) e.push(`“${t}” appears ${n} times`); }
      break;
    }
    case 'scramble': for (const it of body.items) if (scrambleWord(it.answers[0], 1) === up(it.answers[0])) e.push(`Scramble of ${it.answers[0]} equals the answer`); break;
    case 'connections': {
      const words = body.groups.flatMap((g) => g.words);
      if (body.groups.some((g) => g.words.length !== 4)) e.push('Every connections group needs 4 words');
      if (new Set(words).size !== words.length) e.push('Connections words must be unique');
      break;
    }
    case 'ladder': {
      if (!dict) { e.push('Ladder needs a dictionary'); break; }
      if (!dict.has(body.start.toLowerCase()) || !dict.has(body.end.toLowerCase())) e.push('Ladder start/end must be in the dictionary');
      const p = ladderPath(body.start, body.end, dict);
      if (!p) e.push('Ladder has no solution'); else if (p.length - 1 > body.maxSteps) e.push(`Ladder needs ${p.length - 1} steps but max is ${body.maxSteps}`);
      break;
    }
    case 'cryptogram': {
      const m = cipherMap(body);
      if (new Set(Object.values(m)).size !== 26) e.push('Cipher key is not a one-to-one mapping');
      break;
    }
    case 'builder': for (const it of body.items) {
      const t = [...it.tokens].map(normalize).sort().join(' ');
      for (const a of it.accepted) if (normalize(a).split(' ').sort().join(' ') !== t) e.push(`Builder answer “${a}” does not use exactly the given tokens`);
    } break;
    case 'detective': for (const s of body.sentences) if (s.error && !normalize(s.text).split(' ').some((w) => normalize(w) === normalize(s.error!.wrong))) e.push(`Detective: “${s.error.wrong}” not found in sentence`); break;
    case 'oddone': for (const s of body.sets) if (!s.accepted.length || s.accepted.some((a) => a.odd >= s.options.length || a.reason >= s.reasons.length)) e.push('Odd one out: bad accepted index'); break;
    case 'memory': if (new Set(body.pairs.flatMap((p) => [p.a, p.b])).size !== body.pairs.length * 2) e.push('Memory cards must be unique'); break;
    case 'wordbuild': for (const it of body.items) {
      const can = it.prefixes.concat('').flatMap((p) => it.suffixes.concat('').map((s) => joinMorphemes(p, it.root, s)));
      if (!it.answers.some((a) => can.includes(normalize(a)))) e.push(`Word building: ${it.answers[0]} cannot be built from the parts`);
    } break;
    case 'logic': {
      const sols = solveLogic(body);
      if (sols.length !== 1) e.push(`Logic grid has ${sols.length} solutions (needs exactly 1)`);
      else if (JSON.stringify(sols[0]) !== JSON.stringify(body.solution)) e.push('Logic grid solution does not match the unique answer');
      break;
    }
    case 'story': if (body.fragments.length < 3) e.push('Story needs at least 3 fragments'); break;
    case 'mystery': for (const [a, b] of body.contradictions) if (!body.statements.find((s) => s.id === a) || !body.statements.find((s) => s.id === b)) e.push('Mystery contradiction refers to an unknown statement'); break;
    case 'listening': if (!body.questions.length) e.push('Listening needs questions'); break;
  }
  return e;
}
