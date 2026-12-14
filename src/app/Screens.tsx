import React, { useState } from 'react';
import { useGame, adventureOf, allCharacters } from '../stores/game';
import { SceneArt } from '../components/art/SceneArt';
import { Portrait, seedOf } from '../components/art/Portrait';
import { ABILITY_INFO, abilityModifier, fmtMod } from '../engine/abilities';
import { ABILITY_KEYS, type CharacterDef } from '../types';
import { DEFAULT_ADVENTURE, ITEMS, SPELLS, ENEMIES } from '../content';
import { ItemIcon } from '../components/art/ItemIcon';
import { audio } from '../utils/audio';
import { LevelSelector } from '../components/ui/LevelSelector';
import { readStore } from '../engine/save';
import { evalCond } from '../engine/checks';
import { INTRO, HOWTO } from '../content/ui_text';
import { EndTitle } from '../components/achievements/Achievements';
import { LexiconButton } from '../components/lexicon/Lexicon';

export function TitleScreen() {
  const st = useGame();
  const begin = (fn: () => void) => { audio.ensure(); audio.apply(st.settings); audio.startMusic(); audio.setBed('title'); fn(); };
  const store = readStore();
  return (
    <main className="title-screen">
      <SceneArt scene="title" className="title-art" label="A spiked iron crown rests on a stone altar among candles, scrolls and old books in a dark, misty hall" />
      <div className="title-card">
        <h1>The Curse of the Hollow Crown</h1>
        <p className="subtitle">An English Language Adventure</p>
        <p className="lede">Enter a kingdom where words are weapons, knowledge unlocks ancient secrets, and every decision may change your fate.</p>
        <nav className="menu" aria-label="Main menu">
          <button className="btn primary big" onClick={() => begin(() => st.go('intro'))}>Begin Adventure</button>
          <button className="btn big" disabled={!st.game || !!st.game.ending} onClick={() => begin(st.continueGame)}>Continue Journey{st.game && !st.game.ending ? ` — ${st.game.character.name}, ch. ${st.game.chapter}` : ''}</button>
          <button className="btn" onClick={() => st.go('compendium')}>Character Compendium</button>
          <button className="btn" onClick={() => st.go('achievements')}>Achievements</button>
          <LexiconButton className="btn" />
          <button className="btn" onClick={() => st.go('howto')}>How to Play</button>
          <button className="btn" onClick={() => st.go('settings')}>Settings</button>
          <div className="row gap wrap">
            {store.completed.length > 0 && <button className="btn ghost small" onClick={() => st.go('archive')}>Completed adventures ({store.completed.length})</button>}
            <button className="btn ghost small" onClick={() => st.go('dice')}>Dice & probability</button>
            <button className="btn ghost small" onClick={() => window.location.assign('./bell/index.html?from=menu')}>The Thirteenth Bell · Party & Editor</button>
            <button className="btn ghost small" onClick={() => st.go('teacher')}>Teacher & Game Master</button>
          </div>
        </nav>
        <p className="fine">An original adventure inspired by classic tabletop d20 games. Not affiliated with or endorsed by Dungeons &amp; Dragons or Wizards of the Coast. Scene artwork supplied by the project owner; the remaining illustrations are placeholders drawn in code.</p>
      </div>
    </main>
  );
}

/** Renders `**bold**` and `*italic*` inside level-adapted interface text. */
function Md({ t }: { t: string }) {
  const parts = t.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return <>{parts.map((p, i) => p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith('*') && p.length > 2 ? <i key={i}>{p.slice(1, -1)}</i> : p)}</>;
}

export function IntroScreen() {
  const go = useGame((s) => s.go);
  const cefr = useGame((s) => s.teacher.cefr);
  const t = INTRO[cefr] ?? INTRO['B1-B2'];
  return (
    <main className="page-screen intro">
      <SceneArt scene="village" className="banner" label="Blackhollow village at night, its clock stopped" />
      <div className="prose-col" data-level={cefr}>
        <h1>{t.title}</h1>
        {t.paras.map((p, i) => <p key={i}><Md t={p} /></p>)}
        <ul className="pillars">
          {t.pillars.map((p, i) => <li key={i}><Md t={p} /></li>)}
        </ul>
        <section className="panel level-pick">
          <h2>Your English level</h2>
          <LevelSelector />
        </section>
        <p className="muted small">{t.note}</p>
        <div className="row gap"><button className="btn ghost" onClick={() => go('title')}>Back</button><button className="btn primary" onClick={() => go('select')}>Choose your character</button></div>
      </div>
    </main>
  );
}

export function CharacterCard({ c, onPick, compact }: { c: CharacterDef; onPick?: () => void; compact?: boolean }) {
  return (
    <article className="char-card">
      <Portrait tint={c.portraitTint} seed={seedOf(c.id)} src={c.portrait} focus={c.portraitFocus} label={c.name} size={compact ? 90 : 130} placeholder={c.placeholder} />
      <h2>{c.name}</h2>
      <p className="muted">{c.characterClass}</p>
      {!compact && <p className="small">{c.biography}</p>}
      <ul className="mini-mods">
        {ABILITY_KEYS.map((k) => <li key={k} className={c.proficiencies.includes(k) ? 'prof' : ''}><span>{ABILITY_INFO[k].short}</span><b>{c.abilities[k]}</b><i>{fmtMod(abilityModifier(c.abilities[k]))}</i></li>)}
      </ul>
      <p className="small">HP {c.hp} · MP {c.mp} · AC {c.ac} · Proficient: {c.proficiencies.map((p) => ABILITY_INFO[p].name).join(', ')}</p>
      {!compact && <p className="small"><b>Special:</b> {c.specialAbilities.map((a) => a.name).join(', ')} · <b>Spells:</b> {c.spells.map((s) => SPELLS[s]?.name).join(', ')}</p>}
      {!compact && <div className="row gap wrap">{c.startingItems.map((i) => ITEMS[i.id] && <span key={i.id} title={ITEMS[i.id].effectText}><ItemIcon icon={ITEMS[i.id].icon} rarity={ITEMS[i.id].rarity} size={34} /></span>)}</div>}
      {onPick && <button className="btn primary" onClick={onPick}>Play as {c.name}</button>}
    </article>
  );
}

export function CharacterSelect() {
  const st = useGame();
  const chars = allCharacters(st.customCharacters);
  const [confirm, setConfirm] = useState<CharacterDef | null>(null);
  const pick = (c: CharacterDef) => { if (st.game && !st.game.ending) setConfirm(c); else st.startAdventure(c); };
  return (
    <main className="page-screen">
      <div className="wide-col">
        <h1>Choose your adventurer</h1>
        <p className="notice">The final characters will be supplied later. These three are <b>clearly labelled placeholders</b> with genuinely different play styles: a reader, a talker and a stubborn defender. Teachers can add characters from the Teacher panel.</p>
        <div className="row gap wrap center level-row"><b>English level:</b> <LevelSelector compact note={false} /></div>
        <div className="char-grid">{chars.map((c) => <CharacterCard key={c.id} c={c} onPick={() => pick(c)} />)}</div>
        <button className="btn ghost" onClick={() => st.go('intro')}>Back</button>
      </div>
      {confirm && (
        <div className="modal-back" role="dialog" aria-modal="true" aria-labelledby="cf-t">
          <div className="modal small">
            <h2 id="cf-t">Start a new adventure?</h2>
            <p>This replaces your current journey with {st.game?.character.name}. Use Settings → Export first if you want to keep it.</p>
            <div className="row gap"><button className="btn ghost" onClick={() => setConfirm(null)}>Cancel</button><button className="btn primary" onClick={() => { st.startAdventure(confirm); setConfirm(null); }}>Start new adventure</button></div>
          </div>
        </div>
      )}
    </main>
  );
}

export function HowToPlay() {
  const go = useGame((s) => s.go);
  const back = useGame((s) => (s.game && !s.game.ending ? 'game' : 'title'));
  const cefr = useGame((s) => s.teacher.cefr);
  const t = HOWTO[cefr] ?? HOWTO['B1-B2'];
  return (
    <main className="page-screen">
      <div className="prose-col" data-level={cefr}>
        <h1>{t.title}</h1>
        <div className="row gap wrap level-row"><b>English level:</b> <LevelSelector compact note={false} /></div>
        {t.sections.map((sec, si) => (
          <React.Fragment key={si}>
            <h2>{sec.h}</h2>
            {si === 0 && <p className="formula">Check total = d20 + ability modifier + proficiency bonus + language performance bonus + item bonuses + situational modifiers</p>}
            {sec.p.map((p, i) => <p key={i}><Md t={p} /></p>)}
            {si === 0 && <table className="rules"><thead><tr><th className="num">DC</th><th>Difficulty</th></tr></thead><tbody>{[[5, 'Trivial'], [10, 'Easy'], [12, 'Moderate'], [15, 'Challenging'], [18, 'Difficult'], [20, 'Very difficult'], [25, 'Exceptional'], [30, 'Legendary']].map(([d, l]) => <tr key={d}><td className="num">{d}</td><td>{l}</td></tr>)}</tbody></table>}
          </React.Fragment>
        ))}
        <button className="btn primary" onClick={() => go(back)}>Back</button>
      </div>
    </main>
  );
}

export function SettingsScreen() {
  const st = useGame();
  const s = st.settings;
  const [importText, setImportText] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [exported, setExported] = useState('');
  const set = (p: Partial<typeof s>) => { st.setSettings(p); audio.apply({ ...s, ...p }); };
  const download = () => {
    const txt = st.exportSave();
    setExported(txt);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(exported || st.exportSave()); st.toast('Save copied to clipboard.', 'good'); } catch { st.toast('Copy failed — select the text and copy it manually.', 'bad'); } };
  const fromFile = (f: File | undefined) => { if (!f) return; f.text().then((t) => setErrors(st.importSave(t))); };
  return (
    <main className="page-screen">
      <div className="prose-col">
        <h1>Settings</h1>
        <section className="panel">
          <h2>English level</h2>
          <LevelSelector />
        </section>
        <section className="panel">
          <h2>Reading and motion</h2>
          <label className="field">Text size
            <select value={s.textSize} onChange={(e) => set({ textSize: e.target.value as typeof s.textSize })}><option value="m">Standard</option><option value="l">Large</option><option value="xl">Extra large</option></select>
          </label>
          <label className="toggle"><input type="checkbox" checked={s.reducedMotion} onChange={(e) => set({ reducedMotion: e.target.checked })} /><span>Reduce motion (fog, embers, dice tumbling)</span></label>
          <label className="toggle"><input type="checkbox" checked={s.skipDice} onChange={(e) => set({ skipDice: e.target.checked })} /><span>Skip dice animations (show results instantly)</span></label>
          <label className="toggle"><input type="checkbox" checked={s.unlimitedReplays} onChange={(e) => set({ unlimitedReplays: e.target.checked })} /><span>Unlimited listening replays (accessibility — overrides any replay limit)</span></label>
        </section>
        <section className="panel">
          <h2>Sound</h2>
          <label className="toggle"><input type="checkbox" checked={!s.muted} onChange={(e) => { audio.ensure(); audio.startMusic(); set({ muted: !e.target.checked }); }} /><span>Sound on (background music; ambience and effects are generated in your browser)</span></label>
          {(['music', 'ambience', 'sfx', 'voice'] as const).map((k) => (
            <label key={k} className="field">{k === 'sfx' ? 'Sound effects' : k === 'voice' ? 'Spoken dialogue' : k[0].toUpperCase() + k.slice(1)} <b>{Math.round(s[k] * 100)}%</b>
              <input type="range" min={0} max={1} step={0.05} value={s[k]} onChange={(e) => set({ [k]: +e.target.value } as Partial<typeof s>)} />
            </label>
          ))}
          <label className="field">Speech speed <b>{s.speechRate}×</b><input type="range" min={0.6} max={1.2} step={0.05} value={s.speechRate} onChange={(e) => set({ speechRate: +e.target.value })} /></label>
          <p className="muted small">Background sound is lowered automatically during listening tasks.</p>
        </section>
        <section className="panel">
          <h2>Saving</h2>
          <p className="small">Your game saves automatically after every meaningful change, in this browser only.</p>
          <div className="row gap wrap">
            <button className="btn" disabled={!st.game} onClick={st.saveManual}>Save now</button>
            <button className="btn" onClick={st.loadManual}>Load manual save</button>
            <button className="btn" disabled={!st.game} onClick={download}>Export save (shows text to copy)</button>
            <button className="btn ghost" disabled={!st.game} onClick={copy}>Copy save to clipboard</button>
          </div>
          {exported && <textarea className="mono" rows={4} readOnly value={exported} aria-label="Exported save" />}
          <h3>Import</h3>
          <input type="file" accept="application/json,.json" onChange={(e) => fromFile(e.target.files?.[0])} aria-label="Import a save file" />
          <label className="field">…or paste save text<textarea className="mono" rows={3} value={importText} onChange={(e) => setImportText(e.target.value)} /></label>
          <button className="btn" disabled={!importText.trim()} onClick={() => setErrors(st.importSave(importText))}>Import pasted save</button>
          {errors.length > 0 && <ul className="errors">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
          {st.game && <p><button className="link danger" onClick={st.abandon}>Abandon the current adventure</button></p>}
        </section>
        <button className="btn primary" onClick={() => st.go(st.game && !st.game.ending ? 'game' : 'title')}>Done</button>
      </div>
    </main>
  );
}

export function Compendium() {
  const st = useGame();
  const adv = DEFAULT_ADVENTURE;
  const g = st.game;
  return (
    <main className="page-screen">
      <div className="wide-col">
        <h1>Character Compendium</h1>
        <h2>Adventurers</h2>
        <div className="char-grid">{allCharacters(st.customCharacters).map((c) => <CharacterCard key={c.id} c={c} compact />)}</div>
        <h2>People of Ashenmoor</h2>
        <p className="muted small">Characters appear here once you have met them.</p>
        <ul className="people">
          {Object.values(adv.npcs).map((n) => {
            const met = g?.npcsMet.includes(n.id);
            return <li key={n.id}>{met ? <Portrait tint={n.tint} seed={seedOf(n.id)} src={n.portrait} focus={n.portraitFocus} label={n.name} size={64} /> : <Portrait tint="#333" seed={seedOf(n.id)} label="Unknown" size={64} />}<div><b>{met ? n.name : '???'}</b> <span className="muted small">{met ? n.title : 'Not yet met'}</span>{met && <p className="small">{n.description}</p>}</div></li>;
          })}
        </ul>
        <h2>Foes</h2>
        <ul className="people">{Object.values(ENEMIES).map((e) => { const seen = g?.combatsWon.includes(e.id) || g?.visitedNodes.some((v) => adv.nodes[v]?.combat?.enemy === e.id); return <li key={e.id}><Portrait tint={seen ? e.tint : '#333'} seed={seedOf(e.id)} label={seen ? e.name : 'Unknown'} size={64} /><div><b>{seen ? e.name : '???'}</b>{seen && <p className="small">{e.description} AC {e.ac}, {e.hp} HP.</p>}</div></li>; })}</ul>
        <button className="btn primary" onClick={() => st.go(g && !g.ending ? 'game' : 'title')}>Back</button>
      </div>
    </main>
  );
}

export function EndingScreen() {
  const st = useGame();
  const g = st.game!;
  const adv = adventureOf(g);
  const e = adv.endings[g.ending!];
  React.useEffect(() => { audio.setBed('throne'); if (e?.tone !== 'dark') audio.bell(196); }, [e?.tone]);
  if (!e) return null;
  const extra = (e.variants ?? []).filter((v) => {
    const c = v.when;
    return (!c.flag || g.flags.includes(c.flag)) && (!c.notFlag || !g.flags.includes(c.notFlag));
  }).flatMap((v) => v.text);
  const count = Object.keys(adv.endings).length;
  const epilogues = (adv.epilogues ?? []).map((ep) => {
    const entry = ep.entries.find((x) => evalCond(x.when, g));
    return entry ? { id: ep.id, subject: ep.subject, text: entry.text, portrait: ep.portrait } : null;
  }).filter(Boolean) as { id: string; subject: string; text: string; portrait?: string }[];
  return (
    <main className="page-screen ending">
      <SceneArt scene={e.scene} className="banner tall" label={e.title} />
      <div className="prose-col">
        <p className="story-loc">Ending · {e.tone}</p>
        <h1>{e.title}</h1>
        <EndTitle />
        {[...e.text, ...extra].map((p, i) => <p key={i} className={i === 1 && g.ending === 'bells' ? 'release' : 'prose'}>{p}</p>)}
        {epilogues.length > 0 && (
          <section className="epilogues">
            <h2>Afterwards</h2>
            {epilogues.map((ep) => <div key={ep.id} className="epilogue"><Portrait tint="#6b5a3a" seed={seedOf(ep.id)} src={ep.portrait} label={ep.subject} size={64} /><div><h3>{ep.subject}</h3><p>{ep.text}</p></div></div>)}
          </section>
        )}
        <p className="muted small">This is one of {count} endings. Your earlier discoveries, allies, items, choices and checks all shaped which one you reached.</p>
        <div className="row gap wrap"><button className="btn primary" onClick={() => st.go('report')}>See your reports</button><button className="btn" onClick={() => st.go('achievements')}>Achievements</button><button className="btn ghost" onClick={() => st.go('title')}>Title screen</button></div>
      </div>
    </main>
  );
}
