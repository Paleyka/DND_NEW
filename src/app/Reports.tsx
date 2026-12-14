import React, { useState } from 'react';
import { useGame, adventureOf } from '../stores/game';
import { ABILITY_INFO } from '../engine/abilities';
import { ABILITY_KEYS, type GameState } from '../types';
import { pct } from '../engine/probability';
import { isMinigame } from '../engine/minigames';
import { localize } from '../engine/narrative';

/** Results as CSV text for a gradebook. Shown in a text box to copy (downloads are not available in every host). */
export function resultsCsv(g: GameState): string {
  const adv = adventureOf(g);
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['student_character', 'exercise_id', 'title', 'type', 'ability', 'chapter', 'score', 'total', 'accuracy', 'assisted', 'hints_used', 'attempt', 'seconds', 'assessment', 'provisional'];
  const rows = g.languageLog.map((r) => {
    const ex = adv.exercises[r.exerciseId];
    return [g.character.name, r.exerciseId, ex?.title ?? ex?.narrativeFrame ?? '', ex?.body.type ?? '', r.ability, r.chapter, r.score, r.total, Math.round(r.accuracy * 100), r.assisted ? 'yes' : 'no', r.hintsUsed ?? 0, r.attempt ?? 1, r.secondsTaken ?? '', r.assessment ?? 'auto', r.provisional ? 'yes' : 'no'].map(q).join(',');
  });
  return [head.join(','), ...rows].join('\n');
}

function CsvExport({ g }: { g: GameState }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const csv = resultsCsv(g);
  return (
    <details className="csv" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary>Export results (CSV)</summary>
      <p className="small muted">Copy this into a spreadsheet. One row per task; “assisted” marks hints, scrolls or companion help.</p>
      <textarea className="mono" rows={6} readOnly value={csv} aria-label="Results as CSV" onFocus={(e) => e.currentTarget.select()} />
      <button className="btn small" onClick={async () => { try { await navigator.clipboard.writeText(csv); setCopied(true); } catch { setCopied(false); } }}>{copied ? 'Copied' : 'Copy to clipboard'}</button>
    </details>
  );
}

function minutes(g: GameState) {
  const end = g.completedAt ?? g.updatedAt;
  return Math.max(1, Math.round((end - g.startedAt) / 60000));
}

export function AdventureReport({ g }: { g: GameState }) {
  const adv = adventureOf(g);
  const ending = g.ending ? adv.endings[g.ending] : undefined;
  const ok = g.checks.filter((c) => c.success).length;
  const saves = g.checks.filter((c) => c.breakdown.kind === 'save');
  const n20 = g.checks.filter((c) => c.nat20).length;
  const n1 = g.checks.filter((c) => c.nat1).length;
  const avgChance = g.checks.length ? g.checks.reduce((a, c) => a + Math.min(1, Math.max(0, (21 - c.breakdown.dc + c.breakdown.total) / 20)), 0) / g.checks.length : 0;
  return (
    <section className="panel report">
      <h2>Adventure report</h2>
      <p className="muted small">What happened in the world. Dice decided much of this; none of it measures your English.</p>
      <div className="sum-grid">
        <div><span>Character</span><strong>{g.character.name}</strong></div>
        <div><span>Ending</span><strong>{ending?.title ?? 'In progress'}</strong></div>
        <div><span>Chapter reached</span><strong>{g.chapter} / {adv.chapters.length}</strong></div>
        <div><span>Time played</span><strong>~{minutes(g)} min</strong></div>
        <div><span>XP · Gold</span><strong>{g.xp} · {g.gold}</strong></div>
        <div><span>Checks won</span><strong>{ok} / {g.checks.length}</strong></div>
        <div><span>Saving throws won</span><strong>{saves.filter((c) => c.success).length} / {saves.length}</strong></div>
        <div><span>Natural 20s · 1s</span><strong>{n20} · {n1}</strong></div>
        <div><span>Average chance shown</span><strong>{pct(avgChance)}</strong></div>
        <div><span>Foes overcome</span><strong>{g.combatsWon.length}</strong></div>
        <div><span>Clues found</span><strong>{g.clues.length} / {Object.keys(adv.clues).length}</strong></div>
        <div><span>Places discovered</span><strong>{g.locationsDiscovered.length}</strong></div>
      </div>
      <h3>Key decisions</h3>
      <ol className="decisions">{g.decisions.map((d, i) => <li key={i}><span className="muted small">Ch. {d.chapter}</span> {localize(d.text)}</li>)}</ol>
      <h3>Allies</h3>
      <p>{Object.entries(g.trust).filter(([, v]) => v > 0).map(([k, v]) => `${adv.npcs[k]?.name ?? k} (trust ${v})`).join(' · ') || 'No close allies yet.'}</p>
    </section>
  );
}

export function LanguageReport({ g }: { g: GameState }) {
  const adv = adventureOf(g);
  const log = g.languageLog;
  const by = ABILITY_KEYS.map((k) => {
    const rs = log.filter((r) => r.ability === k && !r.provisional);
    const s = rs.reduce((a, r) => a + r.score, 0), t = rs.reduce((a, r) => a + r.total, 0);
    return { k, n: rs.length, s, t, acc: t ? s / t : null };
  });
  const missed = log.flatMap((r) => r.items.filter((i) => !i.correct).map((i) => ({ ...i, ex: r.exerciseId })));
  const tagMiss = new Map<string, number>();
  for (const r of log) for (const i of r.items) if (!i.correct) for (const t of r.skillTags) tagMiss.set(t, (tagMiss.get(t) ?? 0) + 1);
  const weak = [...tagMiss.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const vocab = [...new Set(log.flatMap((r) => adv.exercises[r.exerciseId]?.vocabulary ?? []))];
  const open = log.filter((r) => r.assessment && r.assessment !== 'auto');
  const auto = log.filter((r) => !r.provisional);
  const acc = (rs: typeof log) => { const t = rs.reduce((x, r) => x + r.total, 0); return t ? pct(rs.reduce((x, r) => x + r.score, 0) / t) : '—'; };
  const independent = auto.filter((r) => !r.assisted);
  const assisted = auto.filter((r) => r.assisted);
  const firstTry = auto.filter((r) => (r.attempt ?? 1) === 1);
  const puzzles = log.filter((r) => isMinigame(adv.exercises[r.exerciseId]?.body.type ?? ''));
  return (
    <section className="panel report">
      <h2>Language report</h2>
      <p className="muted small">Built only from your answers. Lucky or unlucky dice never change these numbers. Self-assessed writing and speaking are marked provisional until a teacher reviews them. Speaking tasks typed as text are reported as written responses — this game cannot judge pronunciation.</p>
      <div className="sum-grid">
        <div><span>Language tasks</span><strong>{log.length}</strong></div>
        <div><span>Overall accuracy</span><strong>{(() => { const a = log.filter((r) => !r.provisional); const t = a.reduce((x, r) => x + r.total, 0); return t ? pct(a.reduce((x, r) => x + r.score, 0) / t) : '—'; })()}</strong></div>
        <div><span>Perfect answers</span><strong>{log.filter((r) => r.accuracy === 1).length}</strong></div>
        <div><span>Open responses</span><strong>{open.length}</strong></div>
        <div><span>Independent work</span><strong>{acc(independent)}</strong><em className="small muted">{independent.length} tasks, no hints</em></div>
        <div><span>With help</span><strong>{acc(assisted)}</strong><em className="small muted">{assisted.length} tasks used hints, scrolls or a companion</em></div>
        <div><span>First attempts</span><strong>{acc(firstTry)}</strong><em className="small muted">{firstTry.length} tasks</em></div>
        <div><span>Puzzles solved</span><strong>{puzzles.filter((r) => r.accuracy >= 0.99).length} / {puzzles.length}</strong></div>
      </div>
      <p className="small muted">“With help” is not a penalty: it shows where support was needed. Retries are allowed; the report keeps the first attempt separate so teachers can see both.</p>
      <div className="skill-rows">
        {by.map((b) => (
          <div key={b.k} className="skill-row"><span>{ABILITY_INFO[b.k].name}</span>
            <div className="meter"><i style={{ width: `${Math.round((b.acc ?? 0) * 100)}%` }} /></div>
            <b className="num">{b.acc === null ? '—' : `${Math.round(b.acc * 100)}%`}</b><span className="muted small">{b.n} task{b.n === 1 ? '' : 's'} · mastery {g.mastery[b.k]}</span></div>
        ))}
      </div>
      {weak.length > 0 && <><h3>Worth practising</h3><ul>{weak.map(([t, n]) => <li key={t}>{t} <span className="muted small">({n} missed)</span></li>)}</ul></>}
      {vocab.length > 0 && <><h3>Vocabulary met</h3><p>{vocab.map((w) => <span key={w} className="vocab">{w}</span>)}</p></>}
      {missed.length > 0 && (
        <details><summary>Answers to review ({missed.length})</summary>
          <ul className="small">{missed.slice(0, 40).map((m, i) => <li key={i}><b>{m.prompt}</b> — you: “{m.given || '—'}”; expected: “{m.expected}”</li>)}</ul>
        </details>
      )}
      <CsvExport g={g} />
      {open.length > 0 && <><h3>Writing and speaking</h3><ul className="small">{open.map((r) => <li key={r.exerciseId + r.at}>{adv.exercises[r.exerciseId]?.narrativeFrame ?? r.exerciseId}: {r.score}/{r.total} — {r.assessment === 'teacher' ? 'teacher assessed' : r.provisional ? 'self-assessed (provisional)' : r.assessment}</li>)}</ul></>}
    </section>
  );
}

export function ReportScreen() {
  const st = useGame();
  const [tab, setTab] = useState<'adv' | 'lang'>('adv');
  const g = st.game;
  if (!g) return <main className="page-screen"><div className="prose-col"><p>No adventure to report on yet.</p><button className="btn" onClick={() => st.go('title')}>Back</button></div></main>;
  return (
    <main className="page-screen">
      <div className="wide-col">
        <h1>Reports — {g.character.name}</h1>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'adv'} className={tab === 'adv' ? 'on' : ''} onClick={() => setTab('adv')}>Adventure</button>
          <button role="tab" aria-selected={tab === 'lang'} className={tab === 'lang' ? 'on' : ''} onClick={() => setTab('lang')}>Language</button>
        </div>
        {tab === 'adv' ? <AdventureReport g={g} /> : <LanguageReport g={g} />}
        <div className="row gap wrap">
          <button className="btn primary" onClick={() => st.go(g.ending ? 'ending' : 'game')}>Back</button>
          <button className="btn" onClick={() => st.go('achievements')}>Achievements</button>
          {g.ending && <button className="btn ghost" onClick={() => st.go('select')}>Play again with another character</button>}
        </div>
      </div>
    </main>
  );
}

export function ArchiveScreen() {
  const st = useGame();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <main className="page-screen">
      <div className="wide-col">
        <h1>Completed adventures</h1>
        {st.completed.length === 0 && <p>None yet.</p>}
        <ul className="people">
          {st.completed.map((s, i) => {
            const adv = adventureOf(s.game);
            return (
              <li key={i}>
                <div style={{ flex: 1 }}>
                  <b>{s.game.character.name}</b> — {adv.endings[s.game.ending ?? '']?.title ?? '?'} <span className="muted small">{new Date(s.savedAt).toLocaleDateString()}</span>
                  <div><button className="link" onClick={() => setOpen(open === i ? null : i)}>{open === i ? 'Hide reports' : 'Show reports'}</button></div>
                  {open === i && <><AdventureReport g={s.game} /><LanguageReport g={s.game} /></>}
                </div>
              </li>
            );
          })}
        </ul>
        <button className="btn primary" onClick={() => st.go('title')}>Back</button>
      </div>
    </main>
  );
}
