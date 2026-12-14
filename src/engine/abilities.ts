import type { AbilityKey } from '../types';

export const ABILITY_INFO: Record<AbilityKey, { name: string; short: string; blurb: string }> = {
  READ: { name: 'Reading', short: 'READ', blurb: 'Read and analyse written English: manuscripts, letters, records, inscriptions.' },
  LIST: { name: 'Listening', short: 'LIST', blurb: 'Understand spoken English: overheard talk, warnings, witness statements.' },
  INF: { name: 'Inferencing', short: 'INF', blurb: 'Find what is not said directly: lies, motives, contradictions, implications.' },
  VOC: { name: 'Vocabulary', short: 'VOC', blurb: 'Understand and use words: meaning in context, synonyms, riddles, spell-words.' },
  GRM: { name: 'Grammar', short: 'GRM', blurb: 'Build accurate sentences: repair inscriptions, complete oaths, correct texts.' },
  UND: { name: 'Understanding', short: 'UND', blurb: 'Grasp what is said explicitly: main ideas, sequences, details, instructions.' },
  WRT: { name: 'Writing', short: 'WRT', blurb: 'Express ideas in writing: letters, agreements, arguments, reports.' },
  SPK: { name: 'Speaking', short: 'SPK', blurb: 'Communicate aloud: persuade, negotiate, explain, defend a view.' },
};

/** Classic modifier: floor((score − 10) / 2). */
export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export const fmtMod = (n: number) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);

/** Proficiency bonus by level: +2 at 1–4, +3 at 5–8 … */
export function proficiencyForLevel(level: number): number {
  return 2 + Math.floor((Math.max(1, level) - 1) / 4);
}

export const XP_TABLE = [0, 100, 250, 450, 700, 1000, 1400];

export function levelForXp(xp: number, table = XP_TABLE): number {
  let lvl = 1;
  for (let i = 0; i < table.length; i++) if (xp >= table[i]) lvl = i + 1;
  return lvl;
}

export function nextLevelXp(xp: number, table = XP_TABLE): number | null {
  const lvl = levelForXp(xp, table);
  return lvl < table.length ? table[lvl] : null;
}

/** Language performance bonus from task accuracy using the (configurable) table. */
export function performanceBonus(accuracy: number, table: [number, number, number, number] = [0, 2, 4, 5]): number {
  if (accuracy >= 1) return table[3];
  if (accuracy >= 0.75) return table[2];
  if (accuracy >= 0.5) return table[1];
  return table[0];
}

export const DC_LABELS: [number, string][] = [
  [5, 'Trivial'], [10, 'Easy'], [12, 'Moderate'], [15, 'Challenging'],
  [18, 'Difficult'], [20, 'Very difficult'], [25, 'Exceptional'], [30, 'Legendary'],
];

export function dcLabel(dc: number): string {
  let label = 'Trivial';
  for (const [v, l] of DC_LABELS) if (dc >= v) label = l;
  return label;
}
