import React, { useState } from 'react';
import { useGame, adventureOf, DEFAULT_TEACHER } from '../stores/game';
import { ABILITY_INFO } from '../engine/abilities';
import { ABILITY_KEYS, type AbilityKey, type CharacterDef, type RollMode } from '../types';
import { ITEMS, DEFAULT_ADVENTURE } from '../content';
import { formatClock } from '../engine/world';
import { validateOverride } from '../engine/overrides';
import { ExerciseView } from '../components/exercises/ExerciseView';
import { LevelSelector } from '../components/ui/LevelSelector';
import { LEVEL_LABEL } from '../engine/levels';
import { LanguageReport } from './Reports';
import { localize } from '../engine/narrative';
import { TeacherAchievements } from '../components/achievements/Achievements';
import { TeacherLexicon } from '../components/lexicon/Lexicon';

const sample: CharacterDef = {
  id: 'my-hero', name: 'New Adventurer', placeholder: true, portraitTint: '#5A3A2A', characterClass: 'Wandering Scribe',
  biography: 'Describe the character here.', hp: 26, mp: 12, ac: 12,
  abilities: { READ: 12, LIST: 12, INF: 12, VOC: 12, GRM: 12, UND: 12, WRT: 12, SPK: 12 },
  proficiencies: ['READ', 'VOC'], specialAbilities: [{ name: 'Steady Hand', description: 'Describe a special ability.' }],
  startingItems: [{ id: 'potion_restoration', qty: 1 }], spells: ['word_of_embers'], weaponDie: 6,
};

function validateCharacter(raw: unknown): { c?: CharacterDef; errors: string[] } {
  const e: string[] = [];
  const c = raw as CharacterDef;
  if (!c || typeof c !== 'object') return { errors: ['Not a JSON object.'] };
  if (!c.id || !/^[a-z0-9-]+$/.test(c.id)) e.push('id must be lowercase letters, numbers and hyphens.');
  if (!c.name) e.push('name is required.');
  for (const k of ABILITY_KEYS) { const v = c.abilities?.[k]; if (typeof v !== 'number' || v < 1 || v > 30) e.push(`abilities.${k} must be a number 1–30.`); }
  if (!(c.hp > 0)) e.push('hp must be positive.');
  if (!(c.mp >= 0)) e.push('mp must be 0 or more.');
  if (!(c.ac > 0)) e.push('ac must be positive.');
  if (!Array.isArray(c.proficiencies) || c.proficiencies.some((p) => !ABILITY_KEYS.includes(p))) e.push('proficiencies must be ability keys.');
  for (const it of c.startingItems ?? []) if (!ITEMS[it.id]) e.push(`Unknown item ${it.id}.`);
  return e.length ? { errors: e } : { c: { ...c, characterClass: c.characterClass ?? 'Adventurer', biography: c.biography ?? '', specialAbilities: c.specialAbilities ?? [], startingItems: c.startingItems ?? [], spells: c.spells ?? [] }, errors: [] };
}

export function TeacherScreen() {
  const st = useGame();
  const t = st.teacher;
  const g = st.game;
  const [pin, setPin] = useState('');
  const [tab, setTab] = useState<'config' | 'assess' | 'gm' | 'world' | 'gallery' | 'chars' | 'progress' | 'lexicon' | 'achievements' | 'log'>('config');
  if (t.pin && !st.teacherUnlocked) {
    return (
      <main className="page-screen"><div className="prose-col">
        <h1>Teacher & Game Master</h1>
        <p className="notice">This PIN only stops accidental changes by students. It is <b>not</b> secure: anyone with access to this browser can read or clear it.</p>
        <label className="field">PIN<input type="password" value={pin} onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && st.unlockTeacher(pin === t.pin)} /></label>
        <div className="row gap"><button className="btn primary" onClick={() => { st.unlockTeacher(pin === t.pin); if (pin !== t.pin) st.toast('Wrong PIN.', 'bad'); }}>Open</button><button className="btn ghost" onClick={() => st.go(g && !g.ending ? 'game' : 'title')}>Back</button></div>
      </div></main>
    );
  }
  const tabs: [typeof tab, string][] = [['config', 'Settings'], ['assess', `Assess${g?.pending.filter((p) => p.teacherScore === undefined).length ? ` (${g.pending.filter((p) => p.teacherScore === undefined).length})` : ''}`], ['gm', 'Game Master'], ['world', 'World state'], ['gallery', 'Challenges'], ['chars', 'Characters'], ['progress', 'Progress'], ['lexicon', 'Lexicon'], ['achievements', 'Achievements'], ['log', 'Log']];
  return (
    <main className="page-screen">
      <div className="wide-col">
        <h1>Teacher & Game Master</h1>
        <p className="notice small">Every change you make here is written to the game log. This panel runs entirely in this browser; it is a convenience, not a secure teacher account.</p>
        <div className="tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
        {tab === 'config' && <Config />}
        {tab === 'assess' && <Assess />}
        {tab === 'gm' && <GmTools />}
        {tab === 'world' && <WorldInspector />}
        {tab === 'gallery' && <Gallery />}
        {tab === 'chars' && <Chars />}
        {tab === 'progress' && (g ? <LanguageReport g={g} /> : <p>No game in progress.</p>)}
        {tab === 'achievements' && <TeacherAchievements />}
        {tab === 'lexicon' && <TeacherLexicon />}
        {tab === 'log' && (g ? <ol className="log-list">{[...g.log].reverse().slice(0, 200).map((l, i) => <li key={i} className={l.kind}><span className="muted small">{new Date(l.at).toLocaleTimeString()} · {l.kind}</span> {localize(l.text)}</li>)}</ol> : <p>No game in progress.</p>)}
        <button className="btn primary" onClick={() => st.go(g && !g.ending ? 'game' : 'title')}>Back</button>
      </div>
    </main>
  );
}

function Config() {
  const st = useGame();
  const t = st.teacher;
  const [pin, setPin] = useState('');
  return (
    <section className="panel">
      <div className="field"><span>English level (changes texts, questions and word banks — not DCs, enemies or dice)</span>
        <LevelSelector />
        {st.game?.stage && (st.game.stage.step === 'exercise' || st.game.stage.step === 'recovery') && (st.game.stage.level ?? t.cefr) !== t.cefr && (
          <p className="notice small">The current challenge (“{st.game.stage.exerciseId}”) is at {LEVEL_LABEL[st.game.stage.level ?? 'B1-B2']}.{' '}
            <button className="btn tiny" onClick={() => { st.restartChallengeAtLevel(); st.toast(`Challenge restarted at ${LEVEL_LABEL[t.cefr]}.`, 'good'); }}>Restart it at {LEVEL_LABEL[t.cefr]}</button></p>
        )}
      </div>
      <label className="field">DC adjustment for story checks <b>{t.dcOffset > 0 ? '+' : ''}{t.dcOffset}</b>
        <input type="range" min={-5} max={5} value={t.dcOffset} onChange={(e) => st.setTeacher({ dcOffset: +e.target.value })} />
      </label>
      <fieldset className="field"><legend>Language performance bonus (0–49% / 50–74% / 75–99% / 100%)</legend>
        <div className="row gap">{t.bonusTable.map((v, i) => <input key={i} type="number" min={0} max={10} value={v} aria-label={`Bonus band ${i + 1}`} style={{ width: 64 }} onChange={(e) => { const b = [...t.bonusTable] as typeof t.bonusTable; b[i] = Math.max(0, Math.min(10, +e.target.value)); st.setTeacher({ bonusTable: b }); }} />)}</div>
      </fieldset>
      <label className="toggle"><input type="checkbox" checked={t.hints} onChange={(e) => st.setTeacher({ hints: e.target.checked })} /><span>Show hints</span></label>
      <label className="toggle"><input type="checkbox" checked={t.glossary} onChange={(e) => st.setTeacher({ glossary: e.target.checked })} /><span>Glossary pop-ups in texts</span></label>
      <label className="toggle"><input type="checkbox" checked={t.combatEnabled} onChange={(e) => st.setTeacher({ combatEnabled: e.target.checked })} /><span>Combat enabled (when off, fights become language challenges)</span></label>
      <label className="toggle"><input type="checkbox" checked={t.showAnswerKeys} onChange={(e) => st.setTeacher({ showAnswerKeys: e.target.checked })} /><span>Show answer keys on exercises (for the teacher’s screen)</span></label>
      <label className="field">Listening transcripts
        <select value={t.transcript} onChange={(e) => st.setTeacher({ transcript: e.target.value as typeof t.transcript })}><option value="after">After answering</option><option value="always">Always</option><option value="never">Never</option></select>
      </label>
      <label className="field">Listening replay limit (0 = unlimited; students’ accessibility setting can override)
        <input type="number" min={0} max={10} value={t.replayLimit} onChange={(e) => st.setTeacher({ replayLimit: Math.max(0, +e.target.value) })} style={{ width: 80 }} />
      </label>
      <label className="toggle"><input type="checkbox" checked={t.timers !== false} onChange={(e) => st.setTeacher({ timers: e.target.checked })} /><span>Optional timers on puzzles (a timer only ever adds a small bonus; running out never fails a task)</span></label>
      <label className="field">Random encounters on the road <b>{['Off', '', 'Normal', '', 'Frequent'][Math.round((t.encounterRate ?? 1) * 2)] || `×${t.encounterRate}`}</b>
        <input type="range" min={0} max={2} step={0.5} value={t.encounterRate ?? 1} onChange={(e) => st.setTeacher({ encounterRate: +e.target.value })} />
      </label>
      <label className="field">Cost of a puzzle hint (MP)
        <input type="number" min={0} max={3} value={t.hintCostMp ?? 1} onChange={(e) => st.setTeacher({ hintCostMp: Math.max(0, Math.min(3, +e.target.value)) })} style={{ width: 80 }} />
      </label>
      <label className="field">Writing & speaking assessment
        <select value={t.openAssessment} onChange={(e) => st.setTeacher({ openAssessment: e.target.value as typeof t.openAssessment })}><option value="self">Student self-assesses (provisional, bonus capped at +2)</option><option value="teacher">Teacher assesses later</option></select>
      </label>
      <fieldset className="field"><legend>Optional local PIN (not secure)</legend>
        <div className="row gap wrap"><input type="password" value={pin} onChange={(e) => setPin(e.target.value)} aria-label="New PIN" /><button className="btn small" onClick={() => { st.setTeacher({ pin: pin || undefined }); st.unlockTeacher(true); setPin(''); st.toast(pin ? 'PIN set.' : 'PIN removed.', 'good'); }}>{pin ? 'Set PIN' : 'Remove PIN'}</button></div>
      </fieldset>
      <button className="btn ghost small" onClick={() => st.setTeacher({ ...DEFAULT_TEACHER, pin: t.pin })}>Restore defaults</button>
    </section>
  );
}

function Assess() {
  const st = useGame();
  const g = st.game;
  const [pts, setPts] = useState<Record<string, number[]>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  if (!g) return <p>No game in progress.</p>;
  const adv = adventureOf(g);
  if (g.pending.length === 0) return <p>No writing or speaking responses yet.</p>;
  return (
    <section>
      {g.pending.map((p) => {
        const cur = pts[p.id] ?? p.rubric.map(() => 1);
        return (
          <article key={p.id} className="panel assess">
            <h3>{adv.exercises[p.exerciseId]?.narrativeFrame ?? p.exerciseId} <span className="muted small">· {ABILITY_INFO[p.ability].name} · chapter {p.chapter}</span></h3>
            <blockquote className="response">{p.response || <i>(No text — the student may have recorded audio only.)</i>}</blockquote>
            <p className="small">{p.selfScore !== undefined && <>Student self-assessment: {p.selfScore}/{p.rubric.length * 2}. </>}{p.teacherScore !== undefined && <b>Your assessment: {p.teacherScore}/{p.rubric.length * 2}.</b>}</p>
            {p.rubric.map((r, i) => (
              <div key={r.name} className="rubric-row"><b>{r.name}</b>
                <div className="seg">{r.descriptors.map((d, v) => <button key={v} className={cur[i] === v ? 'on' : ''} title={d} onClick={() => setPts({ ...pts, [p.id]: cur.map((x, j) => (j === i ? v : x)) })}>{v}</button>)}</div>
                <span className="small muted">{r.descriptors[cur[i]]}</span>
              </div>
            ))}
            <label className="field">Comment for the student<input value={notes[p.id] ?? p.teacherNote ?? ''} onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })} /></label>
            <button className="btn primary small" onClick={() => { st.assess(p.id, cur, notes[p.id] ?? ''); st.toast('Assessment saved.', 'good'); }}>{p.teacherScore === undefined ? 'Save assessment' : 'Update assessment'}</button>
          </article>
        );
      })}
    </section>
  );
}

function GmTools() {
  const st = useGame();
  const g = st.game;
  const [ability, setAbility] = useState<AbilityKey>('INF');
  const [dc, setDc] = useState(12);
  const [kind, setKind] = useState<'ability' | 'save'>('ability');
  const [mode, setMode] = useState<RollMode>('normal');
  const [extra, setExtra] = useState(0);
  const [note, setNote] = useState('');
  const [item, setItem] = useState(Object.keys(ITEMS)[0]);
  if (!g) return <p>Start an adventure to use Game Master tools.</p>;
  const adv = adventureOf(g);
  const reason = note || 'teacher decision';
  return (
    <section className="gm">
      <div className="panel">
        <h3>Call for a check or saving throw</h3>
        <div className="row gap wrap">
          <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} aria-label="Kind"><option value="ability">Ability check</option><option value="save">Saving throw</option></select>
          <select value={ability} onChange={(e) => setAbility(e.target.value as AbilityKey)} aria-label="Ability">{ABILITY_KEYS.map((k) => <option key={k} value={k}>{ABILITY_INFO[k].name}</option>)}</select>
          <label>DC <input type="number" min={5} max={30} value={dc} onChange={(e) => setDc(+e.target.value)} style={{ width: 64 }} /></label>
          <select value={mode} onChange={(e) => setMode(e.target.value as RollMode)} aria-label="Roll mode"><option value="normal">Normal</option><option value="advantage">Advantage</option><option value="disadvantage">Disadvantage</option></select>
          <label>Modifier <input type="number" min={-10} max={10} value={extra} onChange={(e) => setExtra(+e.target.value)} style={{ width: 64 }} /></label>
        </div>
        <label className="field">Reason (logged)<input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Class role-play: bargaining with the ferryman" /></label>
        <button className="btn primary" onClick={() => st.gmCheck({ ability, dc, kind, label: note || `${ABILITY_INFO[ability].name} ${kind === 'save' ? 'save' : 'check'}` }, mode, extra, reason)}>Roll it</button>
      </div>
      <div className="panel">
        <h3>Award or adjust</h3>
        <div className="row gap wrap">
          <button className="btn small" onClick={() => st.gmApply({ inspiration: 1 }, `awarded Inspiration (${reason})`)}>+1 Inspiration</button>
          <button className="btn small" onClick={() => st.gmApply({ xp: 25 }, `awarded 25 XP (${reason})`)}>+25 XP</button>
          <button className="btn small" onClick={() => st.gmApply({ gold: 10 }, `awarded 10 gold (${reason})`)}>+10 gold</button>
          <button className="btn small" onClick={() => st.gmApply({ hp: g.maxHp }, `restored HP (${reason})`)}>Restore HP</button>
          <button className="btn small" onClick={() => st.gmApply({ mp: g.maxMp }, `restored MP (${reason})`)}>Restore MP</button>
          <button className="btn small" onClick={() => st.gmApply({ removeConditions: g.conditions }, `cleared conditions (${reason})`)}>Clear conditions</button>
        </div>
        <div className="row gap wrap">
          <select value={item} onChange={(e) => setItem(e.target.value)} aria-label="Item">{Object.values(ITEMS).map((i) => <option key={i.id} value={i.id}>{i.name} ({i.rarity})</option>)}</select>
          <button className="btn small" onClick={() => st.gmApply({ addItems: [{ id: item }] }, `gave ${ITEMS[item].name} (${reason})`)}>Give item</button>
        </div>
      </div>
      <div className="panel">
        <h3>Current encounter: {adv.nodes[g.nodeId]?.title}</h3>
        <p className="small muted">Override the dice: decide the result of the current check, save or fight. Rewards already claimed are never given twice.</p>
        <div className="row gap wrap">
          <button className="btn small" onClick={() => { st.gmResolve(true); st.go('game'); }}>Resolve as success</button>
          <button className="btn small" onClick={() => { st.gmResolve(false); st.go('game'); }}>Resolve as failure</button>
          <button className="btn small ghost" onClick={() => { st.gmResetEncounter(); st.go('game'); }}>Reset encounter</button>
        </div>
        <h3>Jump to a chapter</h3>
        <div className="row gap wrap">{adv.chapters.map((c) => <button key={c.number} className="btn small ghost" onClick={() => { st.enterNode(c.start, { fromTeacher: true }); st.go('game'); }}>{c.number}. {c.title}</button>)}</div>
      </div>
    </section>
  );
}

function Chars() {
  const st = useGame();
  const g = st.game;
  const [json, setJson] = useState(JSON.stringify(sample, null, 2));
  const [errors, setErrors] = useState<string[]>([]);
  const add = () => {
    try {
      const v = validateCharacter(JSON.parse(json));
      setErrors(v.errors);
      if (v.c) { st.addCustomCharacter(v.c); st.toast(`${v.c.name} added to character select.`, 'good'); }
    } catch (e) { setErrors([`JSON error: ${(e as Error).message}`]); }
  };
  return (
    <section>
      {g && (
        <div className="panel">
          <h3>Edit current character: {g.character.name}</h3>
          <div className="ab-edit">{ABILITY_KEYS.map((k) => (
            <label key={k}>{ABILITY_INFO[k].short}<input type="number" min={1} max={30} value={g.character.abilities[k]} onChange={(e) => st.updateCharacter({ abilities: { ...g.character.abilities, [k]: Math.max(1, Math.min(30, +e.target.value)) } })} /></label>
          ))}</div>
          <label className="field">Name<input value={g.character.name} onChange={(e) => st.updateCharacter({ name: e.target.value })} /></label>
        </div>
      )}
      <div className="panel">
        <h3>Add a character (JSON)</h3>
        <p className="small">See docs/ADDING_CHARACTERS.md. Portrait may be a data: URI. Custom characters are stored in this browser.</p>
        <textarea className="mono" rows={14} value={json} onChange={(e) => setJson(e.target.value)} aria-label="Character JSON" />
        {errors.length > 0 && <ul className="errors">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
        <button className="btn primary" onClick={add}>Validate and add</button>
        {st.customCharacters.length > 0 && <ul>{st.customCharacters.map((c) => <li key={c.id}>{c.name} <button className="link danger" onClick={() => st.removeCustomCharacter(c.id)}>remove</button></li>)}</ul>}
      </div>
    </section>
  );
}

function WorldInspector() {
  const g = useGame((s) => s.game);
  if (!g) return <p>No game in progress.</p>;
  const adv = adventureOf(g);
  const rows: [string, React.ReactNode][] = [
    ['World time', `${formatClock(g.clock)} (hour ${g.clock})${adv.deadline ? ` · deadline ${formatClock(adv.deadline.hour)}` : ''}`],
    ['Current scene', `${adv.nodes[g.nodeId]?.title} (${g.nodeId})`],
    ['Reputation (hidden from students)', Object.entries(g.reputation).map(([k, v]) => `${adv.factions?.[k]?.name ?? k}: ${v > 0 ? '+' : ''}${v}`).join(' · ') || '—'],
    ['Trust', Object.entries(g.trust).map(([k, v]) => `${adv.npcs[k]?.name ?? k}: ${v > 0 ? '+' : ''}${v}`).join(' · ') || '—'],
    ['NPC memory', g.memory.join(', ') || '—'],
    ['Revelations', g.revelations.map((r) => adv.revelations?.[r]?.title ?? r).join(', ') || '—'],
    ['Rumours heard', String(g.rumours.length)],
    ['Flags', g.flags.join(', ') || '—'],
    ['Timed events', (adv.timedEvents ?? []).map((t) => `${t.id} @ ${formatClock(t.at)}${g.appliedEffects.includes(`timed:${t.id}`) ? ' ✓ happened' : g.clock >= t.at ? ' (skipped: condition not met)' : ''}`).join(' · ') || '—'],
    ['Encounters seen', Object.entries(g.encounterSeen ?? {}).map(([k, v]) => `${k} @ ${v}h`).join(', ') || '—'],
    ['Loot log', (g.lootLog ?? []).map((l) => `${ITEMS[l.item]?.name ?? l.item} (${l.rarity}, ${l.source})`).join(' · ') || '—'],
    ['Stash', Object.entries(g.stash ?? {}).map(([k, v]) => `${ITEMS[k]?.name ?? k} ×${v}`).join(', ') || 'empty'],
    ['Combo / hint tokens', `${g.combo ?? 0} / ${JSON.stringify(g.hintTokens ?? {})}`],
  ];
  return (
    <section className="panel">
      <p className="small muted">Read-only view of the persistent world state. Students only ever see qualitative descriptions of reputation.</p>
      <dl className="inspector">{rows.map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
    </section>
  );
}

function Gallery() {
  const st = useGame();
  const g = st.game;
  const adv = g ? adventureOf(g) : DEFAULT_ADVENTURE;
  const ids = Object.keys(adv.exercises).sort();
  const [sel, setSel] = useState(ids.find((i) => i.startsWith('mg_')) ?? ids[0]);
  const base = adv.exercises[sel];
  const current = st.teacher.exerciseOverrides?.[sel];
  const [json, setJson] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [preview, setPreview] = useState<string>('');
  React.useEffect(() => { setJson(JSON.stringify(current ?? { instructions: base.instructions, body: base.body }, null, 2)); setErrors([]); setPreview(''); }, [sel]);
  const save = () => {
    try {
      const v = validateOverride(base, JSON.parse(json));
      setErrors(v.errors);
      if (v.ex) { st.setTeacher({ exerciseOverrides: { ...(st.teacher.exerciseOverrides ?? {}), [sel]: JSON.parse(json) } }); st.toast('Replacement saved. It is used the next time this challenge opens.', 'good'); }
    } catch (e) { setErrors([`JSON error: ${(e as Error).message}`]); }
  };
  const reset = () => { const o = { ...(st.teacher.exerciseOverrides ?? {}) }; delete o[sel]; st.setTeacher({ exerciseOverrides: o }); setJson(JSON.stringify({ instructions: base.instructions, body: base.body }, null, 2)); st.toast('Original restored.', 'good'); };
  const where = Object.values(adv.nodes).filter((n) => n.exercise === sel || n.save?.recovery === sel || n.combat?.alternative.exercise === sel).map((n) => n.title);
  return (
    <section className="gallery">
      <div className="panel">
        <label className="field">Challenge
          <select value={sel} onChange={(e) => setSel(e.target.value)}>{ids.map((i) => <option key={i} value={i}>{i}{st.teacher.exerciseOverrides?.[i] ? ' (replaced)' : ''} — {ABILITY_INFO[adv.exercises[i].ability].short} · {adv.exercises[i].body.type}</option>)}</select>
        </label>
        <p className="small"><b>{base.title ?? base.narrativeFrame}</b> · {ABILITY_INFO[base.ability].name} · type <code>{base.body.type}</code>{base.timed ? ` · timer ${base.timed}s` : ''}</p>
        <p className="small muted">Used in: {where.join(', ') || 'combat, crafting or optional content'}</p>
        <p className="small">{base.instructions}</p>
        <button className="btn small ghost" onClick={() => setPreview(preview ? '' : sel)}>{preview ? 'Hide preview' : 'Preview (answer key visible)'}</button>
        {preview && g && <div className="preview-box"><ExerciseView exerciseId={sel} onSubmit={(r) => st.toast(`Preview only: ${Math.round(r.accuracy * 100)}% (not recorded).`, 'info')} compact /></div>}
        {preview && !g && <p className="small muted">Start a game to try challenges in preview mode.</p>}
      </div>
      <div className="panel">
        <h3>Replace this challenge’s content</h3>
        <p className="small">Edit the JSON below and save. The challenge keeps its place in the story, its ability and its rewards; only the content changes. It is checked before saving — a puzzle with no solution or a broken answer key is refused.</p>
        <textarea className="mono" rows={16} value={json} onChange={(e) => setJson(e.target.value)} aria-label="Challenge JSON" />
        {errors.length > 0 && <ul className="errors">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
        <div className="row gap"><button className="btn primary" onClick={save}>Validate and save</button>{current ? <button className="btn ghost" onClick={reset}>Restore original</button> : null}</div>
      </div>
    </section>
  );
}
