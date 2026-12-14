import React from 'react';
import { useGame, adventureOf, nodeOf, breakdownFor, specFor, MAX_INSPIRATION } from '../../stores/game';
import { ABILITY_INFO, abilityModifier, fmtMod, levelForXp, nextLevelXp, XP_TABLE } from '../../engine/abilities';
import { proficiencyBonus } from '../../engine/checks';
import { successChance, pct } from '../../engine/probability';
import { ABILITY_KEYS } from '../../types';
import { CONDITIONS, ITEMS, SPELLS, DEFS } from '../../content';
import { Portrait, seedOf } from '../art/Portrait';
import { ItemArt } from '../art/ItemIcon';
import { SLOT_KEYS, SLOT_LABEL } from '../../engine/inventory';
import { playerAC } from '../../engine/combat';
import { localize } from '../../engine/narrative';
import { PlayerTitle } from '../achievements/Achievements';

export function Bars() {
  const g = useGame((s) => s.game)!;
  const lvl = levelForXp(g.xp);
  const nxt = nextLevelXp(g.xp);
  const prev = XP_TABLE[lvl - 1] ?? 0;
  return (
    <div className="bars">
      <div className="bar hp" aria-label={`Health ${g.hp} of ${g.maxHp}`}><i style={{ width: `${(g.hp / g.maxHp) * 100}%` }} /><span>HP {g.hp}/{g.maxHp}</span></div>
      <div className="bar mp" aria-label={`Mana ${g.mp} of ${g.maxMp}`}><i style={{ width: `${g.maxMp ? (g.mp / g.maxMp) * 100 : 0}%` }} /><span>MP {g.mp}/{g.maxMp}</span></div>
      <div className="bar xp" aria-label={`Experience ${g.xp}`}><i style={{ width: `${nxt ? ((g.xp - prev) / (nxt - prev)) * 100 : 100}%` }} /><span>Level {lvl} · {g.xp}{nxt ? ` / ${nxt}` : ''} XP</span></div>
    </div>
  );
}

export function InspirationTokens({ n }: { n: number }) {
  return (
    <span className="insp" aria-label={`Inspiration ${n} of ${MAX_INSPIRATION}`} title="Inspiration: spend one to reroll a failed check">
      {Array.from({ length: MAX_INSPIRATION }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width="22" height="22" className={i < n ? 'on' : ''}><path d="M12 2l2.6 6.4L21 9.2l-4.9 4.3 1.5 6.5L12 16.6 6.4 20l1.5-6.5L3 9.2l6.4-.8z" /></svg>
      ))}
    </span>
  );
}

export function CharacterPanel() {
  const g = useGame((s) => s.game)!;
  const open = useGame((s) => s.openPanel);
  const c = g.character;
  return (
    <aside className="side left" aria-label="Character">
      <div className="who">
        <Portrait tint={c.portraitTint} seed={seedOf(c.id)} src={c.portrait} focus={c.portraitFocus} label={c.name} size={84} placeholder={c.placeholder} />
        <div>
          <h2>{c.name}</h2>
          <PlayerTitle />
          <p className="muted small">{c.characterClass}</p>
          <InspirationTokens n={g.inspiration} />
        </div>
      </div>
      <Bars />
      <p className="small">Gold <b>{g.gold}</b> · AC <b>{playerAC(g, g.combat ?? null, DEFS)}</b> · Proficiency <b>+{proficiencyBonus(g)}</b></p>
      <ul className="mods">
        {ABILITY_KEYS.map((k) => (
          <li key={k} className={c.proficiencies.includes(k) ? 'prof' : ''} title={ABILITY_INFO[k].blurb}>
            <span>{ABILITY_INFO[k].name}{c.proficiencies.includes(k) && <i aria-label="proficient"> ◆</i>}</span><b className="num">{fmtMod(abilityModifier(c.abilities[k]))}</b>
          </li>
        ))}
      </ul>
      {g.conditions.length > 0 && (
        <div className="conds">{g.conditions.map((id) => <span key={id} className={`cond ${CONDITIONS[id]?.beneficial ? 'good' : ''}`} title={CONDITIONS[id]?.description}>{CONDITIONS[id]?.name ?? id}</span>)}</div>
      )}
      <div className="quick-eq">
        {SLOT_KEYS.map((k) => { const id = g.slots?.[k]; const it = id ? ITEMS[id] : undefined; return <button key={k} className={`q-slot ${it ? `r-${it.rarity}` : 'empty'}`} title={it ? `${SLOT_LABEL[k]}: ${it.name} — ${it.effectText}` : `${SLOT_LABEL[k]}: empty`} aria-label={it ? `${SLOT_LABEL[k]}: ${it.name}` : `${SLOT_LABEL[k]}: empty`} onClick={() => open('inventory')}>{it ? <ItemArt item={it} size={40} /> : <span aria-hidden="true">{SLOT_LABEL[k][0]}</span>}</button>; })}
      </div>
      <div className="row gap wrap">
        <button className="btn ghost small" onClick={() => open('sheet')}>Character sheet</button>
        <button className="btn ghost small" onClick={() => open('spellbook')}>Spellbook</button>
      </div>
    </aside>
  );
}

export function WorldPanel() {
  const g = useGame((s) => s.game)!;
  const teacher = useGame((s) => s.teacher);
  const open = useGame((s) => s.openPanel);
  const adv = adventureOf(g);
  const node = nodeOf(g);
  const stage = g.stage;
  const spec = stage ? specFor(node, stage.kind) : undefined;
  const b = stage && spec && ['preview'].includes(stage.step) ? breakdownFor(g, teacher, node, stage) : null;
  const upcoming = !b && (node.check || node.save);
  return (
    <aside className="side right" aria-label="Journal and world state">
      <h2>Quest</h2>
      <ul className="objectives">
        {g.objectivesActive.map((q) => <li key={q} className={adv.quests[q]?.main ? 'main' : ''}>{adv.quests[q]?.text}</li>)}
        {g.objectivesDone.slice(-3).map((q) => <li key={q} className="done">{adv.quests[q]?.title}</li>)}
      </ul>
      <h2>Recent clues</h2>
      <ul className="clues">{g.clues.slice(-4).reverse().map((c) => <li key={c} className={adv.clues[c]?.kind ?? ''}>{adv.clues[c]?.text}</li>)}{g.clues.length === 0 && <li className="muted">Nothing yet.</li>}</ul>
      <div className="row gap wrap">
        <button className="btn ghost small" onClick={() => open('journal')}>Journal</button>
        <button className="btn ghost small" onClick={() => open('inventory')}>Inventory</button>
        <button className="btn ghost small" onClick={() => open('map')}>Map</button>
        <button className="btn ghost small" onClick={() => open('dice')}>Dice</button>
      </div>
      {(b || upcoming) && <h2>Encounter</h2>}
      {b && <div className="enc"><p>{ABILITY_INFO[b.ability].name} · DC {b.dc}</p><p className="big-num">{pct(successChance(b.dc, b.total, b.mode))}</p><p className="muted small">chance now ({b.mode})</p></div>}
      {upcoming && !b && <p className="small">{ABILITY_INFO[(node.check ?? node.save)!.ability].name} {node.save ? 'saving throw' : 'check'} · DC {(node.check ?? node.save)!.dc + teacher.dcOffset}</p>}
      <h2>Recent rolls</h2>
      <ol className="history mini">{g.diceHistory.slice(-5).reverse().map((r) => <li key={r.id}><span className="h-purpose">{r.purpose}</span><span className="num">{r.results.join('/')} → {r.total}</span></li>)}{g.diceHistory.length === 0 && <li className="muted">No rolls yet.</li>}</ol>
    </aside>
  );
}

export function CharacterSheet() {
  const g = useGame((s) => s.game)!;
  const c = g.character;
  return (
    <div className="sheet">
      <div className="who big">
        <Portrait tint={c.portraitTint} seed={seedOf(c.id)} src={c.portrait} focus={c.portraitFocus} label={c.name} size={140} placeholder={c.placeholder} />
        <div>
          <h2>{c.name}</h2>
          <PlayerTitle />
          <p>{c.characterClass} · Level {levelForXp(g.xp)}</p>
          <button className="btn small ghost" onClick={() => useGame.getState().go('achievements')}>Achievements & titles</button>
          <p className="muted">{localize(c.biography)}</p>
          <InspirationTokens n={g.inspiration} />
        </div>
      </div>
      <Bars />
      <p className="notice small">These are your <b>character’s</b> fictional abilities. They are not a measure of your real English level — a Vocabulary of 16 does not mean B2. Your real progress is in the Language Report.</p>
      <table className="sheet-abilities">
        <caption className="sr-only">Ability scores</caption>
        <thead><tr><th scope="col">Ability</th><th scope="col" className="num">Score</th><th scope="col" className="num">Modifier</th><th scope="col">Proficiency</th><th scope="col" className="num">Mastery</th></tr></thead>
        <tbody>
          {ABILITY_KEYS.map((k) => (
            <tr key={k} className={c.proficiencies.includes(k) ? 'prof' : ''}>
              <th scope="row" className="ab-name">
                <span className="ab-title">{ABILITY_INFO[k].name}</span> <abbr className="ab-short" title={ABILITY_INFO[k].name}>{ABILITY_INFO[k].short}</abbr>
                <span className="meter thin" aria-hidden="true"><i style={{ width: `${(c.abilities[k] / 20) * 100}%` }} /></span>
              </th>
              <td className="num" data-label="Score">{c.abilities[k]}<span className="muted">/20</span></td>
              <td className="num mod" data-label="Modifier">{fmtMod(abilityModifier(c.abilities[k]))}</td>
              <td data-label="Proficiency">{c.proficiencies.includes(k) ? <span className="prof-yes">Yes · +{proficiencyBonus(g)}</span> : <span className="muted">—</span>}</td>
              <td className="num" data-label="Mastery">{g.mastery[k]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Equipment</h3>
      <ul className="sheet-gear">
        {SLOT_KEYS.map((k) => { const id = g.slots?.[k]; const it = id ? ITEMS[id] : undefined; return (
          <li key={k}>{it ? <ItemArt item={it} size={40} /> : <span className="q-slot empty" aria-hidden="true">{SLOT_LABEL[k][0]}</span>}<div><span className="slot-label">{SLOT_LABEL[k]}</span><br />{it ? <><b>{it.name}</b> <span className="small muted">{it.effectText}</span></> : <span className="muted small">empty</span>}</div></li>
        ); })}
      </ul>
      <h3>Special abilities</h3>
      <ul>{c.specialAbilities.map((a) => <li key={a.name}><b>{a.name}.</b> {localize(a.description)}</li>)}</ul>
      <h3>Conditions</h3>
      {g.conditions.length ? <ul>{g.conditions.map((id) => <li key={id}><b>{CONDITIONS[id]?.name}.</b> {CONDITIONS[id]?.description}</li>)}</ul> : <p className="muted">None.</p>}
      <h3>Spells known</h3>
      <p>{c.spells.map((s) => SPELLS[s]?.name).join(', ')}</p>
    </div>
  );
}

export function Spellbook() {
  const g = useGame((s) => s.game);
  const known = new Set(g?.character.spells ?? []);
  return (
    <div className="spellbook">
      <p className="muted small">Spells are powered by short English challenges. In combat, cast them from the Cast a spell menu. MP: {g?.mp ?? 0}/{g?.maxMp ?? 0}.</p>
      <div className="spell-grid">
        {Object.values(SPELLS).map((s) => (
          <article key={s.id} className={`spell ${known.has(s.id) ? 'known' : 'unknown'}`}>
            <h3>{s.name}</h3>
            <p className="small muted">{s.school} · {ABILITY_INFO[s.ability].name} · {s.mp} MP{!known.has(s.id) && ' · not known by this character'}</p>
            <p><b>Challenge:</b> {s.challenge}</p>
            <p><b>Effect:</b> {s.effectText}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
