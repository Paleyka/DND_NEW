import { singleChance, successChance, requiredRoll, resolveMode, withMode } from '../src/engine/probability';

describe('probability engine', () => {
  it('matches the worked example: DC 15, +6', () => {
    expect(requiredRoll(15, 6)).toBe(9);
    expect(successChance(15, 6, 'normal')).toBeCloseTo(0.6, 10);
    expect(successChance(15, 6, 'advantage')).toBeCloseTo(0.84, 10);
    expect(successChance(15, 6, 'disadvantage')).toBeCloseTo(0.36, 10);
  });

  it('agrees with exhaustive enumeration of a d20 for every DC and bonus', () => {
    for (let dc = 1; dc <= 35; dc++) {
      for (let b = -5; b <= 20; b++) {
        let hits = 0, adv = 0, dis = 0;
        for (let x = 1; x <= 20; x++) {
          if (x + b >= dc) hits++;
          for (let y = 1; y <= 20; y++) {
            if (Math.max(x, y) + b >= dc) adv++;
            if (Math.min(x, y) + b >= dc) dis++;
          }
        }
        expect(singleChance(dc, b)).toBeCloseTo(hits / 20, 10);
        expect(successChance(dc, b, 'advantage')).toBeCloseTo(adv / 400, 10);
        expect(successChance(dc, b, 'disadvantage')).toBeCloseTo(dis / 400, 10);
      }
    }
  });

  it('clamps to 0 and 1 for ordinary checks', () => {
    expect(singleChance(30, 0)).toBe(0);
    expect(singleChance(2, 10)).toBe(1);
  });

  it('accounts for automatic natural 1 / natural 20 on attack rolls', () => {
    expect(singleChance(30, 0, { autoNaturals: true })).toBeCloseTo(0.05);
    expect(singleChance(2, 10, { autoNaturals: true })).toBeCloseTo(0.95);
    // enumeration with auto naturals
    for (let ac = 5; ac <= 25; ac++) for (let b = 0; b <= 10; b++) {
      let hits = 0;
      for (let x = 1; x <= 20; x++) if (x === 20 || (x !== 1 && x + b >= ac)) hits++;
      expect(singleChance(ac, b, { autoNaturals: true })).toBeCloseTo(hits / 20, 10);
    }
  });

  it('advantage and disadvantage cancel and never stack', () => {
    expect(resolveMode(1, 0)).toBe('advantage');
    expect(resolveMode(3, 0)).toBe('advantage');
    expect(resolveMode(0, 2)).toBe('disadvantage');
    expect(resolveMode(2, 1)).toBe('normal');
    expect(resolveMode(0, 0)).toBe('normal');
    expect(withMode(0.5, 'normal')).toBe(0.5);
  });
});

import { tierChances } from '../src/engine/probability';
describe('tier chances', () => {
  it('sum to 1 and agree with successChance', () => {
    for (const mode of ['normal', 'advantage', 'disadvantage'] as const) for (let dc = 5; dc <= 25; dc++) for (let b = -2; b <= 10; b++) {
      const t = tierChances(dc, b, mode);
      const sum = Object.values(t).reduce((a, x) => a + x, 0);
      expect(sum).toBeCloseTo(1, 10);
      expect(t.critical + t.success).toBeCloseTo(successChance(dc, b, mode), 10);
    }
  });
  it('worked example: DC 15, +4, normal roll', () => {
    const t = tierChances(15, 4, 'normal');
    // naturals 16-20 → total ≥ 20 critical (5); 11-15 success (5); 8-10 partial (3); 4-7 failure (4); 1-3 complication (nat1 + totals 5..7 ≤ 7) (3)
    expect(t.critical).toBeCloseTo(5 / 20); expect(t.success).toBeCloseTo(5 / 20); expect(t.partial).toBeCloseTo(3 / 20);
    expect(t.failure).toBeCloseTo(4 / 20); expect(t.complication).toBeCloseTo(3 / 20);
  });
});
