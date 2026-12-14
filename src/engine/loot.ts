import type { GameState, ItemDef, LootSource, Rarity } from '../types';
import type { Defs } from './checks';
import { RARITY_ORDER } from './inventory';

/** Drop chances in percent (spec v2 §6). Each row sums to 100. */
export const LOOT_TABLES: Record<LootSource, Record<Rarity, number>> = {
  ordinary: { common: 50, uncommon: 30, rare: 14, epic: 5, legendary: 1 },
  hidden:   { common: 30, uncommon: 40, rare: 22, epic: 7, legendary: 1 },
  elite:    { common: 25, uncommon: 35, rare: 28, epic: 10, legendary: 2 },
  perfect:  { common: 20, uncommon: 40, rare: 30, epic: 9, legendary: 1 },
  secret:   { common: 10, uncommon: 35, rare: 40, epic: 12, legendary: 3 },
  boss:     { common: 0, uncommon: 40, rare: 40, epic: 17, legendary: 3 },
  final:    { common: 0, uncommon: 0, rare: 60, epic: 35, legendary: 5 },
};

export const LOOT_LABEL: Record<LootSource, string> = {
  ordinary: 'Chest', hidden: 'Hidden chest', elite: 'Elite foe', perfect: 'Perfect challenge',
  secret: 'Secret puzzle', boss: 'Chapter boss', final: 'Final reward',
};

export type Rng = () => number;

export function rollRarity(source: LootSource, rng: Rng = Math.random): Rarity {
  const t = LOOT_TABLES[source];
  let x = rng() * 100;
  for (const r of RARITY_ORDER) { x -= t[r]; if (x < 0) return r; }
  // floating-point edge: highest rarity with a non-zero weight
  return [...RARITY_ORDER].reverse().find((r) => t[r] > 0)!;
}

/** Candidate items: no quest items; no second copy of gear or relics you already own. */
export function lootPool(s: GameState, rarity: Rarity, defs: Defs, tags: string[] = []): ItemDef[] {
  const owned = (id: string) => (s.inventory[id] ?? 0) > 0 || (s.stash?.[id] ?? 0) > 0 || s.lootLog?.some((l) => l.item === id);
  const all = Object.values(defs.items).filter((it) => !it.noLoot && it.category !== 'quest' && it.rarity === rarity && !(it.slot && owned(it.id)) && !(it.category === 'legendary' && owned(it.id)));
  if (!tags.length) return all;
  const tagged = all.filter((it) => it.tags?.some((t) => tags.includes(t)));
  // contextual bias: two thirds of draws come from tagged items when any exist
  return tagged.length ? tagged : all;
}

export interface LootDrop { item?: string; rarity: Rarity; gold?: number }

export function rollLoot(s: GameState, source: LootSource, defs: Defs, opts: { tags?: string[]; rng?: Rng } = {}): LootDrop {
  const rng = opts.rng ?? Math.random;
  let rarity = rollRarity(source, rng);
  const useTags = opts.tags?.length && rng() < 0.67 ? opts.tags : [];
  // walk down if nothing of that rarity is left (everything owned), never up
  for (let i = RARITY_ORDER.indexOf(rarity); i >= 0; i--) {
    const r = RARITY_ORDER[i];
    const pool = lootPool(s, r, defs, useTags);
    if (pool.length) return { item: pool[Math.floor(rng() * pool.length)].id, rarity: r };
  }
  return { rarity, gold: 10 + RARITY_ORDER.indexOf(rarity) * 15 };
}
