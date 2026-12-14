import type { RollMode } from '../types';

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/**
 * Probability of success for one d20 check, where B is the sum of all
 * non-dice modifiers and success is d20 + B >= DC.
 *   P = clamp((21 - DC + B) / 20, 0, 1)
 * For combat attack rolls a natural 20 always hits and a natural 1 always
 * misses, so the single-die probability is clamped to [0.05, 0.95].
 */
export function singleChance(dc: number, bonus: number, opts: { autoNaturals?: boolean } = {}): number {
  const p = clamp((21 - dc + bonus) / 20, 0, 1);
  return opts.autoNaturals ? clamp(p, 0.05, 0.95) : p;
}

export function withMode(p: number, mode: RollMode): number {
  if (mode === 'advantage') return 1 - (1 - p) ** 2;
  if (mode === 'disadvantage') return p ** 2;
  return p;
}

export function successChance(dc: number, bonus: number, mode: RollMode = 'normal', opts: { autoNaturals?: boolean } = {}): number {
  return withMode(singleChance(dc, bonus, opts), mode);
}

/** The lowest natural d20 roll that succeeds. 1 → any roll; 21 → impossible. */
export function requiredRoll(dc: number, bonus: number): number {
  return clamp(dc - bonus, 1, 21);
}

export function describeRequired(dc: number, bonus: number, autoNaturals = false): string {
  const r = requiredRoll(dc, bonus);
  if (autoNaturals) {
    if (r <= 2) return '2 or higher (a natural 1 always misses)';
    if (r >= 20) return 'a natural 20';
  }
  if (r <= 1) return 'any roll';
  if (r >= 21) return 'impossible without more bonuses';
  if (r === 20) return '20';
  return `${r} or higher`;
}

/** Advantage and disadvantage cancel; any number of sources gives at most one extra die. */
export function resolveMode(advCount: number, disCount: number): RollMode {
  const a = advCount > 0, d = disCount > 0;
  if (a && !d) return 'advantage';
  if (d && !a) return 'disadvantage';
  return 'normal';
}

export const pct = (p: number) => `${Math.round(p * 100)}%`;

/** Expected value of an NdS+B expression. */
export function expectedDice(count: number, sides: number, bonus = 0): number {
  return count * (sides + 1) / 2 + bonus;
}

/**
 * Exact chance of each graded outcome tier (homebrew, see docs/RULES.md and tierOf in checks.ts):
 *   critical     = success AND (natural 20 OR total ≥ DC + 5)
 *   success      = other successes (DC … DC + 4)
 *   complication = failure AND (natural 1 OR total ≤ DC − 8)   — checked before partial
 *   partial      = other failures with total ≥ DC − 3
 *   failure      = the rest (DC − 7 … DC − 4)
 * Success itself is unchanged: total ≥ DC; naturals never override it on ordinary checks.
 * Advantage / disadvantage use the exact distribution of the kept die.
 */
export type TierKey = 'critical' | 'success' | 'partial' | 'failure' | 'complication';
export function tierChances(dc: number, bonus: number, mode: RollMode = 'normal'): Record<TierKey, number> {
  const out: Record<TierKey, number> = { critical: 0, success: 0, partial: 0, failure: 0, complication: 0 };
  for (let n = 1; n <= 20; n++) {
    // P(kept die = n)
    const pn = mode === 'normal' ? 1 / 20
      : mode === 'advantage' ? ((n / 20) ** 2 - ((n - 1) / 20) ** 2)
      : (((21 - n) / 20) ** 2 - ((20 - n) / 20) ** 2);
    const total = n + bonus;
    const ok = total >= dc;
    const t: TierKey = ok ? (n === 20 || total >= dc + 5 ? 'critical' : 'success')
      : (n === 1 || total <= dc - 8 ? 'complication' : total >= dc - 3 ? 'partial' : 'failure');
    out[t] += pn;
  }
  return out;
}
