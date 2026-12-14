import React from 'react';
import { useGame, adventureOf } from '../../stores/game';
import { ABILITY_INFO } from '../../engine/abilities';
import type { AbilityKey } from '../../types';

export function ChapterSummary({ chapter, onContinue }: { chapter: number; onContinue: () => void }) {
  const g = useGame((s) => s.game)!;
  const adv = adventureOf(g);
  const ch = adv.chapters.find((c) => c.number === chapter)!;
  const results = g.languageLog.filter((r) => r.chapter === chapter);
  const byAbility = new Map<AbilityKey, { s: number; t: number; n: number }>();
  for (const r of results) {
    const a = byAbility.get(r.ability) ?? { s: 0, t: 0, n: 0 };
    a.s += r.score; a.t += r.total; a.n += 1; byAbility.set(r.ability, a);
  }
  const vocab = [...new Set(results.flatMap((r) => adv.exercises[r.exerciseId]?.vocabulary ?? []))];
  const grammar = [...new Set(results.filter((r) => r.ability === 'GRM').flatMap((r) => r.skillTags))];
  const checks = g.checks.filter((c) => g.log.some(() => true)).slice(-40);
  const open = results.filter((r) => r.provisional || r.assessment === 'teacher');
  return (
    <section className="chapter-summary">
      <h2>Chapter {chapter} complete: {ch.title}</h2>
      <div className="sum-grid">
        <div><span>Language tasks</span><strong>{results.length}</strong></div>
        <div><span>Correct answers</span><strong>{results.reduce((a, r) => a + r.score, 0)} / {results.reduce((a, r) => a + r.total, 0)}</strong></div>
        <div><span>Total XP</span><strong>{g.xp}</strong></div>
        <div><span>Checks so far</span><strong>{checks.filter((c) => c.success).length} won · {checks.filter((c) => !c.success).length} lost</strong></div>
      </div>
      <div className="skill-rows">
        {[...byAbility.entries()].map(([k, v]) => (
          <div key={k} className="skill-row"><span>{ABILITY_INFO[k].name}</span><div className="meter"><i style={{ width: `${Math.round((v.s / v.t) * 100)}%` }} /></div><b className="num">{Math.round((v.s / v.t) * 100)}%</b></div>
        ))}
      </div>
      {vocab.length > 0 && <p>Vocabulary met: {vocab.map((w) => <span key={w} className="vocab">{w}</span>)}</p>}
      {grammar.length > 0 && <p>Grammar practised: {grammar.join(', ')}</p>}
      {open.length > 0 && <p className="small muted">Writing and speaking: {open.length} response(s) — {open.filter((r) => r.provisional).length} self-assessed (provisional), awaiting teacher review.</p>}
      <p className="small muted">These figures come only from your answers. Dice results never count towards your English scores.</p>
      <button className="btn primary" onClick={onContinue} autoFocus>Begin the next chapter</button>
    </section>
  );
}
