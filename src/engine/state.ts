import type { AbilityKey, Adventure, CharacterDef, ChallengeResult, Effects, GameState, ItemDef } from '../types';
import { ABILITY_KEYS } from '../types';
import { levelForXp } from './abilities';
import { rollExpr } from './dice';
import { immunities, type Defs } from './checks';
import { addItem, removeItem, syncEquipped, isQuest } from './inventory';
import { rollLoot } from './loot';

export const SCHEMA_VERSION = 3;
export const START_CLOCK = 18;   // day 1, 18:00 — the traveller reaches Blackhollow at dusk
export const MAX_INSPIRATION = 3;

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export function newGame(character: CharacterDef, adventure: Adventure): GameState {
  const c = clone(character);
  const inventory: Record<string, number> = {};
  for (const it of c.startingItems) inventory[it.id] = (inventory[it.id] ?? 0) + it.qty;
  const mastery = Object.fromEntries(ABILITY_KEYS.map((k) => [k, 0])) as Record<AbilityKey, number>;
  const now = Date.now();
  const startNode = adventure.nodes[adventure.start];
  const g: GameState = {
    schema: SCHEMA_VERSION,
    adventureId: adventure.id,
    startedAt: now,
    seed: Math.floor(Math.random() * 2147483646) + 1,
    updatedAt: now,
    characterId: c.id,
    character: c,
    hp: c.hp, maxHp: c.hp,
    mp: c.mp, maxMp: c.mp,
    xp: 0,
    gold: c.startingGold ?? 20,
    inspiration: Math.min(MAX_INSPIRATION, c.startingInspiration ?? 1),
    conditions: [],
    inventory,
    equipped: [],
    itemUsage: {},
    nodeId: adventure.start,
    checkpoint: adventure.start,
    chapter: startNode?.chapter ?? 1,
    flags: [],
    trust: {},
    visitedNodes: [],
    appliedEffects: [],
    completedExercises: {},
    recoveryUsed: [],
    clues: [],
    documents: [],
    npcsMet: [],
    locationsUnlocked: [startNode?.location ?? ''],
    locationsDiscovered: [startNode?.location ?? ''],
    location: startNode?.location ?? '',
    objectivesActive: [],
    objectivesDone: [],
    decisions: [],
    notes: '',
    diceHistory: [],
    checks: [],
    languageLog: [],
    mastery,
    pending: [],
    log: [{ at: now, kind: 'system', text: `${c.name} sets out for Ashenmoor.` }],
    combat: null,
    combatsWon: [],
    shortRests: {},
    preparedBonus: 0,
    chapterSummariesSeen: [],
    clock: adventure.startTime ?? START_CLOCK,
    reputation: {},
    memory: [],
    revelations: [],
    rumours: [],
    hypotheses: [],
    slots: autoSlots(c.startingItems.map((i) => i.id), adventure),
    stash: {},
    lootLog: [],
    encounterSeen: {},
    combo: 0,
    hintTokens: 0,
    attempts: {},
    vars: {},
    promises: [],
  };
  g.equipped = Object.values(g.slots).filter((x): x is string => !!x);
  // passive stat gear worn from the start
  for (const id of g.equipped) {
    const p = adventure.items?.[id]?.passives;
    if (p?.maxHp) { g.maxHp += p.maxHp; g.hp += p.maxHp; }
    if (p?.maxMp) { g.maxMp += p.maxMp; g.mp += p.maxMp; }
  }
  return g;
}

/** Starting gear goes straight into its slot. */
function autoSlots(ids: string[], adventure: Adventure): GameState['slots'] {
  const slots: GameState['slots'] = {};
  const items = adventure.items ?? {};
  for (const id of ids) {
    const it = items[id];
    if (!it?.slot) continue;
    if (it.slot === 'accessory') { if (!slots.accessory1) slots.accessory1 = id; else if (!slots.accessory2) slots.accessory2 = id; }
    else if (!slots[it.slot]) slots[it.slot] = id;
  }
  return slots;
}

const uniqPush = (arr: string[], vals: string[] = []) => { for (const v of vals) if (!arr.includes(v)) arr.push(v); };

export interface EffectReport { messages: string[]; levelUp?: number; hpChange?: number; loot?: { item?: string; gold?: number; rarity: string; source: string; stashed?: boolean }[]; stashed?: string[] }

/**
 * Applies effects to a COPY of the state. When `key` is given the effects are
 * applied at most once per playthrough (idempotent rewards survive reloads,
 * revisits and save/restore).
 */
export function applyEffects(state: GameState, effects: Effects | undefined, defs: Defs, key?: string): { state: GameState; report: EffectReport } {
  const report: EffectReport = { messages: [] };
  if (!effects) return { state, report };
  if (key && state.appliedEffects.includes(key)) return { state, report };
  const s = clone(state);
  if (key) s.appliedEffects.push(key);

  uniqPush(s.flags, effects.setFlags);
  if (effects.clearFlags) s.flags = s.flags.filter((f) => !effects.clearFlags!.includes(f));

  s.slots ??= {}; s.stash ??= {};
  for (const it of effects.addItems ?? []) {
    const q = it.qty ?? 1;
    const def = defs.items[it.id];
    const r = addItem(s, it.id, q, defs);
    report.messages.push(`Gained ${def?.name ?? it.id}${q > 1 ? ` ×${q}` : ''}${r.stashed ? ' (pack full — sent to stash)' : ''}`);
    if (r.stashed) (report.stashed ??= []).push(it.id);
  }
  for (const it of effects.removeItems ?? []) {
    const q = it.qty ?? 1;
    if (!(s.inventory[it.id] > 0)) {
      // story may consume an item that sits in the stash
      if ((s.stash[it.id] ?? 0) > 0) { s.stash[it.id] = Math.max(0, s.stash[it.id] - q); if (!s.stash[it.id]) delete s.stash[it.id]; report.messages.push(`Gave up ${defs.items[it.id]?.name ?? it.id}`); }
      continue;
    }
    removeItem(s, it.id, q);
    report.messages.push(`Gave up ${defs.items[it.id]?.name ?? it.id}`);
  }
  syncEquipped(s);
  if (effects.loot) {
    const n = effects.loot.count ?? 1;
    for (let i = 0; i < n; i++) {
      const drop = rollLoot(s, effects.loot.source, defs, { tags: effects.loot.tags });
      (report.loot ??= []);
      if (drop.item) {
        const r = addItem(s, drop.item, 1, defs);
        s.lootLog.push({ at: s.clock, item: drop.item, rarity: drop.rarity, source: effects.loot.source });
        report.loot.push({ item: drop.item, rarity: drop.rarity, source: effects.loot.source, stashed: r.stashed > 0 });
        report.messages.push(`Found ${defs.items[drop.item]?.name}${r.stashed ? ' (sent to stash)' : ''}`);
      } else if (drop.gold) {
        s.gold += drop.gold;
        report.loot.push({ gold: drop.gold, rarity: drop.rarity, source: effects.loot.source });
        report.messages.push(`Found ${drop.gold} gold`);
      }
    }
  }
  if (effects.gold) {
    s.gold = Math.max(0, s.gold + effects.gold);
    report.messages.push(`${effects.gold > 0 ? '+' : ''}${effects.gold} gold`);
  }
  if (effects.hp !== undefined) {
    const delta = typeof effects.hp === 'number' ? effects.hp : rollExpr(effects.hp).total;
    const before = s.hp;
    s.hp = Math.max(0, Math.min(s.maxHp, s.hp + delta));
    report.hpChange = s.hp - before;
    if (s.hp !== before) report.messages.push(`${s.hp > before ? '+' : ''}${s.hp - before} HP`);
  }
  if (effects.mp) {
    s.mp = Math.max(0, Math.min(s.maxMp, s.mp + effects.mp));
    report.messages.push(`${effects.mp > 0 ? '+' : ''}${effects.mp} MP`);
  }
  if (effects.inspiration) {
    const before = s.inspiration;
    s.inspiration = Math.max(0, Math.min(MAX_INSPIRATION, s.inspiration + effects.inspiration));
    if (s.inspiration > before) report.messages.push('Inspiration gained');
  }
  const immune = immunities(s, defs);
  for (const c of effects.addConditions ?? []) {
    if (immune.includes(c)) { report.messages.push(`Your gear protects you from ${defs.conditions[c]?.name ?? c}`); continue; }
    if (!s.conditions.includes(c)) { s.conditions.push(c); report.messages.push(`Condition: ${defs.conditions[c]?.name ?? c}`); }
  }
  if (effects.removeConditions) s.conditions = s.conditions.filter((c) => !effects.removeConditions!.includes(c));
  for (const t of effects.trust ?? []) s.trust[t.npc] = (s.trust[t.npc] ?? 0) + t.delta;
  uniqPush(s.clues, effects.clues);
  if (effects.clues?.length) report.messages.push('Journal updated: new clue');
  uniqPush(s.documents, effects.documents);
  uniqPush(s.npcsMet, effects.meet);
  uniqPush(s.locationsUnlocked, effects.unlockLocations);
  uniqPush(s.locationsDiscovered, [...(effects.unlockLocations ?? []), ...(effects.discoverLocations ?? [])]);
  if (effects.location) { s.location = effects.location; uniqPush(s.locationsDiscovered, [effects.location]); uniqPush(s.locationsUnlocked, [effects.location]); }
  if (effects.objectives?.add) uniqPush(s.objectivesActive, effects.objectives.add.filter((o) => !s.objectivesDone.includes(o)));
  if (effects.objectives?.complete) {
    for (const o of effects.objectives.complete) {
      s.objectivesActive = s.objectivesActive.filter((x) => x !== o);
      uniqPush(s.objectivesDone, [o]);
    }
  }
  uniqPush(s.memory, effects.remember);
  if (effects.forget) s.memory = s.memory.filter((m) => !effects.forget!.includes(m));
  for (const r of effects.reputation ?? []) s.reputation[r.faction] = Math.max(-10, Math.min(10, (s.reputation[r.faction] ?? 0) + r.delta));
  if (effects.hours) s.clock += effects.hours;
  if (effects.advanceTo !== undefined && effects.advanceTo > s.clock) s.clock = effects.advanceTo;
  if (effects.revelation && !s.revelations.includes(effects.revelation)) { s.revelations.push(effects.revelation); report.messages.push('Revelation recorded in your journal'); }
  uniqPush(s.rumours, effects.rumours);
  if (effects.rumours?.length) report.messages.push('Journal updated: rumour heard');
  s.vars ??= {}; s.promises ??= [];
  for (const v of effects.setVars ?? []) s.vars[v.id] = v.value;
  for (const v of effects.vars ?? []) s.vars[v.id] = Math.max(-10, Math.min(10, (s.vars[v.id] ?? 0) + v.delta));
  if (effects.promise && !s.promises.some((p) => p.id === effects.promise!.id)) {
    s.promises.push({ ...effects.promise, at: s.clock, status: 'open' });
    report.messages.push('Journal updated: a promise you made');
  }
  if (effects.keepPromise) s.promises = s.promises.map((p) => (p.id === effects.keepPromise && p.status === 'open' ? { ...p, status: 'kept' } : p));
  if (effects.breakPromise) {
    const had = s.promises.some((p) => p.id === effects.breakPromise && p.status !== 'broken');
    s.promises = s.promises.map((p) => (p.id === effects.breakPromise ? { ...p, status: 'broken' } : p));
    if (had) report.messages.push('You broke a promise. People will remember.');
  }
  if (effects.journal) s.log.push({ at: Date.now(), kind: 'story', text: effects.journal });
  if (effects.xp) {
    const r = gainXp(s, effects.xp);
    report.messages.push(`+${effects.xp} XP`);
    if (r) report.levelUp = r;
  }
  return { state: s, report };
}

/** Mutates s. Returns the new level when a level-up happened. */
export function gainXp(s: GameState, amount: number): number | undefined {
  const before = levelForXp(s.xp);
  s.xp += amount;
  const after = levelForXp(s.xp);
  if (after > before) {
    for (let l = before + 1; l <= after; l++) {
      s.maxHp += 4; s.hp += 4;
      s.maxMp += 2; s.mp += 2;
      if (l % 2 === 0) {
        // +1 to the lowest proficient ability (max 20)
        const profs = [...s.character.proficiencies].sort((a, b) => s.character.abilities[a] - s.character.abilities[b]);
        const k = profs[0];
        if (k && s.character.abilities[k] < 20) s.character.abilities[k] += 1;
      }
    }
    s.log.push({ at: Date.now(), kind: 'system', text: `Reached level ${after}.` });
    return after;
  }
  return undefined;
}

/** Records an educational result. Mastery only ever comes from task performance, never dice. */
export function recordLanguage(state: GameState, r: ChallengeResult): GameState {
  const s = clone(state);
  const firstTime = !s.completedExercises[r.exerciseId];
  s.completedExercises[r.exerciseId] = r;
  s.languageLog.push(r);
  if (firstTime && !r.provisional) s.mastery[r.ability] += r.score;
  return s;
}

export function canUseItem(state: GameState, item: ItemDef): { ok: boolean; reason?: string } {
  if (!(state.inventory[item.id] > 0)) return { ok: false, reason: 'Not in your pack.' };
  if (item.use.kind === 'cure') {
    const list = item.use.conditions;
    const any = state.conditions.some((c) => list === 'negative' ? !['insight', 'focused', 'fluent', 'precise', 'warded', 'protected'].includes(c) : list.includes(c));
    if (!any && !(item.use.heal && state.hp < state.maxHp)) return { ok: false, reason: 'Nothing to cure right now.' };
  }
  if (item.use.kind === 'condition' && state.conditions.includes(item.use.condition)) return { ok: false, reason: 'That effect is already active.' };
  if (item.use.kind === 'inspiration' && state.inspiration >= MAX_INSPIRATION) return { ok: false, reason: 'Your inspiration is full.' };
  if (item.perChapter) {
    const k = `${item.id}:ch${state.chapter}`;
    if (state.itemUsage[k]) return { ok: false, reason: 'Already used this chapter.' };
  }
  if (item.use.kind === 'heal' && state.hp >= state.maxHp) return { ok: false, reason: 'You are already at full health.' };
  if (item.use.kind === 'mana' && state.mp >= state.maxMp) return { ok: false, reason: 'Your mana is full.' };
  if (item.use.kind === 'checkAdvantage') {
    const k = `${item.id}:ch${state.chapter}`;
    if (state.itemUsage[k]) return { ok: false, reason: 'Already used this chapter.' };
  }
  return { ok: true };
}

/** Consumes one charge of an item (or marks a per-chapter use). Safe against double use. */
export function consumeItem(state: GameState, item: ItemDef): GameState {
  const s = clone(state);
  if (item.use.kind === 'checkAdvantage' || item.perChapter) { s.itemUsage[`${item.id}:ch${s.chapter}`] = 1; return s; }
  if (!item.consumable || isQuest(item)) return s;
  removeItem(s, item.id, 1);
  return s;
}

export function longRest(state: GameState, defs: Defs): GameState {
  const s = clone(state);
  s.hp = s.maxHp; s.mp = s.maxMp;
  s.conditions = s.conditions.filter((c) => !defs.conditions[c]?.clearsOnLongRest);
  s.clock += 8;
  s.log.push({ at: Date.now(), kind: 'story', text: 'A long rest. Wounds close, mana returns.' });
  return s;
}

/** Character falls to 0 HP: return to checkpoint, keep every language record. */
export function rescue(state: GameState): GameState {
  const s = clone(state);
  s.clock += 4;
  s.hp = Math.max(1, Math.ceil(s.maxHp / 2));
  s.gold = Math.max(0, s.gold - 5);
  s.combat = null;
  s.nodeId = s.checkpoint;
  s.log.push({ at: Date.now(), kind: 'story', text: 'You fell — but friends dragged you back to safety. Your learning is kept.' });
  return s;
}
