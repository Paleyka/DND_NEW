import React, { useState } from 'react';
import type { CheckBreakdown, CheckResult, GameState } from '../../types';
import { ABILITY_INFO, dcLabel, fmtMod } from '../../engine/abilities';
import { successChance, describeRequired, pct } from '../../engine/probability';
import { ITEMS } from '../../content';
import { canUseItem } from '../../engine/state';
import { equippedIds } from '../../engine/checks';
import { Die } from './Die';

/** Every number shown here is the same object the engine resolves with. */
export function Breakdown({ b, attack }: { b: CheckBreakdown; attack?: boolean }) {
  const rows: [string, number][] = [
    [`${ABILITY_INFO[b.ability].name} modifier`, b.abilityMod],
    ['Proficiency bonus', b.proficiency],
    ['Language performance bonus', b.performance],
    ...b.items.map((m) => [`Item: ${m.label}`, m.value] as [string, number]),
    ...b.situational.map((m) => [m.label, m.value] as [string, number]),
  ];
  const opts = { autoNaturals: !!attack };
  const p = { normal: successChance(b.dc, b.total, 'normal', opts), advantage: successChance(b.dc, b.total, 'advantage', opts), disadvantage: successChance(b.dc, b.total, 'disadvantage', opts) };
  return (
    <div className="breakdown">
      <div className="bd-top">
        <div className="bd-dc"><span>{attack ? 'Armour Class' : 'Difficulty Class'}</span><strong>{b.dc}</strong><em>{attack ? 'to hit' : dcLabel(b.dc)}</em></div>
        <div className="bd-need"><span>You need a natural</span><strong>{describeRequired(b.dc, b.total, attack)}</strong></div>
        <div className="bd-chance"><span>Chance of success</span><strong>{pct(p[b.mode])}</strong><div className="meter"><i style={{ width: pct(p[b.mode]) }} /></div></div>
      </div>
      <table className="bd-table">
        <tbody>
          <tr><td>d20</td><td className="num">{b.mode === 'normal' ? '1 die' : `2 dice, keep ${b.mode === 'advantage' ? 'higher' : 'lower'}`}</td></tr>
          {rows.map(([l, v], i) => <tr key={i} className={v === 0 ? 'zero' : ''}><td>{l}</td><td className="num">{fmtMod(v)}</td></tr>)}
          <tr className="total"><td>Total modifier</td><td className="num">{fmtMod(b.total)}</td></tr>
        </tbody>
      </table>
      <div className="modes">
        {(['disadvantage', 'normal', 'advantage'] as const).map((m) => (
          <div key={m} className={`mode ${b.mode === m ? 'on' : ''}`}><span>{m === 'normal' ? 'Normal' : m === 'advantage' ? 'Advantage' : 'Disadvantage'}</span><strong>{pct(p[m])}</strong></div>
        ))}
      </div>
      {(b.advSources.length > 0 || b.disSources.length > 0) && (
        <p className="sources">
          {b.advSources.length > 0 && <>Advantage from: <b>{b.advSources.join(', ')}</b>. </>}
          {b.disSources.length > 0 && <>Disadvantage from: <b>{b.disSources.join(', ')}</b>. </>}
          {b.advSources.length > 0 && b.disSources.length > 0 && <>They cancel out.</>}
        </p>
      )}
    </div>
  );
}

export function ItemToggles({ g, ability, used, onToggle }: { g: GameState; ability: string; used: string[]; onToggle: (id: string) => void }) {
  const worn = equippedIds(g);
  const usable = Object.keys(g.inventory).map((id) => ITEMS[id]).filter((it) => it && (
    ((it.use.kind === 'checkBonus' || it.use.kind === 'checkAdvantage') && it.use.ability === ability)
    || (it.perChapter?.kind === 'advantage' && (it.perChapter.ability === 'any' || it.perChapter.ability === ability) && worn.includes(it.id))));
  if (!usable.length) return null;
  return (
    <div className="item-toggles">
      {usable.map((it) => {
        const can = canUseItem(g, it);
        return (
          <label key={it.id} className={`toggle ${!can.ok ? 'disabled' : ''}`}>
            <input type="checkbox" checked={used.includes(it.id)} disabled={!can.ok} onChange={() => onToggle(it.id)} />
            <span>Use {it.name} — {it.effectText}{!can.ok ? ` (${can.reason})` : ''}</span>
          </label>
        );
      })}
    </div>
  );
}

export type RerollSource = 'inspiration' | 'ward' | 'scroll' | 'dice';
const TIER_TEXT = { critical: 'Critical success — something extra goes your way.', success: '', partial: 'Partial success — you get part of what you wanted, at a cost.', failure: '', complication: 'Complication — the failure makes things harder.' } as const;
export function RollResult({ r, canInspire, canWard, canScroll, canDice, tier, onReroll, onAccept, attack }: { r: CheckResult; canInspire?: boolean; canWard?: boolean; canScroll?: boolean; canDice?: boolean; tier?: keyof typeof TIER_TEXT; onReroll?: (s: RerollSource) => void; onAccept: () => void; attack?: boolean }) {
  const [revealed, setRevealed] = useState(0);
  const b = r.breakdown;
  const done = revealed >= r.dice.length;
  return (
    <div className="roll-result">
      <div className="dice-row">
        {r.dice.map((d, i) => <Die key={i} sides={20} value={d} rollKey={`${r.at}-${i}-${r.rerolled ? 'r' : ''}`} size={r.dice.length > 1 ? 120 : 150}
          selected={r.dice.length > 1 && i === r.keptIndex} dim={r.dice.length > 1 && i !== r.keptIndex} onRevealed={() => setRevealed((x) => x + 1)} />)}
      </div>
      {done && (
        <>
          {r.dice.length > 1 && <p className="kept-note">{b.mode === 'advantage' ? 'Advantage' : 'Disadvantage'}: kept the {b.mode === 'advantage' ? 'higher' : 'lower'} die ({r.natural}).</p>}
          <p className="equation">
            <span>{r.natural}</span> <small>natural</small> {b.total >= 0 ? '+' : '−'} <span>{Math.abs(b.total)}</span> <small>modifiers</small> = <strong>{r.total}</strong> <small>vs {attack ? 'AC' : 'DC'} {b.dc}</small>
          </p>
          <div className={`verdict ${r.success ? 'win' : 'lose'}`}>{r.success ? (attack ? 'Hit!' : 'Success') : (attack ? 'Miss' : 'Failure')}{r.nat20 ? ' — natural 20!' : r.nat1 ? ' — natural 1' : ''}{r.rerolled ? ' (rerolled)' : ''}</div>
          {tier && TIER_TEXT[tier] && <p className={`tier tier-${tier}`}>{TIER_TEXT[tier]}</p>}
          {!attack && (r.nat20 || r.nat1) && <p className="small muted">House rule: a natural 20 or 1 adds a narrative twist but never changes whether a language answer was right, and never overrides the total on ordinary checks.</p>}
          <div className="row gap">
            {!r.success && !r.rerolled && canInspire && <button className="btn ghost" onClick={() => onReroll?.('inspiration')}>Spend Inspiration — reroll the kept die</button>}
            {!r.success && !r.rerolled && canWard && <button className="btn ghost" onClick={() => onReroll?.('ward')}>Use Syntax Ward — reroll</button>}
            {!r.success && !r.rerolled && canScroll && <button className="btn ghost" onClick={() => onReroll?.('scroll')}>Read the Scroll of Second Chances — reroll</button>}
            {!r.success && !r.rerolled && canDice && <button className="btn ghost" onClick={() => onReroll?.('dice')}>Throw the Dice of the Trickster — reroll (once per chapter)</button>}
            <button className="btn primary" onClick={onAccept} autoFocus>Continue</button>
          </div>
        </>
      )}
    </div>
  );
}
