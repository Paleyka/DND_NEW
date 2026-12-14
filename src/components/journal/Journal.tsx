import React, { useState } from 'react';
import { useGame, adventureOf } from '../../stores/game';
import { DocumentView } from '../exercises/RichText';
import { NpcPortrait, npcName } from '../art/Portrait';
import { evalCond } from '../../engine/checks';
import { formatClock } from '../../engine/world';
import { standingWord } from '../../content/adventures/hollow-crown/world';
import { localize } from '../../engine/narrative';

type Tab = 'quests' | 'evidence' | 'theories' | 'documents' | 'people' | 'world' | 'decisions' | 'notes';
const TABS: [Tab, string][] = [['quests', 'Quests'], ['evidence', 'Evidence'], ['theories', 'Theories'], ['documents', 'Documents'], ['people', 'People'], ['world', 'Factions'], ['decisions', 'Decisions'], ['notes', 'Notes']];

export function Journal() {
  const g = useGame((s) => s.game)!;
  const mutate = useGame((s) => s.mutate);
  const adv = adventureOf(g);
  const [tab, setTab] = useState<Tab>('quests');
  const [doc, setDoc] = useState<string | null>(null);
  const [notes, setNotes] = useState(g.notes);
  const addHypothesis = useGame((s) => s.addHypothesis);
  const setHypothesis = useGame((s) => s.setHypothesis);
  const [hyp, setHyp] = useState('');
  const kindOf = (c: string) => adv.clues[c]?.kind ?? 'clue';
  const facts = g.clues.filter((c) => kindOf(c) === 'clue' || kindOf(c) === 'fact');
  const claims = g.clues.filter((c) => kindOf(c) === 'claim');
  const rumours = [...g.rumours, ...g.clues.filter((c) => kindOf(c) === 'rumour')];
  const contradictions = g.clues.filter((c) => adv.clues[c]?.kind === 'contradiction');
  const quotes = g.clues.filter((c) => adv.clues[c]?.kind === 'quote');
  const unresolved = g.objectivesActive.filter((q) => !adv.quests[q]?.main);
  return (
    <div className="journal">
      <div className="tabs" role="tablist">
        {TABS.map(([t, l]) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{l}</button>)}
      </div>
      <div className="page">
        {tab === 'quests' && (
          <>
            <h3>Main quest</h3>
            <ul>{g.objectivesActive.filter((q) => adv.quests[q]?.main).map((q) => <li key={q}><b>{adv.quests[q].title}.</b> {adv.quests[q].text}</li>)}</ul>
            <h3>Side quests and open mysteries</h3>
            {unresolved.length ? <ul>{unresolved.map((q) => <li key={q}><b>{adv.quests[q].title}.</b> {adv.quests[q].text}</li>)}</ul> : <p className="muted">None open.</p>}
            <h3>Completed</h3>
            {g.objectivesDone.length ? <ul className="done-list">{g.objectivesDone.map((q) => <li key={q}>{adv.quests[q]?.title}</li>)}</ul> : <p className="muted">Nothing yet.</p>}
          </>
        )}
        {tab === 'evidence' && (
          <>
            <p className="small muted">Sort what you know by how sure you can be. A <b>fact</b> has been confirmed. A <b>claim</b> is what someone says. A <b>rumour</b> is what people repeat.</p>
            <h3>Facts and clues</h3>
            {facts.length ? <ul>{facts.map((c) => <li key={c}>{adv.clues[c]?.text}{adv.clues[c]?.source && <span className="muted small"> — {adv.clues[c].source}</span>}</li>)}</ul> : <p className="muted">None yet.</p>}
            <h3>Claims</h3>
            {claims.length ? <ul>{claims.map((c) => <li key={c}>{adv.clues[c]?.text}{adv.clues[c]?.source && <span className="muted small"> — says {adv.clues[c].source}</span>}</li>)}</ul> : <p className="muted">Nobody has told you anything you could not check… yet.</p>}
            <h3>Rumours</h3>
            {rumours.length ? <ul className="rumours">{rumours.map((r) => <li key={r}>“{(adv.rumours?.[r] ?? adv.clues[r])?.text}”{(adv.rumours?.[r] ?? adv.clues[r])?.source && <span className="muted small"> — heard from {(adv.rumours?.[r] ?? adv.clues[r])!.source}</span>}</li>)}</ul> : <p className="muted">You have not heard any gossip.</p>}
            <h3>Suspected contradictions</h3>
            {contradictions.length ? <ul>{contradictions.map((c) => <li key={c}>{adv.clues[c]?.text}</li>)}</ul> : <p className="muted">None found yet.</p>}
            <h3>Important quotations</h3>
            {quotes.length ? <ul className="quotes">{quotes.map((c) => <li key={c}>{adv.clues[c]?.text}</li>)}</ul> : <p className="muted">None yet.</p>}
          </>
        )}
        {tab === 'theories' && (
          <>
            <h3>Open questions</h3>
            <ul className="mysteries">{(adv.mysteries ?? []).map((m) => { const solved = g.revelations.includes(m.resolvedBy); return <li key={m.id} className={solved ? 'solved' : ''}>{solved ? '✓ ' : '? '}{m.question}{solved && adv.revelations?.[m.resolvedBy] && <p className="small">{adv.revelations[m.resolvedBy].title}: {adv.revelations[m.resolvedBy].text}</p>}</li>; })}</ul>
            <h3>Your hypotheses</h3>
            <p className="small muted">Write what you think is happening (“I think… because…”). Mark it confirmed or wrong when you learn more. Hypotheses are yours: they never change the story.</p>
            <form className="row gap" onSubmit={(e) => { e.preventDefault(); addHypothesis(hyp); setHyp(''); }}>
              <input className="grow" value={hyp} maxLength={300} onChange={(e) => setHyp(e.target.value)} placeholder="I think … because …" aria-label="New hypothesis" />
              <button className="btn small" disabled={!hyp.trim()}>Add</button>
            </form>
            <ul className="hypotheses">{g.hypotheses.map((h) => (
              <li key={h.id} className={`h-${h.status}`}><span className="muted small">{formatClock(h.at)}</span> {localize(h.text)}
                <span className="row gap small">{(['open', 'confirmed', 'rejected'] as const).map((st) => <button key={st} className={`btn tiny ${h.status === st ? 'on' : 'ghost'}`} aria-pressed={h.status === st} onClick={() => setHypothesis(h.id, st)}>{st === 'open' ? 'Open' : st === 'confirmed' ? 'Confirmed' : 'Wrong'}</button>)}</span>
              </li>))}</ul>
          </>
        )}
        {tab === 'documents' && (
          doc && adv.documents[doc] ? (
            <><button className="link" onClick={() => setDoc(null)}>← All documents</button><DocumentView doc={adv.documents[doc]} /></>
          ) : (
            <ul className="doc-list">
              {g.documents.length === 0 && <li className="muted">No documents collected yet.</li>}
              {g.documents.map((d) => <li key={d}><button className="link" onClick={() => setDoc(d)}>{adv.documents[d]?.title}</button> <span className="muted small">{adv.documents[d]?.from}</span></li>)}
            </ul>
          )
        )}
        {tab === 'people' && <PeopleView />}
        {tab === 'world' && (
          <>
            <h3>Factions</h3>
            <p className="small muted">You never see exact numbers — only how people seem to feel about you.</p>
            <ul className="factions">{Object.values(adv.factions ?? {}).map((f) => <li key={f.id}><b>{f.name}</b><p className="small">{f.description}</p><p className="small"><i>{standingWord(g.reputation[f.id] ?? 0)}</i></p></li>)}</ul>
            <h3>Revelations</h3>
            {g.revelations.length ? <ul>{g.revelations.map((r) => <li key={r}><b>{adv.revelations?.[r]?.title}</b> <p className="small">{adv.revelations?.[r]?.text}</p></li>)}</ul> : <p className="muted">The truth is still hidden.</p>}
            <p className="small muted">World time: {formatClock(g.clock)}{adv.deadline ? ` · ${adv.deadline.label}: ${formatClock(adv.deadline.hour)}` : ''}</p>
          </>
        )}
        {tab === 'decisions' && (
          <ol className="decisions">{g.decisions.map((d, i) => <li key={i}><span className="muted small">Ch. {d.chapter}</span> {localize(d.text)}</li>)}{g.decisions.length === 0 && <li className="muted">No decisions recorded yet.</li>}</ol>
        )}
        {tab === 'notes' && (
          <label className="field">Your notes (saved with your game)
            <textarea rows={12} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => mutate((s) => ({ ...s, notes }))} />
          </label>
        )}
      </div>
    </div>
  );
}

export function PeopleView() {
  const g = useGame((s) => s.game)!;
  const adv = adventureOf(g);
  const [open, setOpen] = useState<string | null>(null);
  if (!g.npcsMet.length) return <p className="muted">You have not met anyone yet.</p>;
  return (
    <ul className="people">
      {g.npcsMet.map((id) => {
        const n = adv.npcs[id];
        if (!n) return null;
        const revealed = !n.revealWhen || evalCond(n.revealWhen, g);
        const t = g.trust[id] ?? 0;
        const f = n.faction ? adv.factions?.[n.faction] : undefined;
        return (
          <li key={id}>
            <NpcPortrait npc={n} g={g} size={72} />
            <div>
              <b>{npcName(n, g)}</b> <span className="muted small">{revealed ? n.title : 'identity unknown'}</span>
              <p className="small">{n.description}</p>
              {t !== 0 && <p className="small">{t >= 2 ? 'Trusts you.' : t > 0 ? 'Warming to you.' : t <= -2 ? 'Does not trust you.' : 'Wary of you.'}</p>}
              <button className="link small" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}>{open === id ? 'Less' : 'What you know'}</button>
              {open === id && (
                <dl className="npc-facts small">
                  {revealed && n.role && <><dt>Role</dt><dd>{n.role}{n.race ? ` · ${n.race}` : ''}</dd></>}
                  {revealed && f && <><dt>Faction</dt><dd>{f.name}</dd></>}
                  {n.personality && <><dt>Manner</dt><dd>{n.personality}</dd></>}
                  {revealed && n.goals && <><dt>Wants</dt><dd>{n.goals}</dd></>}
                  {n.secret && revealed && n.revealWhen && <><dt>Secret</dt><dd>{n.secret}</dd></>}
                  {!revealed && <><dt>?</dt><dd>You have a feeling there is more to this person.</dd></>}
                </dl>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
