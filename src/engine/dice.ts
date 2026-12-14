import type { DieType, RollMode } from '../types';

/**
 * Unbiased integer in [1, sides]. Uses crypto.getRandomValues with
 * rejection sampling so that no face is favoured by modulo bias.
 * A deterministic source can be injected for tests and for the
 * "consistently unlucky" QA mode.
 */
type Source = (sides: number) => number;

function cryptoSource(sides: number): number {
  const c: Crypto | undefined = (globalThis as { crypto?: Crypto }).crypto;
  if (!c?.getRandomValues) return 1 + Math.floor(Math.random() * sides);
  const range = 0x100000000; // 2^32
  const limit = range - (range % sides);
  const buf = new Uint32Array(1);
  for (;;) {
    c.getRandomValues(buf);
    if (buf[0] < limit) return 1 + (buf[0] % sides);
  }
}

let source: Source = cryptoSource;

export function setRandomSource(s: Source | null) { source = s ?? cryptoSource; }

/** Fixed-sequence source: returns values in order, cycling. Values are clamped to the die. */
export function sequenceSource(values: number[]): Source {
  let i = 0;
  return (sides) => {
    const v = values[i % values.length];
    i++;
    return Math.max(1, Math.min(sides, v));
  };
}

export function rollDie(sides: number): number {
  if (!Number.isInteger(sides) || sides < 2) throw new Error(`Invalid die: d${sides}`);
  return source(sides);
}

export function rollDice(count: number, sides: DieType | number): number[] {
  return Array.from({ length: Math.max(0, count) }, () => rollDie(sides));
}

export interface D20Roll { dice: number[]; keptIndex: number; natural: number; mode: RollMode }

/** Roll a d20 check. Advantage/disadvantage roll two dice and keep the higher/lower. */
export function rollD20(mode: RollMode = 'normal'): D20Roll {
  if (mode === 'normal') {
    const d = rollDie(20);
    return { dice: [d], keptIndex: 0, natural: d, mode };
  }
  const a = rollDie(20), b = rollDie(20);
  const keepFirst = mode === 'advantage' ? a >= b : a <= b;
  const keptIndex = keepFirst ? 0 : 1;
  return { dice: [a, b], keptIndex, natural: keptIndex === 0 ? a : b, mode };
}

/**
 * Inspiration reroll: only the selected (kept) die is rerolled and the new
 * value replaces it. The other die of an adv/dis pair is left untouched.
 */
export function rerollKept(roll: D20Roll): D20Roll {
  const dice = [...roll.dice];
  dice[roll.keptIndex] = rollDie(20);
  return { ...roll, dice, natural: dice[roll.keptIndex] };
}

export interface DiceExpr { count: number; sides: number; bonus: number; sign: 1 | -1 }

/** Parses "2d6+3", "-1d4", "1d8", "d20", "5". */
export function parseDice(expr: string): DiceExpr {
  const s = expr.replace(/\s+/g, '');
  const m = /^(-)?(\d*)d(\d+)([+-]\d+)?$/i.exec(s);
  if (m) {
    return { sign: m[1] ? -1 : 1, count: m[2] ? parseInt(m[2], 10) : 1, sides: parseInt(m[3], 10), bonus: m[4] ? parseInt(m[4], 10) : 0 };
  }
  const n = /^(-?\d+)$/.exec(s);
  if (n) return { sign: 1, count: 0, sides: 0, bonus: parseInt(n[1], 10) };
  throw new Error(`Cannot parse dice expression "${expr}"`);
}

export function rollExpr(expr: string, extraBonus = 0): { dice: number[]; sides: number; total: number } {
  const e = parseDice(expr);
  const dice = e.count > 0 ? rollDice(e.count, e.sides) : [];
  const total = e.sign * (dice.reduce((a, b) => a + b, 0) + e.bonus) + extraBonus;
  return { dice, sides: e.sides, total };
}

export function diceRange(expr: string): [number, number] {
  const e = parseDice(expr);
  const lo = e.count + e.bonus, hi = e.count * e.sides + e.bonus;
  return e.sign === 1 ? [lo, hi] : [-hi, -lo];
}

export const DIE_TYPES: DieType[] = [4, 6, 8, 10, 12, 20, 100];
