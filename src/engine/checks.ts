import type { AbilityKey, CheckBreakdown, CheckResult, CheckSpec, Cond, GameState, ItemDef, Modifier, RollMode } from '../types';
import { abilityModifier, levelForXp, proficiencyForLevel } from './abilities';
import { resolveMode } from './probability';
import type { D20Roll } from './dice';

export interface ConditionDef {
  id: string;
  name: string;
  description: string;
  disadvantage?: AbilityKey[] | 'all';
  advantage?: AbilityKey[] | 'all';
  penalty?: { ability: AbilityKey | 'all'; value: number };
  consumedOnCheck?: boolean;     // removed after the next affected check
  clearsOnLongRest?: boolean;
  beneficial?: boolean;
  bonus?: { abilities: AbilityKey[] | 'all'; value: number; savesOnly?: boolean };
}

export interface Defs {
  items: Record<string, ItemDef>;
  conditions: Record<string, ConditionDef>;
}

/** Time of day for an absolute world hour. */
export function phaseOf(clock: number): 'dawn' | 'day' | 'dusk' | 'night' {
  const h = ((clock % 24) + 24) % 24;
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 18) return 'day';
  if (h >= 18 && h < 21) return 'dusk';
  return 'night';
}

/** Ids of equipped items (slot model; falls back to the v1 list). */
export function equippedIds(state: GameState): string[] {
  const fromSlots = Object.values(state.slots ?? {}).filter((x): x is string => !!x);
  return fromSlots.length ? fromSlots : state.equipped;
}

/** Conditions the equipped gear makes the wearer immune to. */
export function immunities(state: GameState, defs: Defs): string[] {
  const out: string[] = [];
  for (const id of equippedIds(state)) out.push(...(defs.items[id]?.passives?.immune ?? []));
  return out;
}

export function characterLevel(state: GameState): number {
  return levelForXp(state.xp);
}

export function proficiencyBonus(state: GameState): number {
  return state.character.proficiencyBonus ?? proficiencyForLevel(characterLevel(state));
}

export function isProficient(state: GameState, ability: AbilityKey): boolean {
  return state.character.proficiencies.includes(ability);
}

export function evalCond(cond: Cond | undefined, state: GameState): boolean {
  if (!cond) return true;
  if (cond.flag && !state.flags.includes(cond.flag)) return false;
  if (cond.notFlag && state.flags.includes(cond.notFlag)) return false;
  if (cond.item && !(state.inventory[cond.item] > 0)) return false;
  if (cond.notItem && state.inventory[cond.notItem] > 0) return false;
  if (cond.condition && !state.conditions.includes(cond.condition)) return false;
  if (cond.trustAtLeast && (state.trust[cond.trustAtLeast.npc] ?? 0) < cond.trustAtLeast.value) return false;
  if (cond.abilityAtLeast && state.character.abilities[cond.abilityAtLeast.key] < cond.abilityAtLeast.value) return false;
  if (cond.proficient && !isProficient(state, cond.proficient)) return false;
  if (cond.tag && !(state.character.dialogueTags ?? []).includes(cond.tag)) return false;
  if (cond.spell && !state.character.spells.includes(cond.spell)) return false;
  if (cond.mpAtLeast !== undefined && state.mp < cond.mpAtLeast) return false;
  const mem = state.memory ?? [];
  if (cond.remembers && !mem.includes(cond.remembers)) return false;
  if (cond.notRemembers && mem.includes(cond.notRemembers)) return false;
  const rep = state.reputation ?? {};
  if (cond.reputationAtLeast && (rep[cond.reputationAtLeast.faction] ?? 0) < cond.reputationAtLeast.value) return false;
  if (cond.reputationBelow && (rep[cond.reputationBelow.faction] ?? 0) >= cond.reputationBelow.value) return false;
  const clock = state.clock ?? 0;
  if (cond.timeBefore !== undefined && clock >= cond.timeBefore) return false;
  if (cond.timeAtLeast !== undefined && clock < cond.timeAtLeast) return false;
  if (cond.phase && !cond.phase.includes(phaseOf(clock))) return false;
  if (cond.goldAtLeast !== undefined && state.gold < cond.goldAtLeast) return false;
  if (cond.clue && !state.clues.includes(cond.clue)) return false;
  if (cond.notClue && state.clues.includes(cond.notClue)) return false;
  const vars = state.vars ?? {};
  if (cond.varAtLeast && (vars[cond.varAtLeast.id] ?? 0) < cond.varAtLeast.value) return false;
  if (cond.varBelow && (vars[cond.varBelow.id] ?? 0) >= cond.varBelow.value) return false;
  const pr = state.promises ?? [];
  if (cond.promise && !pr.some((p) => p.id === cond.promise && p.status !== 'broken')) return false;
  if (cond.promiseBroken && !pr.some((p) => p.id === cond.promiseBroken && p.status === 'broken')) return false;
  if (cond.visited && !state.visitedNodes.includes(cond.visited)) return false;
  if (cond.notVisited && state.visitedNodes.includes(cond.notVisited)) return false;
  if (cond.atLeast && cond.atLeast.of.filter((c) => evalCond(c, state)).length < cond.atLeast.n) return false;
  if (cond.allOf && !cond.allOf.every((c) => evalCond(c, state))) return false;
  if (cond.anyOf && !cond.anyOf.some((c) => evalCond(c, state))) return false;
  return true;
}

export interface BreakdownInput {
  state: GameState;
  spec: CheckSpec;
  performance: number;
  defs: Defs;
  dcOffset?: number;
  usedItems?: string[];           // consumables / per-chapter items chosen by the player
  extraModifiers?: Modifier[];
  extraAdvantage?: string[];
  extraDisadvantage?: string[];
  kind?: 'ability' | 'save' | 'attack';
  dcOverride?: number;
}

const affects = (list: AbilityKey[] | 'all' | undefined, a: AbilityKey) => list === 'all' || (Array.isArray(list) && list.includes(a));

/** Builds every number that feeds a check, so the UI shows exactly what the engine uses. */
export function buildBreakdown(input: BreakdownInput): CheckBreakdown {
  const { state, spec, defs } = input;
  const a = spec.ability;
  const abilityMod = abilityModifier(state.character.abilities[a]);
  const proficiency = isProficient(state, a) ? proficiencyBonus(state) : 0;

  const items: Modifier[] = [];
  for (const id of equippedIds(state)) {
    const it = defs.items[id];
    if (!it || !(state.inventory[id] > 0)) continue;
    if (it.use.kind === 'passiveBonus' && it.use.ability === a) items.push({ label: it.name, value: it.use.value });
    if (it.passives?.ability === a && it.passives.value) items.push({ label: it.name, value: it.passives.value });
  }
  const adv: string[] = [], dis: string[] = [];
  for (const id of input.usedItems ?? []) {
    const it = defs.items[id];
    if (!it) continue;
    if (it.use.kind === 'checkBonus' && it.use.ability === a) items.push({ label: it.name, value: it.use.value });
    if (it.use.kind === 'checkAdvantage' && it.use.ability === a) adv.push(it.name);
    if (it.perChapter?.kind === 'advantage' && (it.perChapter.ability === 'any' || it.perChapter.ability === a)) adv.push(it.name);
  }

  const situational: Modifier[] = [];
  for (const m of spec.situational ?? []) if (evalCond(m.when, state)) situational.push({ label: m.label, value: m.value });
  for (const m of input.extraModifiers ?? []) situational.push(m);
  if (state.preparedBonus > 0 && input.kind !== 'attack') situational.push({ label: 'Prepared (rest review)', value: state.preparedBonus });

  const immune = immunities(state, defs);
  for (const cid of state.conditions) {
    const c = defs.conditions[cid];
    if (!c || immune.includes(cid)) continue;
    if (c.bonus && affects(c.bonus.abilities, a) && (!c.bonus.savesOnly || input.kind === 'save')) situational.push({ label: c.name, value: c.bonus.value });
    if (affects(c.disadvantage, a)) dis.push(c.name);
    if (affects(c.advantage, a)) adv.push(c.name);
    if (c.penalty && (c.penalty.ability === 'all' || c.penalty.ability === a)) situational.push({ label: c.name, value: c.penalty.value });
  }
  for (const s of spec.advantage ?? []) if (evalCond(s.when, state)) adv.push(s.label);
  for (const s of spec.disadvantage ?? []) if (evalCond(s.when, state)) dis.push(s.label);
  adv.push(...(input.extraAdvantage ?? []));
  dis.push(...(input.extraDisadvantage ?? []));

  const dc = input.dcOverride ?? spec.dc + (input.dcOffset ?? 0);
  const total = abilityMod + proficiency + input.performance
    + items.reduce((s, m) => s + m.value, 0)
    + situational.reduce((s, m) => s + m.value, 0);
  const mode: RollMode = resolveMode(adv.length, dis.length);
  return {
    ability: a, dc, kind: input.kind ?? spec.kind ?? 'ability', abilityMod, proficiency,
    performance: input.performance, items, situational, total, mode, advSources: adv, disSources: dis,
  };
}

/**
 * Resolves a check. For ordinary ability checks and saves, natural 20 / 1
 * do NOT override the number: success is purely total >= DC (homebrew rule).
 * For attack rolls a natural 20 always hits and a natural 1 always misses.
 */
export function resolveCheck(b: CheckBreakdown, roll: D20Roll, label: string): CheckResult {
  const natural = roll.natural;
  const total = natural + b.total;
  let success = total >= b.dc;
  if (b.kind === 'attack') {
    if (natural === 20) success = true;
    if (natural === 1) success = false;
  }
  return {
    breakdown: b, dice: roll.dice, keptIndex: roll.keptIndex, natural, total, success,
    nat20: natural === 20, nat1: natural === 1, label, at: Date.now(),
  };
}

/** Conditions consumed after an affected check (e.g. one-shot insight). */
export function conditionsConsumedBy(state: GameState, ability: AbilityKey, defs: Defs, kind: 'ability' | 'save' | 'attack' = 'ability'): string[] {
  return state.conditions.filter((cid) => {
    const c = defs.conditions[cid];
    if (!c?.consumedOnCheck) return false;
    if (c.bonus) return affects(c.bonus.abilities, ability) && (!c.bonus.savesOnly || kind === 'save');
    return affects(c.disadvantage, ability) || affects(c.advantage, ability) || !!(c.penalty && (c.penalty.ability === 'all' || c.penalty.ability === ability));
  });
}

export type Tier = 'critical' | 'success' | 'partial' | 'failure' | 'complication';
/**
 * Graded outcome tier. Success/failure itself is unchanged (total >= DC);
 * tiers only pick a richer narrative branch when the node defines one.
 *  critical     = success AND (natural 20 OR total >= DC + 5)
 *  partial      = failure AND total >= DC − 3
 *  complication = failure AND (natural 1 OR total <= DC − 8)   — checked before partial
 */
export function tierOf(r: Pick<CheckResult, 'success' | 'natural' | 'total'> & { breakdown: { dc: number } }): Tier {
  const dc = r.breakdown.dc;
  if (r.success) return r.natural === 20 || r.total >= dc + 5 ? 'critical' : 'success';
  if (r.natural === 1 || r.total <= dc - 8) return 'complication';   // a natural 1 is a twist, even when close
  if (r.total >= dc - 3) return 'partial';
  return 'failure';
}
