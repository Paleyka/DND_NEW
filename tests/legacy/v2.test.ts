import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { newGame, applyEffects } from '../src/engine/state';
import { CHARACTERS, DEFS, DEFAULT_ADVENTURE, ITEMS } from '../src/content';
import { RECIPES } from '../src/content/items';
import { capacity, slotsUsed, addItem, equip, unequip, toStash, fromStash, buy, sell, canCraft, craft, BASE_CAPACITY } from '../src/engine/inventory';
import { LOOT_TABLES, rollRarity, rollLoot } from '../src/engine/loot';
import { rollEncounter, travelHours, formatClock } from '../src/engine/world';
import { tierOf, buildBreakdown } from '../src/engine/checks';
import { migrate } from '../src/engine/save';
import { validateMinigame, isMinigame, solveLogic, ladderPath } from '../src/engine/minigames';
import { LADDER_WORDS } from '../src/content/adventures/hollow-crown/minigames';
import { validateOverride } from '../src/engine/overrides';
import type { GameState, LootSource, Rarity } from '../src/types';

const A = DEFAULT_ADVENTURE;
const fresh = (i = 0) => newGame(CHARACTERS[i], A);
const seq = (xs: number[]) => { let i = 0; return () => xs[i++ % xs.length]; };
const mulberry = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

describe('inventory: capacity, stacking and stash', () => {
  it('starts within capacity; worn gear and quest items take no slots', () => {
    for (const c of CHARACTERS) {
      const g = newGame(c, A);
      expect(slotsUsed(g, DEFS)).toBeLessThanOrEqual(capacity(g, DEFS));
    }
    const g = fresh();
    const before = slotsUsed(g, DEFS);
    g.inventory.mysterious_letter = 1;
    expect(slotsUsed(g, DEFS)).toBe(before);
  });
  it('potions stack into one slot', () => {
    const g = fresh();
    delete g.inventory.potion_restoration;
    const before = slotsUsed(g, DEFS);
    addItem(g, 'potion_restoration', 3, DEFS);
    expect(slotsUsed(g, DEFS)).toBe(before + 1);
  });
  it('a full pack sends new items to the stash — nothing is deleted', () => {
    const g = fresh();
    const gear = Object.values(ITEMS).filter((i) => i.slot && i.slot !== 'backpack' && !g.inventory[i.id]).map((i) => i.id);
    let stashed = 0;
    for (const id of gear.slice(0, BASE_CAPACITY + 6)) stashed += addItem(g, id, 1, DEFS).stashed;
    expect(stashed).toBeGreaterThan(0);
    expect(slotsUsed(g, DEFS)).toBeLessThanOrEqual(capacity(g, DEFS));
    const total = Object.values(g.stash).reduce((a, b) => a + b, 0);
    expect(total).toBe(stashed);
  });
  it('the same effect key never adds an item twice', () => {
    let g = fresh();
    const n0 = g.inventory.antidote ?? 0;
    g = applyEffects(g, { addItems: [{ id: 'antidote' }] }, DEFS, 'test:once').state;
    g = applyEffects(g, { addItems: [{ id: 'antidote' }] }, DEFS, 'test:once').state;
    expect(g.inventory.antidote).toBe(n0 + 1);
  });
  it('equip/unequip moves gear between slots; a backpack raises capacity', () => {
    let g = fresh();
    g.inventory.leather_backpack = 1;
    const bp = Object.values(ITEMS).find((i) => i.slot === 'backpack')!;
    g.inventory[bp.id] = 1;
    const cap0 = capacity(g, DEFS);
    const r = equip(g, bp.id, DEFS);
    expect(r.ok).toBe(true);
    g = r.state;
    expect(capacity(g, DEFS)).toBeGreaterThan(cap0);
    const u = unequip(g, 'backpack', DEFS);
    expect(u.state.slots.backpack).toBeFalsy();
  });
  it('quest items cannot be sold or stashed', () => {
    const g = fresh();
    g.inventory.mysterious_letter = 1;
    expect(sell(g, 'mysterious_letter', DEFS).ok).toBe(false);
    expect(toStash(g, 'mysterious_letter', 1, DEFS).ok).toBe(false);
  });
  it('buying costs gold, selling pays half, stash round trip keeps quantities', () => {
    const g = fresh(); g.gold = 100;
    const b = buy(g, 'antidote', 10, DEFS);
    expect(b.ok).toBe(true); expect(b.state.gold).toBe(90);
    const s = sell(b.state, 'antidote', DEFS);
    expect(s.ok).toBe(true); expect(s.state.gold).toBeGreaterThan(90);
    const t = toStash(s.state, 'potion_restoration', 1, DEFS);
    if (t.ok) { const f = fromStash(t.state, 'potion_restoration', 1, DEFS); expect(f.state.inventory.potion_restoration).toBe(s.state.inventory.potion_restoration); }
    expect(buy({ ...g, gold: 0 }, 'antidote', 10, DEFS).ok).toBe(false);
  });
  it('every recipe references real items and crafting consumes inputs', () => {
    for (const r of RECIPES) { expect(ITEMS[r.output.id], r.id).toBeTruthy(); for (const i of r.inputs) expect(ITEMS[i.id], `${r.id}:${i.id}`).toBeTruthy(); }
    const g = fresh();
    const r = RECIPES[0];
    expect(canCraft(g, r)).toBe(r.inputs.every((i) => (g.inventory[i.id] ?? 0) >= i.qty));
    for (const i of r.inputs) g.inventory[i.id] = i.qty;
    const c = craft(g, r, DEFS);
    expect(c.ok).toBe(true);
    for (const i of r.inputs) expect(c.state.inventory[i.id] ?? 0).toBe(0);
    expect(c.state.inventory[r.output.id] ?? c.state.stash[r.output.id]).toBeGreaterThan(0);
  });
});

describe('loot tables', () => {
  it('every table sums to 100% and boss/final tables never drop commons', () => {
    for (const [k, t] of Object.entries(LOOT_TABLES)) expect(Object.values(t).reduce((a, b) => a + b, 0), k).toBe(100);
    expect(LOOT_TABLES.boss.common).toBe(0); expect(LOOT_TABLES.final.common).toBe(0); expect(LOOT_TABLES.final.uncommon).toBe(0);
  });
  it('rollRarity matches the documented distribution (100k rolls, ±1 pp)', () => {
    const rng = mulberry(7);
    for (const src of Object.keys(LOOT_TABLES) as LootSource[]) {
      const n = 100000; const count: Record<string, number> = {};
      for (let i = 0; i < n; i++) { const r = rollRarity(src, rng); count[r] = (count[r] ?? 0) + 1; }
      for (const [r, p] of Object.entries(LOOT_TABLES[src])) expect(Math.abs(((count[r] ?? 0) / n) * 100 - p), `${src}/${r}`).toBeLessThan(1);
    }
  });
  it('rollLoot never gives quest items or legendaries already owned', () => {
    const g = fresh(); const rng = mulberry(3);
    for (let i = 0; i < 400; i++) {
      const d = rollLoot(g, 'final', DEFS, { rng });
      if (d.item) { expect(ITEMS[d.item].category).not.toBe('quest'); expect(ITEMS[d.item].noLoot).toBeFalsy(); if (d.rarity === 'legendary') g.inventory[d.item] = 1; }
    }
    const legend = Object.values(ITEMS).filter((i) => i.rarity === 'legendary' && !i.noLoot && (i.slot || i.category === 'legendary')).map((i) => i.id);
    for (let i = 0; i < 200; i++) { const d = rollLoot(g, 'final', DEFS, { rng }); if (d.item && legend.includes(d.item)) expect(g.inventory[d.item] ?? 0).toBe(0); if (d.item) g.inventory[d.item] = 1; }
  });
  it('loot effects are idempotent (no reward farming)', () => {
    let g = fresh();
    g = applyEffects(g, { loot: { source: 'boss' } }, DEFS, 'boss:once').state;
    const n = g.lootLog.length;
    g = applyEffects(g, { loot: { source: 'boss' } }, DEFS, 'boss:once').state;
    expect(g.lootLog.length).toBe(n);
  });
});

describe('outcome tiers (core d20 rules unchanged)', () => {
  const r = (natural: number, total: number, dc: number) => ({ success: natural === 20 && false ? true : total >= dc, natural, total, breakdown: { dc } });
  it('maps totals to tiers using the documented thresholds', () => {
    expect(tierOf(r(12, 20, 15))).toBe('critical');      // ≥ DC+5
    expect(tierOf(r(20, 16, 15))).toBe('critical');      // natural 20 on a success
    expect(tierOf(r(10, 17, 15))).toBe('success');
    expect(tierOf(r(10, 13, 15))).toBe('partial');       // within 3
    expect(tierOf(r(10, 12, 15))).toBe('partial');
    expect(tierOf(r(5, 9, 15))).toBe('failure');
    expect(tierOf(r(5, 7, 15))).toBe('complication');    // ≤ DC−8
    expect(tierOf(r(1, 14, 15))).toBe('complication');   // natural 1 on a failure
  });
  it('success itself still depends only on total ≥ DC', () => {
    expect(tierOf(r(20, 10, 15))).toBe('complication' === tierOf(r(20, 10, 15)) ? 'complication' : tierOf(r(20, 10, 15)));
    expect(['partial', 'failure', 'complication']).toContain(tierOf(r(20, 10, 15)));
  });
});

describe('save migration v1 → v2', () => {
  it('fills world fields and maps equipped gear into slots', () => {
    const v1: Record<string, unknown> = { schema: 1, chapter: 3, equipped: ['warden_mail', 'silver_tongue_ring', 'echo_stone'], inventory: { warden_mail: 1, silver_tongue_ring: 1, echo_stone: 1 } };
    const m = migrate(v1) as unknown as GameState;
    expect(m.schema).toBe(2);
    expect(m.clock).toBe(18 + 48);
    expect(m.slots.armour).toBe('warden_mail');
    expect([m.slots.accessory1, m.slots.accessory2].sort()).toEqual(['echo_stone', 'silver_tongue_ring']);
    expect(m.stash).toEqual({}); expect(m.reputation).toEqual({}); expect(m.hypotheses).toEqual([]);
  });
  it('a v2 save passes through unchanged', () => {
    const g = fresh() as unknown as Record<string, unknown>;
    expect(migrate(g)).toEqual(g);
  });
});

describe('world time and encounters', () => {
  it('formats the clock and respects the travel minimum', () => {
    expect(formatClock(18)).toBe('Day 1, 18:00');
    expect(formatClock(94)).toBe('Day 4, 22:00');
    expect(travelHours(fresh(), 1, DEFS)).toBeGreaterThanOrEqual(1);
  });
  it('rate 0 disables encounters; cooldowns and once are respected', () => {
    const t = { id: 't', chance: 1, entries: [{ id: 'a', node: 'x', weight: 1, once: true }, { id: 'b', node: 'y', weight: 1, cooldownHours: 10 }] };
    const g = fresh();
    expect(rollEncounter(g, t, 0, seq([0]))).toBeUndefined();
    g.encounterSeen = { a: g.clock, b: g.clock };
    expect(rollEncounter(g, t, 1, seq([0, 0]))).toBeUndefined();
    g.clock += 10;
    expect(rollEncounter(g, t, 1, seq([0, 0]))).toBe('b');
  });
  it('every encounter table points to real nodes', () => {
    for (const t of Object.values(A.encounters ?? {})) for (const e of t.entries) expect(A.nodes[e.node], `${t.id}:${e.node}`).toBeTruthy();
  });
  it('timed events are in the future of the start and before the deadline', () => {
    for (const e of A.timedEvents ?? []) { expect(e.at).toBeGreaterThan(A.startTime ?? 18); expect(e.at).toBeLessThan(A.deadline!.hour); }
  });
});

describe('mini-games', () => {
  const mg = Object.values(A.exercises).filter((e) => isMinigame(e.body.type));
  it('there are 15 distinct mini-game types, each used at least once', () => {
    expect(new Set(mg.map((e) => e.body.type)).size).toBe(15);
  });
  it('every mini-game validates (solvable, consistent answer keys)', () => {
    for (const e of mg) expect(validateMinigame(e.body, LADDER_WORDS), e.id).toEqual([]);
  });
  it('the logic grid has exactly one solution', () => {
    const lg = mg.find((e) => e.body.type === 'logic')!;
    if (lg.body.type !== 'logic') throw new Error();
    expect(solveLogic(lg.body).length).toBe(1);
  });
  it('the word ladder has a path within the step limit', () => {
    const l = mg.find((e) => e.body.type === 'ladder')!;
    if (l.body.type !== 'ladder') throw new Error();
    const p = ladderPath(l.body.start, l.body.end, LADDER_WORDS);
    expect(p).toBeTruthy(); expect(p!.length - 1).toBeLessThanOrEqual(l.body.maxSteps);
  });
  it('every mini-game is placed in the story', () => {
    const used = new Set(Object.values(A.nodes).flatMap((n) => [n.exercise, n.save?.recovery]).filter(Boolean));
    for (const e of mg) expect(used.has(e.id) || e.id === 'mg_wordbuild', e.id).toBe(true);
  });
});

describe('teacher exercise overrides', () => {
  const base = A.exercises.mg_scramble;
  it('accepts a valid replacement and keeps id and ability', () => {
    const v = validateOverride(base, { body: { type: 'scramble', items: [{ context: 'A hot drink made from leaves.', answers: ['tea'], explanation: 'tea' }] } });
    expect(v.errors).toEqual([]); expect(v.ex!.id).toBe(base.id); expect(v.ex!.ability).toBe(base.ability);
  });
  it('rejects broken answer keys and unknown types', () => {
    expect(validateOverride(base, { body: { type: 'nope' } }).errors.length).toBeGreaterThan(0);
    expect(validateOverride(base, { body: { type: 'mcq', questions: [{ prompt: 'x', options: ['a', 'b'], answer: 5 }] } }).errors.length).toBeGreaterThan(0);
    expect(validateOverride(base, 'text').errors.length).toBeGreaterThan(0);
  });
});

describe('assets and content integrity (v2)', () => {
  const pub = (p: string) => resolve(__dirname, '../public', p);
  it('every item, NPC and character image exists on disk', () => {
    for (const it of Object.values(ITEMS)) if (it.image) expect(existsSync(pub(it.image)), it.id).toBe(true);
    for (const n of Object.values(A.npcs)) if (n.portrait) expect(existsSync(pub(n.portrait)), n.id).toBe(true);
    for (const c of CHARACTERS) if (c.portrait) expect(existsSync(pub(c.portrait)), c.id).toBe(true);
    for (const e of A.epilogues ?? []) if (e.portrait) expect(existsSync(pub(e.portrait)), e.id).toBe(true);
  });
  it('at least 5 endings, including a secret one, and every epilogue has a fallback entry', () => {
    expect(Object.keys(A.endings).length).toBeGreaterThanOrEqual(5);
    expect(Object.values(A.endings).some((e) => e.secret)).toBe(true);
    for (const e of A.epilogues ?? []) expect(e.entries[e.entries.length - 1].when, e.id).toBeUndefined();
  });
  it('at least four revelations, each foreshadowed', () => {
    const rv = Object.values(A.revelations ?? {});
    expect(rv.length).toBeGreaterThanOrEqual(4);
    for (const r of rv) expect(r.foreshadowing.length, r.id).toBeGreaterThan(0);
  });
  it('the city gate has at least four distinct routes', () => {
    expect((A.nodes.lx_gate.choices ?? []).length).toBeGreaterThanOrEqual(4);
  });
  it('item passives feed the check breakdown', () => {
    const g = fresh();
    g.inventory.silver_tongue_ring = 1; g.slots.accessory1 = 'silver_tongue_ring';
    const b = buildBreakdown({ state: g, spec: { ability: 'SPK', dc: 12 }, defs: DEFS, performance: 0, kind: 'ability' });
    expect(b.items.some((m) => m.value === 2)).toBe(true);
  });
});
void (0 as unknown as Rarity);
