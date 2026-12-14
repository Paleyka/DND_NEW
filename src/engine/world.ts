import type { EncounterTable, GameState } from '../types';
import { evalCond, phaseOf, type Defs } from './checks';

/** World time is measured in in-game hours and only moves when the story says so — never with the real clock. */
export function dayOf(clock: number) { return Math.floor(clock / 24) + 1; }
export function formatClock(clock: number): string {
  const h = ((clock % 24) + 24) % 24;
  return `Day ${dayOf(clock)}, ${String(Math.floor(h)).padStart(2, '0')}:00`;
}
export const PHASE_LABEL = { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' } as const;
export function phaseLabel(clock: number) { return PHASE_LABEL[phaseOf(clock)]; }

export function hoursUntil(clock: number, hour: number) { return Math.max(0, hour - clock); }

/** Travel time after gear such as the Compass of Understanding (minimum 1 hour). */
export function travelHours(s: GameState, base: number, defs: Defs): number {
  let save = 0;
  for (const id of Object.values(s.slots ?? {})) if (id) save += defs.items[id]?.passives?.travelHours ?? 0;
  return Math.max(1, base - save);
}

/** Does the player see hidden route notes (maps, seeker gear, knowledge)? */
export function hasRouteInsight(s: GameState, defs: Defs): boolean {
  for (const [id, q] of Object.entries(s.inventory)) {
    const it = defs.items[id];
    if (q > 0 && it?.passives?.routeInsight && (!it.slot || Object.values(s.slots ?? {}).includes(id))) return true;
  }
  return false;
}

/**
 * Picks a contextual random encounter, or none.
 *  - `rate` is the teacher multiplier (0 = off, 1 = normal, 2 = frequent).
 *  - entries respect conditions, `once`, and cooldowns in world hours.
 * Pure: pass the rng for tests.
 */
export function rollEncounter(s: GameState, table: EncounterTable, rate: number, rng: () => number = Math.random): string | undefined {
  if (rate <= 0) return undefined;
  if (rng() >= Math.min(0.95, table.chance * rate)) return undefined;
  const seen = s.encounterSeen ?? {};
  const options = table.entries.filter((e) => {
    if (!evalCond(e.when, s)) return false;
    const last = seen[e.id];
    if (last === undefined) return true;
    if (e.once) return false;
    return s.clock - last >= (e.cooldownHours ?? 12);
  });
  const total = options.reduce((a, e) => a + e.weight, 0);
  if (!total) return undefined;
  let x = rng() * total;
  for (const e of options) { x -= e.weight; if (x < 0) return e.id; }
  return options[options.length - 1].id;
}
