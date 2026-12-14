import { DEFAULT_ADVENTURE as A, ITEMS, ENEMIES, SPELLS, CHARACTERS, DEFS } from '../src/content';
import { applyEffects, newGame } from '../src/engine/state';
import { evalCond } from '../src/engine/checks';
import { startCombat, enemyTurn, playerAC } from '../src/engine/combat';
import { setRandomSource, sequenceSource } from '../src/engine/dice';
import type { Effects, GameState, Outcome, SceneNode } from '../src/types';

const nextsOf = (n: SceneNode): string[] => {
  const out: (string | undefined)[] = [n.next, n.success?.next, n.failure?.next, n.save?.success.next, n.save?.failure.next];
  for (const c of n.choices ?? []) out.push(c.next);
  for (const t of Object.values(n.tiers ?? {})) out.push(t?.next);
  if (n.combat) out.push(n.combat.win.next, n.combat.lose?.next, n.combat.escape?.next, n.combat.parley?.next, n.combat.alternative.success.next, n.combat.alternative.failure.next);
  return out.filter((x): x is string => !!x);
};
const effectsOf = (n: SceneNode): (Effects | undefined)[] => [n.onEnter, n.success?.effects, n.failure?.effects, n.save?.success.effects, n.save?.failure.effects, ...(n.choices ?? []).map((c) => c.effects),
  n.combat?.win.effects, n.combat?.parley?.effects, n.combat?.escape?.effects, n.combat?.alternative.success.effects, n.combat?.alternative.failure.effects,
  ...Object.values(n.tiers ?? {}).map((t) => t?.effects)];

describe('adventure content integrity', () => {
  const nodes = Object.values(A.nodes);

  it('every link points to an existing scene', () => {
    for (const n of nodes) for (const t of nextsOf(n)) if (t !== '$return') expect(A.nodes[t], `${n.id} → ${t}`).toBeTruthy();
  });
  it('every scene is reachable from the start (or from a map side trip)', () => {
    const seen = new Set<string>();
    const queue = [A.start, ...A.locations.map((l) => l.sideNode).filter((x): x is string => !!x),
      ...Object.values(A.encounters ?? {}).flatMap((t) => t.entries.map((e) => e.node))];
    while (queue.length) {
      const id = queue.pop()!;
      if (seen.has(id) || !A.nodes[id]) continue;
      seen.add(id);
      const n = A.nodes[id];
      queue.push(...nextsOf(n), ...(n.spellOptions ?? []).flatMap((o) => [o.outcome.next, o.failure.next]).filter((x): x is string => !!x));
    }
    const unreachable = nodes.map((n) => n.id).filter((id) => !seen.has(id));
    expect(unreachable).toEqual([]);
  });
  it('side trips return', () => {
    for (const n of nodes.filter((x) => x.side)) expect(nextsOf(n)).toContain('$return');
  });
  it('every referenced exercise, item, clue, document, npc, location and quest exists', () => {
    for (const n of nodes) {
      for (const e of [n.exercise, n.save?.recovery, n.combat?.alternative.exercise]) if (e) expect(A.exercises[e], `${n.id}: ${e}`).toBeTruthy();
      if (n.combat) expect(ENEMIES[n.combat.enemy]).toBeTruthy();
      if (n.speaker) expect(A.npcs[n.speaker], n.speaker).toBeTruthy();
      for (const p of n.present ?? []) expect(A.npcs[p], p).toBeTruthy();
      if (n.shop) expect(A.shops?.[n.shop], n.shop).toBeTruthy();
      if (n.ending) expect(A.endings[n.ending]).toBeTruthy();
      expect(A.locations.find((l) => l.id === n.location), n.location).toBeTruthy();
      for (const eff of effectsOf(n)) {
        if (!eff) continue;
        for (const i of [...(eff.addItems ?? []), ...(eff.removeItems ?? [])]) expect(ITEMS[i.id], i.id).toBeTruthy();
        for (const c of eff.clues ?? []) expect(A.clues[c], c).toBeTruthy();
        for (const d of eff.documents ?? []) expect(A.documents[d], d).toBeTruthy();
        for (const m of eff.meet ?? []) expect(A.npcs[m], m).toBeTruthy();
        for (const q of [...(eff.objectives?.add ?? []), ...(eff.objectives?.complete ?? [])]) expect(A.quests[q], q).toBeTruthy();
        for (const c of eff.addConditions ?? []) expect(DEFS.conditions[c], c).toBeTruthy();
        for (const r of eff.rumours ?? []) expect(A.rumours?.[r], r).toBeTruthy();
        for (const r of eff.reputation ?? []) expect(A.factions?.[r.faction], r.faction).toBeTruthy();
        if (eff.revelation) expect(A.revelations?.[eff.revelation], eff.revelation).toBeTruthy();
      }
    }
    for (const ex of Object.values(A.exercises)) for (const d of ex.documents ?? []) expect(A.documents[d], d).toBeTruthy();
    for (const c of CHARACTERS) { for (const s of c.spells) expect(SPELLS[s], s).toBeTruthy(); for (const i of c.startingItems) expect(ITEMS[i.id]).toBeTruthy(); }
  });
  it('multiple-choice answers are valid indices', () => {
    for (const ex of Object.values(A.exercises)) {
      const bodies = [ex.body, ...Object.values(ex.variants ?? {}).map((v) => v?.body).filter(Boolean)];
      for (const b of bodies) if (b && b.type === 'mcq') for (const q of b.questions) {
        const ans = Array.isArray(q.answer) ? q.answer : [q.answer];
        for (const a of ans) expect(a < q.options.length && a >= 0, `${ex.id}: ${q.prompt}`).toBe(true);
      }
      if (ex.body.type === 'error') for (const it of ex.body.items) expect(it.errorIndex < it.sentence.split(' ').length).toBe(true);
    }
  });
  it('has five chapters and at least three distinct endings reachable by graph', () => {
    expect(A.chapters).toHaveLength(5);
    const seen = new Set<string>([A.start]);
    const q = [A.start];
    while (q.length) for (const t of nextsOf(A.nodes[q.shift()!])) if (t !== '$return' && !seen.has(t)) { seen.add(t); q.push(t); }
    const endings = new Set(nodes.filter((n) => n.ending && seen.has(n.id)).map((n) => n.ending));
    expect(endings.size).toBeGreaterThanOrEqual(3);
    for (const ch of A.chapters) expect(seen.has(ch.start)).toBe(true);
  });
});

/**
 * QA: play the whole adventure with every roll failing and every exercise at 0%.
 * The adventure must still reach an ending and deliver the essential clues.
 */
describe('unlucky playthrough (fail-forward)', () => {
  function play(pickChoice: (n: SceneNode, avail: string[]) => string, combat: 'alt' | 'escape' = 'alt') {
    let g: GameState = newGame(CHARACTERS[1], A);
    let id = A.start;
    const visits: Record<string, number> = {};
    const apply = (e?: Effects, k?: string) => { g = applyEffects(g, e, DEFS, k).state; if (g.hp <= 0) g.hp = 1; };
    const take = (o: Outcome | undefined, k: string) => { apply(o?.effects, k); return o?.next; };
    for (let step = 0; step < 300; step++) {
      const n = A.nodes[id];
      visits[id] = (visits[id] ?? 0) + 1;
      apply(n.onEnter, `${id}:enter`);
      if (n.ending) return { g, ending: n.ending, id };
      let next: string | undefined;
      if (n.check) next = take(n.failure, `${id}:f`);
      else if (n.save) next = take(n.save.failure, `${id}:f`);
      else if (n.combat) next = combat === 'alt' ? take(n.combat.alternative.failure, `${id}:f`) : take(n.combat.escape ?? n.combat.alternative.failure, `${id}:e`);
      else if (n.choices) {
        const all = n.choices.filter((c) => evalCond(c.when, g));
        expect(all.length, `no choices at ${id}`).toBeGreaterThan(0);
        // hubs: a real player does not repeat the same visit forever
        const fresh = all.filter((c) => !visits[c.next]);
        const avail = fresh.length ? fresh : all;
        const cid = pickChoice(n, avail.map((c) => c.id));
        const c = avail.find((x) => x.id === cid) ?? avail[0];
        apply(c.effects, `${id}:c:${c.id}`);
        next = c.next;
      } else next = n.success?.next ?? n.next;
      expect(next, `dead end at ${id}`).toBeTruthy();
      id = next === '$return' ? 'c1_choose' : next!;
    }
    throw new Error('Playthrough did not finish');
  }

  it('reaches an ending choosing the first option, and still learns the essentials', () => {
    const r = play((_n, a) => a.find((x) => !['leave', 'rest'].includes(x)) ? a.filter((x) => !['maud', 'ilsa', 'room', 'cloak', 'clock', 'ledger'].includes(x) || true)[0] : a[0]);
    expect(r.ending).toBeTruthy();
    for (const c of ['letter_main', 'lanterns', 'bells_protect', 'release_words', 'crown_fire']) expect(r.g.clues, c).toContain(c);
  });

  it('can still break the curse (best ending path) even when every check fails until the plea', () => {
    // even unlucky players can reach the ritual: the bell-tongue is granted on alternative failure
    const r = play((n, a) => {
      if (n.id === 'c1_choose') return a.includes('leave') ? 'leave' : a[0];
      if (n.id === 'c5_decide' || n.id === 'c5_refused') return a.includes('release') ? 'release' : a.includes('agreement') ? 'agreement' : a[0];
      return a[0];
    });
    expect(r.g.inventory.bell_tongue).toBe(1);
    expect(Object.keys(A.endings)).toContain(r.ending);
  });

  it('escaping every fight never blocks progress', () => {
    const r = play((n, a) => (n.id === 'c1_choose' ? (a.includes('leave') ? 'leave' : a[0]) : a[a.length - 1] === 'claim' ? 'destroy' : a[0]), 'escape');
    expect(r.ending).toBeTruthy();
  });
});

describe('combat engine', () => {
  afterEach(() => setRandomSource(null));
  it('enemy follows its pattern, telegraphs, and defend halves damage', () => {
    const g = newGame(CHARACTERS[2], A);
    const wisp = ENEMIES.lantern_wisp;
    let c = startCombat(wisp, 'c2_combat');
    setRandomSource(sequenceSource([19, 6]));
    let t = enemyTurn(g, c, wisp, DEFS);
    expect(t.attack.name).toBe('Beckoning Glow');
    expect(t.hit).toBe(true);
    expect(t.damage).toBe(6);
    c = t.combat;
    c.defending = true;
    setRandomSource(sequenceSource([19, 6]));
    t = enemyTurn(g, c, wisp, DEFS);
    expect(t.damage).toBe(3);
    expect(t.lines.some((l) => l.startsWith('⚠'))).toBe(true); // flare telegraphed next
    expect(t.combat.defending).toBe(false);
  });
  it('natural 1 always misses; ward and armour raise AC', () => {
    const g = newGame(CHARACTERS[2], A);
    g.equipped = ['warden_mail'];
    const king = ENEMIES.hollow_king;
    const c = { ...startCombat(king, 'x'), playerWard: { ac: 3, rounds: 1 } };
    expect(playerAC(g, c, DEFS)).toBe(15 + 1 + 3);
    setRandomSource(sequenceSource([1]));
    expect(enemyTurn(g, c, king, DEFS).hit).toBe(false);
  });
});
