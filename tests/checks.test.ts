import { abilityModifier, performanceBonus, proficiencyForLevel, levelForXp } from '../src/engine/abilities';
import { buildBreakdown, resolveCheck, evalCond } from '../src/engine/checks';
import { newGame, applyEffects, consumeItem, canUseItem, recordLanguage, rescue, gainXp } from '../src/engine/state';
import { CHARACTERS, DEFS, DEFAULT_ADVENTURE, ITEMS } from '../src/content';
import { setRandomSource, sequenceSource, rollD20 } from '../src/engine/dice';
import { successChance } from '../src/engine/probability';
import type { ChallengeResult } from '../src/types';

afterEach(() => setRandomSource(null));
const scholar = CHARACTERS.find((c) => c.dialogueTags?.includes('scholar'))!;
const fresh = () => newGame(scholar, DEFAULT_ADVENTURE);

describe('ability scores', () => {
  it('uses floor((score-10)/2)', () => {
    const table: [number, number][] = [[1, -5], [8, -1], [9, -1], [10, 0], [11, 0], [12, 1], [13, 1], [14, 2], [15, 2], [16, 3], [17, 3], [18, 4], [19, 4], [20, 5]];
    for (const [s, m] of table) expect(abilityModifier(s)).toBe(m);
  });
  it('proficiency by level and xp table', () => {
    expect(proficiencyForLevel(1)).toBe(2); expect(proficiencyForLevel(4)).toBe(2); expect(proficiencyForLevel(5)).toBe(3);
    expect(levelForXp(0)).toBe(1); expect(levelForXp(99)).toBe(1); expect(levelForXp(100)).toBe(2); expect(levelForXp(250)).toBe(3); expect(levelForXp(700)).toBe(5);
  });
  it('language performance bonus table', () => {
    expect(performanceBonus(0)).toBe(0); expect(performanceBonus(0.49)).toBe(0); expect(performanceBonus(0.5)).toBe(2);
    expect(performanceBonus(0.74)).toBe(2); expect(performanceBonus(0.75)).toBe(4); expect(performanceBonus(0.99)).toBe(4); expect(performanceBonus(1)).toBe(5);
    expect(performanceBonus(0.8, [0, 1, 2, 3])).toBe(2);
  });
});

describe('ability checks', () => {
  it('reproduces the brief’s worked example (9 + 2 + 2 + 4 = 17 vs DC 15)', () => {
    const g = fresh(); // READ 16 → +3; use a custom score of 14 for the example
    g.character.abilities.READ = 14;
    const b = buildBreakdown({ state: g, spec: { ability: 'READ', dc: 15 }, defs: DEFS, performance: 4 });
    expect(b.abilityMod).toBe(2); expect(b.proficiency).toBe(2); expect(b.performance).toBe(4); expect(b.total).toBe(8);
    setRandomSource(sequenceSource([9]));
    const r = resolveCheck(b, rollD20(b.mode), 'test');
    expect(r.total).toBe(17); expect(r.success).toBe(true);
  });

  it('proficiency only applies when proficient', () => {
    const g = fresh(); // scholar is not proficient in SPK
    const b = buildBreakdown({ state: g, spec: { ability: 'SPK', dc: 10 }, defs: DEFS, performance: 0 });
    expect(b.proficiency).toBe(0);
    expect(b.abilityMod).toBe(-1);
  });

  it('natural 20 / 1 do not override ordinary checks, but do for attacks', () => {
    const g = fresh();
    const b = buildBreakdown({ state: g, spec: { ability: 'SPK', dc: 30 }, defs: DEFS, performance: 0 });
    setRandomSource(sequenceSource([20]));
    expect(resolveCheck(b, rollD20(), 'x').success).toBe(false);
    const easy = buildBreakdown({ state: g, spec: { ability: 'READ', dc: 2 }, defs: DEFS, performance: 5 });
    setRandomSource(sequenceSource([1]));
    expect(resolveCheck(easy, rollD20(), 'x').success).toBe(true);
    const atk = { ...b, kind: 'attack' as const };
    setRandomSource(sequenceSource([20]));
    expect(resolveCheck(atk, rollD20(), 'x').success).toBe(true);
    const atkEasy = { ...easy, kind: 'attack' as const };
    setRandomSource(sequenceSource([1]));
    expect(resolveCheck(atkEasy, rollD20(), 'x').success).toBe(false);
  });

  it('collects advantage/disadvantage from items, conditions and spec, and cancels them', () => {
    let g = fresh();
    g.conditions = ['blotted'];
    let b = buildBreakdown({ state: g, spec: { ability: 'READ', dc: 12 }, defs: DEFS, performance: 0 });
    expect(b.mode).toBe('disadvantage');
    b = buildBreakdown({ state: g, spec: { ability: 'READ', dc: 12 }, defs: DEFS, performance: 0, usedItems: ['scholars_lantern'] });
    expect(b.mode).toBe('normal'); // lantern advantage cancels blotted
    g = fresh();
    b = buildBreakdown({ state: g, spec: { ability: 'READ', dc: 12, advantage: [{ label: 'a' }, { label: 'b' }] }, defs: DEFS, performance: 0 });
    expect(b.mode).toBe('advantage');
    expect(b.advSources).toHaveLength(2);
  });

  it('item and situational bonuses feed the same total the probability uses', () => {
    const g = fresh();
    g.inventory.silver_tongue_ring = 1; g.slots = { accessory1: 'silver_tongue_ring' }; g.equipped = ['silver_tongue_ring'];
    g.conditions = ['gate_curse'];
    const b = buildBreakdown({ state: g, spec: { ability: 'SPK', dc: 14, situational: [{ label: 'Proof', value: 1 }] }, defs: DEFS, performance: 2 });
    expect(b.items).toEqual([{ label: 'Pendant of Eloquence', value: 2 }]);
    expect(b.total).toBe(-1 + 0 + 2 + 2 + 1);
    expect(successChance(b.dc, b.total)).toBeCloseTo((21 - 14 + 4) / 20);
    const g2 = fresh(); g2.conditions = ['gate_curse'];
    const b2 = buildBreakdown({ state: g2, spec: { ability: 'GRM', dc: 14 }, defs: DEFS, performance: 0 });
    expect(b2.situational.find((m) => m.value === -2)).toBeTruthy();
  });

  it('teacher DC offset shifts the DC', () => {
    const b = buildBreakdown({ state: fresh(), spec: { ability: 'READ', dc: 12 }, defs: DEFS, performance: 0, dcOffset: -2 });
    expect(b.dc).toBe(10);
  });

  it('evaluates branching conditions', () => {
    const g = fresh();
    g.flags = ['a']; g.trust.maud = 2;
    expect(evalCond({ flag: 'a' }, g)).toBe(true);
    expect(evalCond({ notFlag: 'a' }, g)).toBe(false);
    expect(evalCond({ item: 'scholars_lantern' }, g)).toBe(true);
    expect(evalCond({ trustAtLeast: { npc: 'maud', value: 3 } }, g)).toBe(false);
    expect(evalCond({ anyOf: [{ flag: 'x' }, { tag: 'scholar' }] }, g)).toBe(true);
    expect(evalCond({ spell: 'inkbound_pact' }, g)).toBe(true);
    expect(evalCond({ mpAtLeast: 99 }, g)).toBe(false);
  });
});

describe('resources and rewards', () => {
  it('applies keyed rewards exactly once', () => {
    let g = fresh();
    const eff = { xp: 50, gold: 10, addItems: [{ id: 'potion_restoration' }] };
    g = applyEffects(g, eff, DEFS, 'node:success').state;
    g = applyEffects(g, eff, DEFS, 'node:success').state;
    g = applyEffects(JSON.parse(JSON.stringify(g)), eff, DEFS, 'node:success').state; // after save/restore
    expect(g.xp).toBe(50);
    expect(g.gold).toBe(scholar.startingGold! + 10);
    expect(g.inventory.potion_restoration).toBe(3);
  });

  it('clamps HP, MP and inspiration', () => {
    let g = fresh();
    g = applyEffects(g, { hp: 999, mp: 999, inspiration: 10 }, DEFS).state;
    expect(g.hp).toBe(g.maxHp); expect(g.mp).toBe(g.maxMp); expect(g.inspiration).toBe(3);
    g = applyEffects(g, { hp: -999 }, DEFS).state;
    expect(g.hp).toBe(0);
  });

  it('consumables are removed and cannot be reused', () => {
    let g = fresh();
    g.inventory.lexicon_of_ashes = 1;
    const it = ITEMS.lexicon_of_ashes;
    expect(canUseItem(g, it).ok).toBe(true);
    g = consumeItem(g, it);
    expect(g.inventory.lexicon_of_ashes).toBeUndefined();
    expect(canUseItem(g, it).ok).toBe(false);
    const g2 = consumeItem(g, it);
    expect(g2.inventory.lexicon_of_ashes).toBeUndefined();
  });

  it('per-chapter items can be used once per chapter', () => {
    let g = fresh();
    const lantern = ITEMS.scholars_lantern;
    g = consumeItem(g, lantern);
    expect(canUseItem(g, lantern).ok).toBe(false);
    expect(g.inventory.scholars_lantern).toBe(1);
    g.chapter = 2;
    expect(canUseItem(g, lantern).ok).toBe(true);
  });

  it('levels up from XP and raises HP/MP', () => {
    const g = fresh();
    const hp = g.maxHp;
    const lvl = gainXp(g, 260);
    expect(lvl).toBe(3);
    expect(g.maxHp).toBe(hp + 8);
  });

  it('language mastery comes only from task performance, once per exercise', () => {
    let g = fresh();
    const r: ChallengeResult = { exerciseId: 'c1_letter', ability: 'READ', score: 3, total: 4, accuracy: 0.75, bonus: 4, assessment: 'auto', items: [], skillTags: [], at: 1, chapter: 1 };
    g = recordLanguage(g, r);
    g = recordLanguage(g, { ...r, at: 2 });
    expect(g.mastery.READ).toBe(3);
    expect(g.languageLog).toHaveLength(2);
    g = recordLanguage(g, { ...r, exerciseId: 'c3_persuade', ability: 'SPK', provisional: true, assessment: 'self' });
    expect(g.mastery.SPK).toBe(0);
  });

  it('rescue at 0 HP returns to checkpoint and keeps learning records', () => {
    let g = fresh();
    g.checkpoint = 'c2_start'; g.nodeId = 'c2_trap'; g.hp = 0;
    g.languageLog.push({ exerciseId: 'x', ability: 'VOC', score: 1, total: 1, accuracy: 1, bonus: 5, items: [], skillTags: [], at: 1, chapter: 2 });
    g = rescue(g);
    expect(g.nodeId).toBe('c2_start');
    expect(g.hp).toBeGreaterThan(0);
    expect(g.languageLog).toHaveLength(1);
  });
});
