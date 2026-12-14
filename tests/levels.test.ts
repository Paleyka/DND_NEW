import { describe, expect, it } from 'vitest';
import { DEFAULT_ADVENTURE as A } from '../src/content';
import { validateMinigame } from '../src/engine/minigames';
import { LADDER_WORDS } from '../src/content/adventures/hollow-crown/minigames';
import { LEVELS, resolveLevel, resolveDocument, validateLevels, isReadingChallenge, wordsIn, PASSAGE_RANGE, targetWords, arrangeOptions, mcqsOf, optionId, balancedKeyPositions, isFixedOrder, LEVEL_LABEL } from '../src/engine/levels';
import { evaluate } from '../src/engine/evaluation';
import { POOLS_BY_LEVEL } from '../src/content/pools';

const report = validateLevels(A.exercises, A.documents);

describe('CEFR levels', () => {
  it('every challenge has all three level versions and every used document has level texts', () => {
    console.log('MISSING VARIANTS:', report.missing.length, report.missing.map((m) => `${m.id}@${m.level}`).join(', '));
    console.log('MISSING DOC LEVELS:', report.missingDocs.map((m) => `${m.id}@${m.level}`).join(', ') || 'none');
    expect(report.missing).toEqual([]);
    expect(report.missingDocs).toEqual([]);
  });
  it('structural rules: 2 reading items, same format, valid keys, same hidden-objective flag', () => {
    console.log(report.problems.join('\n') || 'no problems');
    expect(report.problems).toEqual([]);
  });
  it('every mini-game is solvable at every level', () => {
    const errs: string[] = [];
    for (const ex of Object.values(A.exercises)) for (const l of LEVELS) {
      const r = resolveLevel(ex, l); if (r.missing) continue;
      errs.push(...validateMinigame(r.ex.body, LADDER_WORDS).map((e) => `${ex.id}@${l}: ${e}`));
    }
    console.log(errs.join('\n') || 'all solvable');
    expect(errs).toEqual([]);
  });
  it('reading passages fall in the level word ranges', () => {
    const out: string[] = [];
    for (const ex of Object.values(A.exercises)) {
      if (!ex.documents?.length || !isReadingChallenge(ex)) continue;
      for (const l of LEVELS) {
        const r = resolveLevel(ex, l); if (r.missing) continue;
        const n = (r.ex.documents ?? []).reduce((s, d) => s + wordsIn(resolveDocument(A.documents[d], l).body), 0);
        const [lo, hi] = PASSAGE_RANGE[l];
        out.push(`${ex.id}@${LEVEL_LABEL[l]}: ${n} words ${n >= lo && n <= hi ? 'OK' : `OUT OF RANGE ${lo}-${hi}`}`);
      }
    }
    console.log(out.join('\n'));
    expect(out.filter((x) => x.includes('OUT OF RANGE'))).toEqual([]);
  });
  it('vocabulary banks do not reuse target words across levels of the same challenge', () => {
    const clashes: string[] = [];
    for (const ex of Object.values(A.exercises)) {
      if (LEVELS.some((l) => resolveLevel(ex, l).missing)) continue;
      const sets = LEVELS.map((l) => new Set(targetWords(resolveLevel(ex, l).ex)));
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) for (const w of sets[i]) if (sets[j].has(w)) clashes.push(`${ex.id}: “${w}” in ${LEVELS[i]} and ${LEVELS[j]}`);
    }
    console.log(clashes.join('\n') || 'no shared target words');
    expect(clashes).toEqual([]);
  });
  it('answer shuffling is balanced, stable and evaluated by id', () => {
    const counts = [0, 0, 0, 0]; let authored = [0, 0, 0, 0]; let maxRun = 0; let n = 0;
    for (let seed = 1; seed <= 20; seed++) for (const ex of Object.values(A.exercises)) for (const l of LEVELS) {
      const qs = mcqsOf(resolveLevel(ex, l).ex).filter((q) => !isFixedOrder(q) && q.options.length === 4 && !Array.isArray(q.answer));
      if (!qs.length) continue;
      const ord = arrangeOptions(qs, seed * 7919 + ex.id.length);
      let run = 0; let prev = -1;
      qs.forEach((q, i) => { const pos = ord[i].indexOf(q.answer as number); counts[pos]++; run = pos === prev ? run + 1 : 1; prev = pos; maxRun = Math.max(maxRun, run); if (seed === 1) authored[q.answer as number]++; n++; });
      // same seed → same order (save/load)
      expect(arrangeOptions(qs, seed * 7919 + ex.id.length)).toEqual(ord);
    }
    for (const l of LEVELS) for (const pool of Object.values(POOLS_BY_LEVEL[l])) for (const q of pool ?? []) if (q.options.length === 4) authored[q.answer] += 0;
    const pct = (c: number[]) => c.map((x, i) => `${'ABCD'[i]} ${(100 * x / c.reduce((a, b) => a + b, 0)).toFixed(1)}%`).join(' · ');
    console.log(`Authored key positions (before shuffle): ${pct(authored)}`);
    console.log(`Displayed key positions over ${n} question-displays (20 seeds): ${pct(counts)}; longest same-letter run inside one challenge: ${maxRun}`);
    expect(Math.max(...counts) / Math.min(...counts)).toBeLessThan(1.25);
    expect(maxRun).toBe(1);
    expect(balancedKeyPositions(8, 3).every((p, i, a) => i === 0 || p !== a[i - 1])).toBe(true);
    // id-based evaluation is independent of display order
    const q = { prompt: 'x', options: ['a', 'b', 'c', 'd'], answer: 2, explanation: '' };
    expect(evaluate({ type: 'mcq', questions: [q] }, { type: 'mcq', picks: [optionId('c')] }).score).toBe(1);
    expect(evaluate({ type: 'mcq', questions: [q] }, { type: 'mcq', picks: [optionId('a')] }).score).toBe(0);
  });
  it('combat pools exist at every level with valid items', () => {
    for (const l of LEVELS) for (const [k, pool] of Object.entries(POOLS_BY_LEVEL[l])) {
      expect(pool!.length, `${l} ${k}`).toBeGreaterThanOrEqual(6);
      for (const q of pool!) { expect(q.options.length).toBe(4); expect(new Set(q.options).size).toBe(4); }
    }
  });
});
