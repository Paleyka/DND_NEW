import type { NarrativeEntry, NarrativeOverlay } from '../../../../engine/narrative';

/** Prefix every key of a block with a slot path, e.g. at('adventure/npcs/elara', { role: [a1, c1] }). */
export function at(prefix: string, entries: Record<string, NarrativeEntry>): NarrativeOverlay {
  return Object.fromEntries(Object.entries(entries).map(([k, v]) => [`${prefix}/${k}`, v]));
}
