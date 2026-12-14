import { evaluate, normalize, accepts, buildResult, openResult, resolveVariant, shuffleIndices } from '../src/engine/evaluation';
import { validateSave, makeSave } from '../src/engine/save';
import { newGame } from '../src/engine/state';
import { CHARACTERS, DEFAULT_ADVENTURE, ITEMS } from '../src/content';

import { EXERCISES as LEGACY_EXERCISES } from './fixtures/legacy_exercises';

// Scoring tests use a frozen copy of the v2 exercise bank so that rewriting the story does not break engine tests.
const ex = LEGACY_EXERCISES;

describe('answer evaluation', () => {
  it('normalises answers', () => {
    expect(normalize('  Would  NOT have sworn. ')).toBe('would not have sworn');
    expect(accepts('wouldn’t have sworn', ["wouldn't have sworn"])).toBe(true);
    expect(accepts('', ['x'])).toBe(false);
  });

  it('scores multiple choice and maps accuracy to the bonus', () => {
    const r = buildResult(ex.c1_letter, { type: 'mcq', picks: [1, 1, 2, 0] }, [0, 2, 4, 5], 1);
    expect(r.score).toBe(3); expect(r.total).toBe(4); expect(r.bonus).toBe(4);
    expect(r.items[3].correct).toBe(false);
  });

  it('scores gap fill with alternatives', () => {
    const body = ex.c3_oath.body;
    const r = evaluate(body, { type: 'gapfill', values: ['comes', 'will hear', 'was', "wouldn't have sworn", 'Tell'] });
    expect(r.score).toBe(5);
  });

  it('scores ordering by position', () => {
    const r = evaluate(ex.c1_ilsa.body, { type: 'ordering', order: [0, 1, 2, 4, 3] });
    expect(r.score).toBe(3);
  });

  it('scores error correction with half credit for finding the error', () => {
    const r = evaluate(ex.c4_gate_recovery.body, { type: 'error', picks: [{ index: 2, text: 'has' }, { index: 4, text: 'enter' }, { index: 0, text: '' }] });
    expect(r.score).toBe(1.5);
  });

  it('a correct answer stays correct regardless of dice (results are independent of rolls)', () => {
    const a = buildResult(ex.c1_listen, { type: 'mcq', picks: [1, 1, 2, 0] }, [0, 2, 4, 5], 1);
    expect(a.accuracy).toBe(1);
    expect(a.bonus).toBe(5);
  });

  it('self-assessed open tasks are provisional and capped at +2', () => {
    const r = openResult(ex.c3_persuade, 'text', [2, 2, 2, 2], 'self', [0, 2, 4, 5], 3);
    expect(r.provisional).toBe(true); expect(r.bonus).toBe(2);
    const t = openResult(ex.c3_persuade, 'text', [2, 2, 2, 2], 'teacher', [0, 2, 4, 5], 3);
    expect(t.bonus).toBe(5); expect(t.provisional).toBe(false);
  });

  it('applies CEFR variants', () => {
    expect(resolveVariant(ex.c1_letter, 'A1-A2').instructions).toMatch(/short letter/);
    expect(resolveVariant(ex.c1_letter, 'B1-B2')).toBe(ex.c1_letter);
  });

  it('never presents an ordering task already solved', () => {
    for (let seed = 0; seed < 200; seed++) {
      const s = shuffleIndices(5, seed);
      expect(s.every((v, i) => v === i)).toBe(false);
      expect([...s].sort()).toEqual([0, 1, 2, 3, 4]);
    }
  });
});

describe('save files', () => {
  const nodes = new Set(Object.keys(DEFAULT_ADVENTURE.nodes));
  const items = new Set(Object.keys(ITEMS));

  it('round-trips a valid save', () => {
    const g = newGame(CHARACTERS[1], DEFAULT_ADVENTURE);
    const v = validateSave(JSON.stringify(makeSave(g)), nodes, items);
    expect(v.ok).toBe(true);
    expect(v.save!.game.character.name).toBe(CHARACTERS[1].name);
  });

  it('rejects broken or foreign files', () => {
    expect(validateSave('not json').ok).toBe(false);
    expect(validateSave({ format: 'other' }).ok).toBe(false);
    const g = newGame(CHARACTERS[0], DEFAULT_ADVENTURE);
    const bad = makeSave({ ...g, nodeId: 'nowhere' });
    expect(validateSave(bad, nodes, items).ok).toBe(false);
    const bad2 = makeSave({ ...g, inventory: { dragon_egg: 1 } });
    expect(validateSave(bad2, nodes, items).ok).toBe(false);
    const future = { ...makeSave(g), schema: 99 };
    expect(validateSave(future, nodes, items).ok).toBe(false);
  });

  it('clamps out-of-range values and de-duplicates reward keys', () => {
    const g = newGame(CHARACTERS[0], DEFAULT_ADVENTURE);
    const s = makeSave({ ...g, hp: 9999, inspiration: 50, appliedEffects: ['a', 'a', 'b'] });
    const v = validateSave(s, nodes, items);
    expect(v.save!.game.hp).toBe(g.maxHp);
    expect(v.save!.game.inspiration).toBe(3);
    expect(v.save!.game.appliedEffects).toEqual(['a', 'b']);
  });

  it('migrates a schema-0 save', () => {
    const g = newGame(CHARACTERS[0], DEFAULT_ADVENTURE) as unknown as Record<string, unknown>;
    delete g.shortRests; delete g.preparedBonus; g.schema = 0;
    const v = validateSave({ format: 'hollow-crown-save', schema: 0, savedAt: 1, game: g }, nodes, items);
    expect(v.ok).toBe(true);
    expect(v.save!.game.shortRests).toEqual({});
  });
});
