import { describe, it, expect } from 'vitest';
import {
  addEntry, checkAchievements, completeRevisionSession, countLookup, createProfile, displayNumber, filterEntries, fromBackup, isShortExpression,
  numbered, planSession, removeEntry, review, setStatus, toBackup, toCsv, touch, buildActivity, checkTyped, SRS_DAYS, LEARNED_BOX, SESSION_GAP_MS,
} from '../src/engine/lexicon';

const DAY = 86400000;
const T0 = Date.UTC(2026, 0, 5, 10);
const base = () => createProfile('Ada', T0);
function withWords(words: [string, string][], ctx?: string) {
  let p = base();
  for (const [t, r] of words) p = addEntry(p, { term: t, translation: r, provider: 'google', context: ctx?.replace('$', t), chapter: 1, location: 'Blackhollow' }, T0).profile;
  return p;
}

describe('Lexicon entries', () => {
  it('numbers entries chronologically and renumbers after a removal', () => {
    const p = withWords([['ledger', 'гроссбух'], ['oath', 'клятва'], ['seal', 'печать']]);
    expect(numbered(p.entries).map(({ n, e }) => `${displayNumber(n)} ${e.term}`)).toEqual(['001 ledger', '002 oath', '003 seal']);
    const q = removeEntry(p, p.entries[1].id);
    expect(numbered(q.entries).map(({ n, e }) => `${n}:${e.term}`)).toEqual(['1:ledger', '2:seal']);
  });

  it('never duplicates the same word: counts the look-up and keeps a different meaning as an alternative', () => {
    let p = withWords([['bear', 'медведь']]);
    const r = addEntry(p, { term: '  Bear ', translation: 'выносить', provider: 'google' }, T0 + 1000);
    expect(r.created).toBe(false);
    p = r.profile;
    expect(p.entries).toHaveLength(1);
    expect(p.entries[0].lookups).toBe(2);
    expect(p.entries[0].alternatives).toEqual(['выносить']);
    // explicitly a separate contextual sense
    const s = addEntry(p, { term: 'bear', translation: 'выносить', asNewSense: true }, T0 + 2000);
    expect(s.created).toBe(true);
    expect(s.entry.sense).toBe(2);
    // unique collection count does not grow with senses
    expect(s.profile.stats.collectedKeys).toEqual(['bear']);
  });

  it('countLookup increases the counter of a saved word only', () => {
    let p = withWords([['oath', 'клятва']]);
    p = countLookup(p, 'OATH');
    p = countLookup(p, 'unknown');
    expect(p.entries[0].lookups).toBe(2);
    expect(p.stats.translations).toBe(2);
  });

  it('automatic saving is for short expressions, not passages', () => {
    expect(isShortExpression('take part in')).toBe(true);
    expect(isShortExpression('The captain of the watch kept a ledger of every name that passed the gate.')).toBe(false);
  });

  it('search, status filter and sorting', () => {
    let p = withWords([['ledger', 'гроссбух'], ['oath', 'клятва'], ['amber', 'янтарь']]);
    p = countLookup(countLookup(p, 'oath'), 'oath');
    expect(filterEntries(p, { q: 'клят' }).map((x) => x.e.term)).toEqual(['oath']);
    expect(filterEntries(p, { sort: 'alpha' }).map((x) => x.e.term)).toEqual(['amber', 'ledger', 'oath']);
    expect(filterEntries(p, { sort: 'lookups' })[0].e.term).toBe('oath');
    expect(filterEntries(p, { sort: 'alpha' })[0].n).toBe(3);        // the number stays the collection number
  });

  it('Learned can require revision; teacher can always set it', () => {
    const p = withWords([['oath', 'клятва']]);
    const id = p.entries[0].id;
    expect(setStatus(p, id, 'learned', 'student', { learnedRequiresRevision: true })).toBeNull();
    expect(setStatus(p, id, 'learned', 'student', { learnedRequiresRevision: false })!.entries[0].learnedVia).toBe('manual');
    expect(setStatus(p, id, 'learned', 'teacher', { learnedRequiresRevision: true })!.entries[0].learnedVia).toBe('teacher');
  });
});

describe('spaced repetition and anti-farming', () => {
  it('drilling the same word in one sitting does not advance it', () => {
    let p = withWords([['oath', 'клятва']]);
    const id = p.entries[0].id;
    p = review(p, id, true, T0);                 // due now → box 1
    expect(p.entries[0].srs.box).toBe(1);
    for (let i = 1; i < 20; i++) p = review(p, id, true, T0 + i * 1000);
    expect(p.entries[0].srs.box).toBe(1);
    expect(p.entries[0].status).toBe('learning');
    expect(p.stats.learnedByRevision).toHaveLength(0);
  });

  it('becomes Learned only after successful recalls spread over the intervals', () => {
    let p = withWords([['oath', 'клятва']]);
    const id = p.entries[0].id;
    let t = T0;
    for (let i = 0; i < LEARNED_BOX; i++) { p = review(p, id, true, t); t = p.entries[0].srs.due; }
    expect(p.entries[0].srs.box).toBe(LEARNED_BOX);
    expect(p.entries[0].status).toBe('learned');
    expect(p.entries[0].learnedVia).toBe('revision');
    expect(p.stats.learnedByRevision).toEqual(['oath']);
    expect(SRS_DAYS[1]).toBe(1);
  });

  it('a wrong answer sends the word back to the start', () => {
    let p = withWords([['oath', 'клятва']]);
    const id = p.entries[0].id;
    p = review(p, id, true, T0);
    p = review(p, id, false, T0 + 2 * DAY);
    expect(p.entries[0].srs.box).toBe(0);
    expect(p.entries[0].srs.wrong).toBe(1);
  });

  it('revision sessions count only with at least 5 different words; study sessions need a 2-hour gap', () => {
    let p = base();
    expect(completeRevisionSession(p, 4, T0).stats.revisionSessions).toBe(0);
    expect(completeRevisionSession(p, 5, T0).stats.revisionSessions).toBe(1);
    p = touch(p, T0); p = touch(p, T0 + 60000); p = touch(p, T0 + SESSION_GAP_MS + 60000);
    expect(p.stats.sessions).toBe(2);
  });
});

describe('revision activities use real entries only', () => {
  it('quiz distractors come from other saved translations; too few words → no quiz', () => {
    const few = withWords([['oath', 'клятва'], ['seal', 'печать']]);
    expect(buildActivity('quiz', few.entries, few.entries, 1)).toBeNull();
    const p = withWords([['oath', 'клятва'], ['seal', 'печать'], ['ledger', 'гроссбух'], ['amber', 'янтарь'], ['gate', 'ворота']]);
    const a = buildActivity('quiz', p.entries, p.entries, 1)!;
    const all = new Set(p.entries.map((e) => e.translation));
    for (const e of a.items) {
      expect(a.options![e.id]).toHaveLength(4);
      expect(a.options![e.id]).toContain(e.translation);
      for (const o of a.options![e.id]) expect(all.has(o)).toBe(true);
    }
  });

  it('gap-fill only where the word really appears in its context', () => {
    let p = withWords([['ledger', 'гроссбух']], 'The clerk opened the $ slowly.');
    p = addEntry(p, { term: 'oath', translation: 'клятва', context: 'No context with the word.' }, T0).profile;
    const a = buildActivity('gap', p.entries, p.entries, 1)!;
    expect(a.items.map((e) => e.term)).toEqual(['ledger']);
    expect(a.gaps![a.items[0].id]).toBe('The clerk opened the _____ slowly.');
  });

  it('scramble never shows the word unscrambled; typed answers are normalised', () => {
    const p = withWords([['ledger', 'гроссбух'], ['amber', 'янтарь']]);
    const a = buildActivity('scramble', p.entries, p.entries, 3)!;
    for (const e of a.items) expect(a.scrambled![e.id].toLowerCase()).not.toBe(e.term);
    expect(checkTyped(p.entries[0], '  Ledger ')).toBe(true);
    expect(checkTyped(p.entries[0], 'ledgers')).toBe(false);
  });

  it('a session plan is adapted to the level', () => {
    const p = withWords([['oath', 'клятва'], ['seal', 'печать'], ['ledger', 'гроссбух'], ['amber', 'янтарь'], ['gate', 'ворота'], ['witness', 'свидетель']]);
    expect(planSession(p, 'A1-A2', 1, T0)[0].kind).toBe('flash-en');
    expect(planSession(p, 'C1', 1, T0)[0].kind).toBe('spelling');
  });
});

describe('Lexicon achievements', () => {
  it('unlock once, from unique collected words, and removal does not take them back', () => {
    let p = base();
    const words = Array.from({ length: 10 }, (_, i) => `word${String.fromCharCode(97 + i)}`);
    let unlockedIds: string[] = [];
    for (const w of words) {
      p = addEntry(p, { term: w, translation: 'x' + w }, T0).profile;
      p = addEntry(p, { term: w, translation: 'x' + w }, T0).profile;     // repeated look-up: no extra credit
      const r = checkAchievements(p, T0); p = r.profile; unlockedIds = [...unlockedIds, ...r.unlocked.map((a) => a.id)];
    }
    expect(unlockedIds).toEqual(['lex_first_ink', 'lex_apprentice']);
    p = removeEntry(p, p.entries[0].id);
    expect(checkAchievements(p, T0).unlocked).toEqual([]);
    expect(p.achievements.lex_apprentice).toBe(T0);
  });
});

describe('export and backup', () => {
  it('CSV has the five required columns first, a BOM, and neutralises formulas', () => {
    let p = withWords([['oath', 'клятва']], 'He swore an $, "loudly".');
    p = addEntry(p, { term: '=HYPERLINK("x")', translation: 'bad' }, T0).profile;
    const csv = toCsv(p);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const lines = csv.slice(1).split('\r\n');
    expect(lines[0].startsWith('Number,English,Translation,Context,Learning Status')).toBe(true);
    expect(lines[1].startsWith('001,oath,клятва,"He swore an oath, ""loudly"".",Discovered')).toBe(true);
    expect(lines[2]).toContain(`"'=HYPERLINK(""x"")"`);
    expect(toCsv(p, 'learned').slice(1).split('\r\n')).toHaveLength(1);
  });

  it('backup round-trips and rejects or repairs bad files', () => {
    const p = withWords([['oath', 'клятва'], ['seal', 'печать']]);
    const r = fromBackup(JSON.parse(JSON.stringify(toBackup(p))));
    expect(r.ok && r.profile.entries.map((e) => e.term)).toEqual(['oath', 'seal']);
    expect(fromBackup({ hello: 1 }).ok).toBe(false);
    const bad = fromBackup({ format: 'hollow-crown-lexicon', version: 1, profile: { entries: [{ term: '' }, { term: 'ok', srs: { box: 99 } }, 'x'] } });
    expect(bad.ok && bad.profile.entries.map((e) => [e.term, e.srs.box])).toEqual([['ok', SRS_DAYS.length - 1]]);
  });
});
