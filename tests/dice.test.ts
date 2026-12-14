import { rollDie, rollD20, rerollKept, parseDice, rollExpr, setRandomSource, sequenceSource, diceRange, DIE_TYPES } from '../src/engine/dice';

afterEach(() => setRandomSource(null));

describe('dice', () => {
  it('rolls every die type within range and covers all faces', () => {
    for (const d of DIE_TYPES) {
      const seen = new Set<number>();
      for (let i = 0; i < d * 60; i++) {
        const v = rollDie(d);
        expect(v).toBeGreaterThanOrEqual(1);
        expect(v).toBeLessThanOrEqual(d);
        expect(Number.isInteger(v)).toBe(true);
        seen.add(v);
      }
      expect(seen.size).toBe(d);
    }
  });

  it('d20 is roughly uniform (chi-square sanity check)', () => {
    const n = 40000, counts = new Array(21).fill(0);
    for (let i = 0; i < n; i++) counts[rollDie(20)]++;
    const e = n / 20;
    const chi = counts.slice(1).reduce((s, c) => s + (c - e) ** 2 / e, 0);
    expect(chi).toBeLessThan(50); // df=19; p≈0.0001 cut-off is ~49
  });

  it('advantage keeps the higher, disadvantage the lower', () => {
    setRandomSource(sequenceSource([4, 17]));
    const a = rollD20('advantage');
    expect(a.dice).toEqual([4, 17]); expect(a.natural).toBe(17); expect(a.keptIndex).toBe(1);
    setRandomSource(sequenceSource([4, 17]));
    const d = rollD20('disadvantage');
    expect(d.natural).toBe(4); expect(d.keptIndex).toBe(0);
  });

  it('inspiration reroll replaces only the kept die', () => {
    setRandomSource(sequenceSource([3, 9, 15]));
    const a = rollD20('advantage'); // [3, 9], keeps 9
    const r = rerollKept(a);         // kept die → 15
    expect(r.dice).toEqual([3, 15]);
    expect(r.natural).toBe(15);
    expect(r.keptIndex).toBe(1);
  });

  it('parses dice expressions', () => {
    expect(parseDice('2d6+3')).toEqual({ sign: 1, count: 2, sides: 6, bonus: 3 });
    expect(parseDice('-1d4')).toEqual({ sign: -1, count: 1, sides: 4, bonus: 0 });
    expect(parseDice('d20')).toEqual({ sign: 1, count: 1, sides: 20, bonus: 0 });
    expect(parseDice('5').bonus).toBe(5);
    expect(() => parseDice('banana')).toThrow();
    expect(diceRange('2d6+1')).toEqual([3, 13]);
    expect(diceRange('-1d4')).toEqual([-4, -1]);
  });

  it('negative expressions deal damage', () => {
    setRandomSource(sequenceSource([3]));
    expect(rollExpr('-1d4').total).toBe(-3);
  });
});
