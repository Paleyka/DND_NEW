import React, { useMemo, useState } from 'react';
import { useGame } from '../../stores/game';
import { useAchievements } from '../../stores/achievements';
import { useLexicon } from '../../stores/lexicon';
import {
  ACHIEVEMENTS, CATEGORY_LABEL, RARITY_ORDER, availableTitles, closest, describe, progressOf,
  type AchDef, type AchRecord, type Category, type Rarity,
} from '../../engine/achievements';
import { LEX_DEFS, lexProgress } from '../../engine/lexAchievements';
import { ACH_ART, type ArtSize } from '../../content/achievement_art';
import type { Cefr } from '../../types';

const RARITY_LABEL: Record<Rarity, string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };
const ALL_DEFS = [...ACHIEVEMENTS, ...LEX_DEFS];

// ── icon: supplied artwork when imported, otherwise a labelled placeholder frame ──
const GLYPH: Record<Category, React.ReactNode> = {
  language: <path d="M14 20c6-3 12-3 18 0v24c-6-3-12-3-18 0zM50 20c-6-3-12-3-18 0v24c6-3 12-3 18 0z" />,
  puzzles: <><circle cx="24" cy="32" r="8" /><path d="M32 32h20M44 32v7M50 32v5" /></>,
  exploration: <><circle cx="32" cy="32" r="16" /><path d="M32 18l5 14-5 14-5-14z" /></>,
  fortune: <path d="M32 14l16 9v18l-16 9-16-9V23zM16 23l16 9 16-9M32 32v18" />,
  inventory: <path d="M20 26l6-8h12l6 8-12 20zM20 26h24M28 18l4 8 4-8" />,
  narrative: <path d="M20 16h22a4 4 0 014 4v28H24a4 4 0 01-4-4zM26 24h14M26 30h14M26 36h10" />,
  lexicon: <path d="M44 14c-10 4-18 14-22 30l-4 6M22 44c8-2 14-6 18-12" />,
};

function artFor(id: string | null, size: ArtSize, badge?: 'secret' | Rarity): string | undefined {
  if (badge) { const b = ACH_ART.badges[badge]; return b?.[size] ?? b?.[256] ?? b?.[128] ?? b?.[64]; }
  if (!id) return undefined;
  const i = ACH_ART.icons[id]; return i?.[size] ?? i?.[256] ?? i?.[128] ?? i?.[64];
}

export function AchIcon({ a, size, locked, hidden }: { a: AchDef; size: ArtSize; locked?: boolean; hidden?: boolean }) {
  const [broken, setBroken] = useState(false);
  const src = hidden ? artFor(null, size, 'secret') : artFor(a.id, size);
  const px = size === 64 ? 56 : size === 128 ? 104 : 200;
  const cls = `ach-icon r-${hidden ? 'secret' : a.rarity} ${locked ? 'locked' : 'unlocked'}`;
  if (src && !broken) return <span className={cls} style={{ width: px, height: px }}><img src={src} alt="" width={px} height={px} loading="lazy" onError={() => setBroken(true)} /></span>;
  return (
    <span className={`${cls} placeholder`} style={{ width: px, height: px }} title="Placeholder frame — the supplied achievement art pack has no illustration for this one">
      <svg viewBox="0 0 64 64" width={px} height={px} aria-hidden="true">
        <rect x="3" y="3" width="58" height="58" rx="6" className="frame" />
        <g className="glyph">{hidden ? <><rect x="22" y="30" width="20" height="16" rx="2" /><path d="M26 30v-5a6 6 0 0112 0v5" /></> : GLYPH[a.category]}</g>
      </svg>
    </span>
  );
}

export function RarityTag({ r, hidden }: { r: Rarity; hidden?: boolean }) {
  const badge = artFor(null, 64, hidden ? 'secret' : r);
  return <span className={`rarity-tag r-${hidden ? 'secret' : r}`}>{badge && <img src={badge} alt="" width={18} height={18} />}{hidden ? 'Secret' : RARITY_LABEL[r]}</span>;
}

function useLevel(): Cefr { return useGame((s) => s.teacher.cefr); }
function playthrough(): string | undefined { const g = useGame.getState().game; return g ? String(g.startedAt) : undefined; }

/** Progress and unlock state for core and Lexicon achievements alike. */
export function statusOf(a: AchDef, rec: AchRecord): { unlocked: boolean; at?: number; value: number } {
  if (a.category === 'lexicon') {
    const p = useLexicon.getState().active();
    return { unlocked: !!p.achievements[a.id], at: p.achievements[a.id], value: lexProgress(p, a.id) };
  }
  const u = rec.unlocked[a.id];
  return { unlocked: !!u, at: u?.at, value: progressOf(rec, a, a.scope === 'adventure' ? playthrough() : undefined) };
}

// ── real-time notification (queued: one at a time, upper right) ──
export function AchievementToast() {
  const cur = useAchievements((s) => s.current);
  const dismiss = useAchievements((s) => s.dismiss);
  const level = useLevel();
  if (!cur) return null;
  const a = cur.achievement;
  const unlock = cur.kind === 'unlock';
  const pct = !unlock && cur.value !== undefined ? Math.min(100, Math.round((100 * cur.value) / a.target)) : 0;
  return (
    <div className={`ach-toast ${unlock ? 'unlock' : 'progress'} r-${a.rarity}`} role="status" aria-live="polite" key={cur.qid}>
      {unlock && a.rarity === 'legendary' && <span className="ach-sparks" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</span>}
      <AchIcon a={a} size={64} />
      <div className="ach-toast-body">
        <p className="ach-kicker">{unlock ? 'Achievement unlocked' : 'Achievement progress'}{cur.preview ? ' · preview' : ''}</p>
        <p className="ach-name">{a.name}</p>
        {unlock ? <p className="ach-desc">{describe(a, level)}</p> : (
          <>
            <p className="ach-desc">{cur.value} / {a.target}{a.progressLabel ? ` ${a.progressLabel}` : ''}</p>
            <span className="bar"><i style={{ width: `${pct}%` }} /></span>
          </>
        )}
        {unlock && <RarityTag r={a.rarity} />}
      </div>
      <button className="ach-x" aria-label="Dismiss" onClick={dismiss}>✕</button>
    </div>
  );
}

// ── titles ──
export function useTitle(): string | undefined { return useAchievements((s) => s.record().title); }

export function TitlePicker() {
  const rec = useAchievements((s) => s.record());
  const setTitle = useAchievements((s) => s.setTitle);
  const titles = availableTitles(rec);
  return (
    <div className="title-picker">
      <label className="field inline"><span>Title</span>
        <select value={rec.title ?? ''} onChange={(e) => setTitle(e.target.value || undefined)} disabled={!titles.length}>
          <option value="">{titles.length ? 'No title' : 'No titles earned yet'}</option>
          {titles.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>
      <p className="small muted">Titles are earned through certain achievements. They are only for show — no bonuses.</p>
    </div>
  );
}

// ── Compendium ──
type SortKey = 'recent' | 'closest' | 'rarity' | 'alpha' | 'status';
type CatFilter = 'all' | Category;

export function AchievementsScreen() {
  const go = useGame((s) => s.go);
  const back = useGame((s) => (s.game && !s.game.ending ? 'game' : 'title'));
  const rec = useAchievements((s) => s.record());
  useLexicon((s) => s.profiles);           // re-render when Lexicon achievements change
  const profile = useLexicon((s) => s.active());
  const level = useLevel();
  const [cat, setCat] = useState<CatFilter>('all');
  const [sort, setSort] = useState<SortKey>('recent');
  const [open, setOpen] = useState<AchDef | null>(null);
  const [summary, setSummary] = useState(false);

  const rows = useMemo(() => ALL_DEFS.map((a) => ({ a, ...statusOf(a, rec) })), [rec, profile]);
  const list = rows.filter((x) => cat === 'all' || x.a.category === cat).sort((x, y) => {
    switch (sort) {
      case 'recent': return (y.at ?? 0) - (x.at ?? 0) || Number(y.unlocked) - Number(x.unlocked);
      case 'closest': return Number(x.unlocked) - Number(y.unlocked) || (y.a.secret ? -1 : 0) - (x.a.secret ? -1 : 0) || y.value / y.a.target - x.value / x.a.target;
      case 'rarity': return RARITY_ORDER.indexOf(y.a.rarity) - RARITY_ORDER.indexOf(x.a.rarity);
      case 'alpha': return (x.a.secret && !x.unlocked ? 'zz' : x.a.name).localeCompare(y.a.secret && !y.unlocked ? 'zz' : y.a.name);
      case 'status': return Number(y.unlocked) - Number(x.unlocked);
    }
  });
  const core = rows.filter((x) => x.a.category !== 'lexicon');
  const unlockedCore = core.filter((x) => x.unlocked).length;
  const recent = rows.filter((x) => x.unlocked).sort((x, y) => (y.at ?? 0) - (x.at ?? 0)).slice(0, 4);
  const cats = Object.keys(CATEGORY_LABEL) as Category[];

  return (
    <main className="page-screen ach-screen">
      <div className="wide-col">
        <header className="ach-head">
          <div>
            <h1>Chronicle of Accomplishments</h1>
            <p className="muted small">{profile.name}{rec.title ? ` · ${rec.title}` : ''}</p>
          </div>
          <div className="row gap wrap"><button className="btn small" onClick={() => setSummary(true)}>Session summary</button><button className="btn primary small" onClick={() => go(back)}>Back</button></div>
        </header>
        <section className="ach-overview panel">
          <div className="ach-total"><b>{unlockedCore} / {core.length}</b><span>{Math.round((100 * unlockedCore) / core.length)}% completed</span></div>
          <span className="bar big"><i style={{ width: `${(100 * unlockedCore) / core.length}%` }} /></span>
          <div className="ach-cats">
            {cats.map((c) => { const all = rows.filter((x) => x.a.category === c); const u = all.filter((x) => x.unlocked).length; return <div key={c}><span className="small">{CATEGORY_LABEL[c]}</span><span className="bar"><i style={{ width: `${(100 * u) / all.length}%` }} /></span><span className="small muted">{u}/{all.length}</span></div>; })}
          </div>
          <div className="ach-rarity-stats">{RARITY_ORDER.map((r) => { const all = rows.filter((x) => x.a.rarity === r); return <span key={r}><RarityTag r={r} /> {all.filter((x) => x.unlocked).length}/{all.length}</span>; })}</div>
          <TitlePicker />
          {recent.length > 0 && <div className="ach-recent"><h2>Recently unlocked</h2><div className="row gap wrap">{recent.map((x) => <button key={x.a.id} className="ach-mini" onClick={() => setOpen(x.a)}><AchIcon a={x.a} size={64} /><span>{x.a.name}</span></button>)}</div></div>}
        </section>
        <div className="row gap wrap ach-filters">
          <div className="tabs" role="tablist" aria-label="Category">{(['all', ...cats] as CatFilter[]).map((c) => <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c === 'all' ? 'All' : CATEGORY_LABEL[c]}</button>)}</div>
          <label className="field inline"><span>Sort</span><select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}><option value="recent">Recently unlocked</option><option value="closest">Closest to completion</option><option value="rarity">Rarity</option><option value="alpha">Alphabetical</option><option value="status">Completion status</option></select></label>
        </div>
        <ul className="ach-grid">
          {list.map(({ a, unlocked, at, value }) => {
            const hidden = !!a.secret && !unlocked;
            return (
              <li key={a.id}>
                <button className={`ach-card r-${hidden ? 'secret' : a.rarity} ${unlocked ? 'unlocked' : 'locked'}`} onClick={() => setOpen(a)}>
                  <AchIcon a={a} size={128} locked={!unlocked} hidden={hidden} />
                  <span className="ach-card-text">
                    <b>{hidden ? 'Undiscovered Achievement' : a.name}</b>
                    <span className="small">{hidden ? 'A secret of Ashenmoor. Keep playing to discover it.' : describe(a, level)}</span>
                    {!hidden && !unlocked && a.target > 1 && <span className="bar"><i style={{ width: `${Math.min(100, (100 * value) / a.target)}%` }} /></span>}
                    <span className="small muted">{unlocked ? `Unlocked ${new Date(at!).toLocaleDateString()}` : hidden ? '' : a.unavailable ? 'Not yet available in this campaign' : a.target > 1 ? `${Math.min(value, a.target)} / ${a.target}` : 'Locked'}</span>
                    <RarityTag r={a.rarity} hidden={hidden} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {open && <AchDetail a={open} onClose={() => setOpen(null)} />}
      {summary && <SessionSummary onClose={() => setSummary(false)} />}
    </main>
  );
}

function AchDetail({ a, onClose }: { a: AchDef; onClose: () => void }) {
  const rec = useAchievements((s) => s.record());
  const level = useLevel();
  const st = statusOf(a, rec);
  const hidden = !!a.secret && !st.unlocked;
  return (
    <div className="modal-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal small ach-detail r-${hidden ? 'secret' : a.rarity}`} role="dialog" aria-modal="true" aria-labelledby="ach-d-t">
        <button className="icon-btn close" aria-label="Close" onClick={onClose}>✕</button>
        <AchIcon a={a} size={256} locked={!st.unlocked} hidden={hidden} />
        <h2 id="ach-d-t">{hidden ? 'Undiscovered Achievement' : a.name}</h2>
        <RarityTag r={a.rarity} hidden={hidden} />
        <p>{hidden ? 'This achievement is a secret. Its name and requirement stay hidden until you discover it.' : describe(a, level)}</p>
        {!hidden && !st.unlocked && a.target > 1 && <><span className="bar big"><i style={{ width: `${Math.min(100, (100 * st.value) / a.target)}%` }} /></span><p className="small">{Math.min(st.value, a.target)} / {a.target} {a.progressLabel ?? ''}</p></>}
        {st.unlocked && <p className="small muted">Unlocked on {new Date(st.at!).toLocaleString()}.</p>}
        {!hidden && a.title && <p className="small">Title: <b>{a.title}</b></p>}
        {!hidden && a.reward?.inspiration && <p className="small">Reward: +{a.reward.inspiration} Inspiration (once).</p>}
        {!hidden && a.unavailable && !st.unlocked && <p className="notice small">{a.unavailable}</p>}
      </div>
    </div>
  );
}

// ── end-of-session summary (real counts only) ──
export function SessionSummary({ onClose }: { onClose: () => void }) {
  const rec = useAchievements((s) => s.record());
  const g = useGame((s) => s.game);
  const s = rec.sessions[rec.sessions.length - 1];
  const c = s?.counts ?? {};
  const lines: string[] = [];
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if (c.correct) lines.push(plural(c.correct, 'correct answer', 'correct answers'));
  if (c.vocab) lines.push(plural(c.vocab, 'correct vocabulary answer', 'correct vocabulary answers'));
  if (c.challenges) lines.push(plural(c.challenges, 'language challenge completed', 'language challenges completed'));
  if (c.puzzles) lines.push(plural(c.puzzles, 'puzzle solved', 'puzzles solved'));
  if (c.locations) lines.push(plural(c.locations, 'new location discovered', 'new locations discovered'));
  if (c.npcs) lines.push(plural(c.npcs, 'new person met', 'new people met'));
  if (c.corrected) lines.push(plural(c.corrected, 'earlier mistake corrected', 'earlier mistakes corrected'));
  const unlocked = (s?.unlocked ?? []).map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean) as AchDef[];
  const near = closest(rec, 3, g ? String(g.startedAt) : undefined);
  return (
    <div className="modal-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal small session-summary" role="dialog" aria-modal="true" aria-labelledby="ss-t">
        <button className="icon-btn close" aria-label="Close" onClick={onClose}>✕</button>
        <h2 id="ss-t">Session summary</h2>
        {s ? <p className="small muted">{new Date(s.start).toLocaleString()} – {new Date(s.last).toLocaleTimeString()}</p> : null}
        {lines.length ? <><p>Your adventure in this session:</p><ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul></> : <p>Nothing recorded yet in this session — every answer, discovery and puzzle will appear here.</p>}
        {c.corrected ? <p className="small">You went back to answers you had got wrong and put them right. That is exactly how language sticks.</p> : null}
        {unlocked.length > 0 && <><h3>Achievements unlocked</h3><div className="row gap wrap">{unlocked.map((a) => <span key={a.id} className="ach-mini"><AchIcon a={a} size={64} /><span>{a.name}</span></span>)}</div></>}
        {near.length > 0 && <><h3>Closest achievements</h3><ul>{near.map(({ a, value }) => <li key={a.id}>{a.name} — {value} / {a.target}</li>)}</ul></>}
        <p className="small muted">These are game statistics. They support, but do not replace, your teacher’s assessment.</p>
      </div>
    </div>
  );
}

// ── Teacher: achievement management ──
export function TeacherAchievements() {
  const rec = useAchievements((s) => s.record());
  const ach = useAchievements();
  const lex = useLexicon();
  const profile = lex.active();
  const g = useGame((s) => s.game);
  const [pick, setPick] = useState(ACHIEVEMENTS[0].id);
  const [newName, setNewName] = useState('');
  const pt = g ? String(g.startedAt) : undefined;
  const recent = Object.entries(rec.unlocked).sort((a, b) => b[1].at - a[1].at).slice(0, 8);
  const near = closest(rec, 6, pt);
  const levels: Cefr[] = ['A1-A2', 'B1-B2', 'C1'];
  const report = () => {
    const L = (lv: Cefr) => rec.byLevel[lv];
    const lines = [
      `Student: ${profile.name}`, `Generated: ${new Date().toLocaleString()}`, '',
      `Achievements: ${Object.keys(rec.unlocked).length} / ${ACHIEVEMENTS.length} core; Lexicon ${Object.keys(profile.achievements).length} / ${LEX_DEFS.length}`,
      `Correct-answer streak: current ${rec.streak}, longest ${rec.bestStreak}`,
      `Corrected mistakes: ${rec.keys.learning_mistakes?.length ?? 0}`, '',
      'By level (correct / wrong · independent / assisted · first-try accuracy):',
      ...levels.map((lv) => { const x = L(lv); return x ? `  ${lv}: ${x.correct} / ${x.wrong} · ${x.independent} / ${x.assisted} · ${x.firstTryTotal ? Math.round((100 * x.firstTryCorrect) / x.firstTryTotal) : 0}%` : `  ${lv}: —`; }),
      '', 'By skill (correct / wrong):', ...Object.entries(rec.bySkill).map(([k, v]) => `  ${k}: ${v!.correct} / ${v!.wrong}`),
      '', `RPG: checks ${rec.rpg.checksOk} passed / ${rec.rpg.checksFail} failed, natural 20s ${rec.rpg.nat20}, natural 1s ${rec.rpg.nat1}, saves ${rec.rpg.saves}, fights won ${rec.rpg.wins}, fights avoided ${rec.rpg.avoided}`,
      '', 'Unlocked:', ...Object.entries(rec.unlocked).map(([id, u]) => `  ${new Date(u.at).toLocaleDateString()} — ${ACHIEVEMENTS.find((a) => a.id === id)?.name ?? id}`),
      '', 'Note: achievement statistics are not a CEFR assessment; they supplement the teacher’s judgement.',
    ];
    return lines.join('\n');
  };
  const [shown, setShown] = useState('');
  return (
    <section className="panel teacher-ach">
      <div className="row gap wrap">
        <label className="field inline"><span>Student profile</span>
          <select value={lex.activeId} onChange={(e) => lex.switchProfile(e.target.value)}>{Object.values(lex.profiles).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </label>
        <input className="input" placeholder="New student name" value={newName} maxLength={40} onChange={(e) => setNewName(e.target.value)} />
        <button className="btn small" disabled={!newName.trim()} onClick={() => { lex.newProfile(newName.trim()); setNewName(''); }}>Add student</button>
      </div>
      <p className="small muted">Each student profile has its own achievements, titles and Lexicon. Starting a new adventure keeps them; switching profile switches the whole record.</p>
      <div className="grid-2">
        <div>
          <h3>Overview</h3>
          <ul className="small">
            <li>Unlocked: {Object.keys(rec.unlocked).length} / {ACHIEVEMENTS.length} (Lexicon {Object.keys(profile.achievements).length} / {LEX_DEFS.length})</li>
            <li>Streak: current {rec.streak}, longest {rec.bestStreak}</li>
            <li>Corrected mistakes: {rec.keys.learning_mistakes?.length ?? 0}</li>
            <li>Puzzles solved (distinct formats): {rec.keys.puzzle_virtuoso?.length ?? 0} / {ACHIEVEMENTS.find((a) => a.id === 'puzzle_virtuoso')!.target}</li>
            <li>Sessions recorded: {rec.sessions.length}</li>
          </ul>
          <h3>By level</h3>
          <table className="rules small"><thead><tr><th>Level</th><th className="num">Correct</th><th className="num">Wrong</th><th className="num">Independent</th><th className="num">Assisted</th><th className="num">1st try</th></tr></thead>
            <tbody>{levels.map((lv) => { const x = rec.byLevel[lv]; return <tr key={lv}><td>{lv}</td><td className="num">{x?.correct ?? 0}</td><td className="num">{x?.wrong ?? 0}</td><td className="num">{x?.independent ?? 0}</td><td className="num">{x?.assisted ?? 0}</td><td className="num">{x?.firstTryTotal ? `${Math.round((100 * x.firstTryCorrect) / x.firstTryTotal)}%` : '—'}</td></tr>; })}</tbody></table>
          <h3>By skill</h3>
          <table className="rules small"><thead><tr><th>Skill</th><th className="num">Correct</th><th className="num">Wrong</th></tr></thead><tbody>{Object.entries(rec.bySkill).map(([k, v]) => <tr key={k}><td>{k}</td><td className="num">{v!.correct}</td><td className="num">{v!.wrong}</td></tr>)}</tbody></table>
        </div>
        <div>
          <h3>Recently unlocked</h3>
          {recent.length ? <ul className="small">{recent.map(([id, u]) => <li key={id}>{new Date(u.at).toLocaleString()} — {ACHIEVEMENTS.find((a) => a.id === id)?.name}{ACHIEVEMENTS.find((a) => a.id === id)?.scope === 'adventure' ? ' (campaign)' : ' (learner)'}</li>)}</ul> : <p className="small muted">None yet.</p>}
          <h3>Closest to unlocking</h3>
          {near.length ? <ul className="small">{near.map(({ a, value }) => <li key={a.id}>{a.name} — {value} / {a.target}</li>)}</ul> : <p className="small muted">No progress yet.</p>}
          <h3>Not available in the current content</h3>
          <ul className="small muted">{ACHIEVEMENTS.filter((a) => a.unavailable).map((a) => <li key={a.id}>{a.name}: {a.unavailable}</li>)}</ul>
          <h3>Notifications</h3>
          <label className="check"><input type="checkbox" checked={rec.notifications} onChange={(e) => ach.setPrefs({ notifications: e.target.checked })} /> Show achievement notifications (progress is tracked either way)</label>
          <label className="check"><input type="checkbox" checked={rec.sounds} onChange={(e) => ach.setPrefs({ sounds: e.target.checked })} /> Achievement sounds</label>
          <div className="row gap wrap">
            <select value={pick} onChange={(e) => setPick(e.target.value)}>{ALL_DEFS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
            <button className="btn small" onClick={() => ach.preview(pick, 'unlock')}>Preview unlock</button>
            <button className="btn small" onClick={() => ach.preview(pick, 'progress')}>Preview progress</button>
          </div>
          <h3>Report</h3>
          <button className="btn small" onClick={() => setShown(report())}>Show concise progress report</button>
          {shown && <textarea className="report-text" readOnly rows={14} value={shown} onFocus={(e) => e.currentTarget.select()} />}
        </div>
      </div>
    </section>
  );
}

/** Equipped title, shown under the character name. */
export function PlayerTitle() {
  const t = useTitle();
  return t ? <p className="player-title">{t}</p> : null;
}

export function EndTitle() {
  const t = useTitle();
  return t ? <p className="player-title center">Known as {t}</p> : null;
}
