import { describe, it, expect } from 'vitest';
import { ACHIEVEMENTS, ACH_BY_ID, emptyRecord, milestonesFor, processAll, processEvent, progressOf, normalizeRecord, describe as describeAch, equipTitle, availableTitles, type AchEvent, type AchRecord } from '../src/engine/achievements';
import { deriveEvents, makeCtx, skillsPresent, failureOnlyNodes } from '../src/engine/achievementEvents';
import { newGame } from '../src/engine/state';
import { CHARACTERS, DEFAULT_ADVENTURE, ITEMS } from '../src/content';
import { LEX_DEFS } from '../src/engine/lexAchievements';

const env = { skills: skillsPresent(DEFAULT_ADVENTURE), totalLocations: DEFAULT_ADVENTURE.locations.length };
let n = 0;
const T = Date.UTC(2026, 2, 1, 9);
const q = (o: Partial<AchEvent>): AchEvent => ({ id: `e${n++}`, type: 'LANGUAGE_QUESTION_ANSWERED', at: T + n * 1000, level: 'B1-B2', skill: 'VOC', firstAttempt: true, ...o });
const run = (rec: AchRecord, evs: AchEvent[]) => processAll(rec, evs, env);

describe('catalogue', () => {
  it('has 55 core achievements with unique ids, valid rarities and CEFR descriptions', () => {
    expect(ACHIEVEMENTS).toHaveLength(55);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(55);
    for (const a of ACHIEVEMENTS) {
      expect(a.desc.length).toBeGreaterThanOrEqual(2);
      expect(a.target).toBeGreaterThan(0);
      expect(!!a.count !== !!a.measure).toBe(true);
    }
    expect(describeAch(ACH_BY_ID.on_a_roll, 'A1-A2')).toBe('Answer 10 questions correctly, one after another.');
    expect(LEX_DEFS).toHaveLength(9);
  });

  it('milestones never apply to secret or tiny achievements', () => {
    expect(milestonesFor(ACH_BY_ID.failure_door)).toEqual([]);
    expect(milestonesFor(ACH_BY_ID.first_word)).toEqual([]);
    expect(milestonesFor(ACH_BY_ID.walking_dictionary)).toEqual([25, 35, 45]);
  });
});

describe('language achievements', () => {
  it('streaks unlock On a Roll once, with one milestone notification that does not repeat, and give the reward once', () => {
    let rec = emptyRecord();
    const out1 = run(rec, Array.from({ length: 5 }, (_, i) => q({ correct: true, key: `x:${i}`, exerciseId: 'ex1' })));
    rec = out1.record;
    expect(out1.notices.filter((x) => x.achievement.id === 'on_a_roll').map((x) => x.kind)).toEqual(['progress']);
    expect(rec.unlocked.quick_learner).toBeTruthy();
    const out2 = run(rec, Array.from({ length: 5 }, (_, i) => q({ correct: true, key: `y:${i}`, exerciseId: 'ex2' })));
    rec = out2.record;
    expect(rec.unlocked.on_a_roll).toBeTruthy();
    expect(out2.rewards.map((a) => a.id)).toContain('on_a_roll');
    // a wrong answer resets the streak; a new 10-streak gives no second reward
    rec = run(rec, [q({ correct: false, key: 'z:0', exerciseId: 'ex3' })]).record;
    expect(rec.streak).toBe(0);
    const out3 = run(rec, Array.from({ length: 10 }, (_, i) => q({ correct: true, key: `w:${i}`, exerciseId: 'ex4' })));
    expect(out3.rewards).toEqual([]);
    expect(out3.notices.filter((x) => x.achievement.id === 'on_a_roll')).toEqual([]);
  });

  it('the same event (same id) is processed only once', () => {
    const e = q({ correct: true, key: 'k', skill: 'VOC', exerciseId: 'e' });
    const a = run(emptyRecord(), [e]).record;
    const b = run(a, [e]).record;
    expect(b.keys.word_collector).toEqual(['k']);
    expect(b.streak).toBe(1);
  });

  it('replaying a solved challenge adds no question progress, but fixing an old mistake counts as a correction', () => {
    let rec = run(emptyRecord(), [
      q({ correct: false, key: 'ex9:0', exerciseId: 'ex9' }),
      q({ correct: true, key: 'ex9:1', exerciseId: 'ex9' }),
      { id: 'c1', type: 'LANGUAGE_CHALLENGE_COMPLETED', at: T, exerciseId: 'ex9', skill: 'VOC', accuracy: 0.8, assessment: 'auto' },
    ]).record;
    const before = rec.keys.word_collector?.length ?? 0;
    rec = run(rec, [q({ correct: true, key: 'ex9:1', exerciseId: 'ex9', firstAttempt: false })]).record;      // replay, nothing new
    expect(rec.keys.word_collector?.length ?? 0).toBe(before);
    rec = run(rec, [q({ correct: true, key: 'ex9:0', exerciseId: 'ex9', firstAttempt: false })]).record;      // replay that fixes a mistake
    expect(rec.keys.learning_mistakes).toEqual(['ex9:0']);
  });

  it('Learning from Mistakes needs 5 different corrected items (one item cannot be farmed)', () => {
    let rec = emptyRecord();
    for (let i = 0; i < 5; i++) rec = run(rec, [{ id: `fix-same-${i}`, type: 'MISTAKE_CORRECTED', at: T, key: 'lex:oath' }]).record;
    expect(rec.unlocked.learning_mistakes).toBeUndefined();
    for (let i = 1; i < 5; i++) rec = run(rec, [{ id: `fix-${i}`, type: 'MISTAKE_CORRECTED', at: T, key: `lex:w${i}` }]).record;
    expect(rec.unlocked.learning_mistakes).toBeTruthy();
  });

  it('assisted challenges do not count for Without a Helping Hand, and statistics separate them', () => {
    const evs: AchEvent[] = Array.from({ length: 10 }, (_, i) => ({ id: `ch${i}`, type: 'LANGUAGE_CHALLENGE_COMPLETED', at: T, exerciseId: `x${i}`, skill: 'READ', accuracy: 1, assisted: i % 2 === 0, assessment: 'auto' }));
    const rec = run(emptyRecord(), evs).record;
    expect(progressOf(rec, ACH_BY_ID.helping_hand)).toBe(5);
    const r2 = run(emptyRecord(), [q({ correct: true, key: 'a', assisted: true }), q({ correct: true, key: 'b' })]).record;
    expect(r2.byLevel['B1-B2']).toMatchObject({ assisted: 1, independent: 1 });
  });

  it('Art of Precision only counts C1 challenges; a CEFR switch keeps earlier progress', () => {
    let rec = run(emptyRecord(), [{ id: 'p1', type: 'LANGUAGE_CHALLENGE_COMPLETED', at: T, exerciseId: 'a', level: 'B1-B2', accuracy: 1, skill: 'GRM', assessment: 'auto' }]);
    expect(progressOf(rec.record, ACH_BY_ID.art_precision)).toBe(0);
    rec = run(rec.record, [{ id: 'p2', type: 'LANGUAGE_CHALLENGE_COMPLETED', at: T, exerciseId: 'b', level: 'C1', accuracy: 1, skill: 'GRM', assessment: 'auto' }]);
    expect(progressOf(rec.record, ACH_BY_ID.art_precision)).toBe(1);
    expect(progressOf(rec.record, ACH_BY_ID.master_syntax)).toBe(2);
  });
});

describe('dice: probability calculated before the roll, kept apart from language', () => {
  it('Against All Odds needs a real ≤15% chance; a natural 20 is a separate achievement', () => {
    const rec = run(emptyRecord(), [
      { id: 'r1', type: 'ABILITY_CHECK_RESOLVED', at: T, success: true, probability: 0.3, natural: 20 },
      { id: 'r2', type: 'ABILITY_CHECK_RESOLVED', at: T, success: true, probability: 0.15, natural: 18 },
      { id: 'r3', type: 'ABILITY_CHECK_RESOLVED', at: T, success: false, probability: 0.95, natural: 1 },
    ]).record;
    expect(rec.unlocked.fortune_smiles).toBeTruthy();
    expect(rec.unlocked.against_odds).toBeTruthy();
    expect(rec.unlocked.humility).toBeTruthy();
    expect(rec.unlocked.not_today).toBeTruthy();
    expect(rec.byLevel).toEqual({});              // no dice result leaks into language statistics
    expect(rec.rpg).toMatchObject({ checksOk: 2, checksFail: 1, nat20: 1, nat1: 1 });
  });
});

describe('scopes and secrets', () => {
  it('adventure-scoped progress restarts with a new playthrough; learner-scoped does not', () => {
    let rec = emptyRecord();
    for (let i = 0; i < 4; i++) rec = run(rec, [{ id: `q1-${i}`, type: 'QUEST_COMPLETED', at: T, key: `q${i}`, playthrough: 'run1' }]).record;
    rec = run(rec, [{ id: 'q2-0', type: 'QUEST_COMPLETED', at: T, key: 'q0', playthrough: 'run2' }]).record;
    expect(progressOf(rec, ACH_BY_ID.not_my_quest, 'run1')).toBe(4);
    expect(progressOf(rec, ACH_BY_ID.not_my_quest, 'run2')).toBe(1);
    expect(rec.unlocked.not_my_quest).toBeUndefined();
  });

  it('Failure Is Another Door unlocks from a failure-only branch, without a progress notice (secret)', () => {
    const out = run(emptyRecord(), [{ id: 'fb1', type: 'FAILURE_BRANCH', at: T, key: 'node_x' }]);
    expect(out.record.unlocked.failure_door).toBeTruthy();
    expect(out.notices.map((x) => x.kind)).toEqual(['unlock']);
    expect(out.rewards.map((a) => a.id)).toEqual(['failure_door']);
    expect(failureOnlyNodes(DEFAULT_ADVENTURE).size).toBeGreaterThan(0);
  });

  it('titles come only from unlocked achievements', () => {
    let rec = emptyRecord();
    expect(equipTitle(rec, 'The Wordsmith').title).toBeUndefined();
    rec = run(rec, [{ id: 'rv', type: 'REVELATION', at: T, key: 'no_will' }]).record;
    expect(availableTitles(rec)).toEqual(['The Architect of Truth']);
    expect(equipTitle(rec, 'The Architect of Truth').title).toBe('The Architect of Truth');
  });

  it('stored records are repaired, and profiles are independent objects', () => {
    const r = normalizeRecord({ unlocked: { first_word: { at: 1 } }, streak: 'x', seen: 5 });
    expect(r.unlocked.first_word.at).toBe(1);
    expect(r.streak).toBe(0);
    expect(Array.isArray(r.seen)).toBe(true);
    const a = emptyRecord(); const b = emptyRecord();
    run(a, [q({ correct: true, key: 'k1' })]);
    expect(b.streak).toBe(0);
  });
});

describe('events derived from real game state', () => {
  const ctx = makeCtx(DEFAULT_ADVENTURE, ITEMS);
  const g0 = newGame(CHARACTERS[0], DEFAULT_ADVENTURE);

  it('the starting kit and starting location of a new run give no credit', () => {
    const evs = deriveEvents(null, g0, ctx);
    expect(evs.filter((e) => e.type === 'ITEM_ACQUIRED' || e.type === 'LOCATION_DISCOVERED')).toEqual([]);
  });

  it('a newly acquired item and a newly met NPC become events with stable ids', () => {
    const item = Object.keys(ITEMS).find((id) => !(id in g0.inventory))!;
    const npc = Object.keys(DEFAULT_ADVENTURE.npcs).find((x) => !g0.npcsMet.includes(x))!;
    const g1 = { ...g0, inventory: { ...g0.inventory, [item]: 1 }, npcsMet: [...g0.npcsMet, npc] };
    const evs = deriveEvents(g0, g1, ctx);
    const it1 = evs.find((e) => e.type === 'ITEM_ACQUIRED');
    expect(it1?.key).toBe(item);
    expect(evs.find((e) => e.type === 'NPC_INTERACTED')?.key).toBe(npc);
    expect(deriveEvents(g0, g1, ctx).map((e) => e.id)).toEqual(evs.map((e) => e.id));
    // the same diff processed twice changes nothing the second time
    const r1 = processAll(emptyRecord(), evs, env).record;
    const r2 = processAll(r1, deriveEvents(g0, g1, ctx), env).record;
    expect(r2.adv).toEqual(r1.adv);
  });

  it('a successful roll derived from the game uses the probability shown before the roll', () => {
    const evs = processEvent(emptyRecord(), { id: 'x', type: 'ABILITY_CHECK_RESOLVED', at: T, success: true, probability: 0.1, natural: 17 }, env);
    expect(evs.record.unlocked.against_odds).toBeTruthy();
  });
});
