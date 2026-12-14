import { DEFAULT_ADVENTURE as A, ITEMS } from '../src/content';
import { validateMinigame } from '../src/engine/minigames';
import { LADDER_WORDS } from '../src/content/adventures/hollow-crown/minigames';
it('ch1 integrity', () => {
  const errs: string[] = [];
  for (const ex of Object.values(A.exercises)) errs.push(...validateMinigame(ex.body, LADDER_WORDS).map((e) => `${ex.id}: ${e}`));
  for (const n of Object.values(A.nodes)) {
    const nx = [n.next, n.success?.next, n.failure?.next, ...(n.choices ?? []).map((c) => c.next), ...Object.values(n.tiers ?? {}).map((t) => t?.next)].filter(Boolean) as string[];
    for (const t of nx) if (t !== '$return' && !A.nodes[t]) errs.push(`${n.id} -> ${t}`);
    if (n.exercise && !A.exercises[n.exercise]) errs.push(`exercise ${n.exercise}`);
    for (const p of [...(n.present ?? []), ...(n.speaker ? [n.speaker] : [])]) if (!A.npcs[p]) errs.push(`npc ${p}`);
    const effs = [n.onEnter, n.success?.effects, n.failure?.effects, ...(n.choices ?? []).map((c) => c.effects), ...Object.values(n.tiers ?? {}).map((t) => t?.effects)];
    for (const e of effs) { if (!e) continue;
      for (const c of e.clues ?? []) if (!A.clues[c]) errs.push(`clue ${c} @${n.id}`);
      for (const r of e.rumours ?? []) if (!A.rumours?.[r]) errs.push(`rumour ${r}`);
      for (const i of e.addItems ?? []) if (!ITEMS[i.id]) errs.push(`item ${i.id}`);
      for (const q of [...(e.objectives?.add ?? []), ...(e.objectives?.complete ?? [])]) if (!A.quests[q]) errs.push(`quest ${q}`);
      for (const d of e.documents ?? []) if (!A.documents[d]) errs.push(`doc ${d}`);
      for (const m of e.meet ?? []) if (!A.npcs[m]) errs.push(`meet ${m}`);
      if (e.revelation && !A.revelations?.[e.revelation]) errs.push(`rev ${e.revelation}`);
    }
    if (!A.locations.find((l) => l.id === n.location)) errs.push(`loc ${n.location}`);
  }
  for (const ex of Object.values(A.exercises)) for (const d of ex.documents ?? []) if (!A.documents[d]) errs.push(`exdoc ${d}`);
  console.log(errs.join('\n') || 'OK');
  expect(errs).toEqual([]);
});
