import React, { useState } from 'react';
import { useGame } from '../../stores/game';
import { DIE_TYPES } from '../../engine/dice';
import type { DieType, RollMode } from '../../types';
import { Die } from './Die';
import { successChance, describeRequired, pct, requiredRoll } from '../../engine/probability';
import { dcLabel, fmtMod, DC_LABELS } from '../../engine/abilities';

const USES: Record<number, string> = {
  4: 'Minor healing, small bonuses', 6: 'Spell damage, loot', 8: 'Weapon damage, potions', 10: 'Stronger abilities',
  12: 'Powerful attacks', 20: 'Ability checks, saves, attacks', 100: 'Exploration and treasure tables',
};

export function DiceRoller() {
  const rollFree = useGame((s) => s.rollFree);
  const history = useGame((s) => s.game?.diceHistory ?? []);
  const [die, setDie] = useState<DieType>(20);
  const [count, setCount] = useState(1);
  const [last, setLast] = useState<{ results: number[]; total: number; key: string; die: DieType } | null>(null);
  const [busy, setBusy] = useState(false);

  const roll = () => {
    if (busy) return;
    setBusy(true);
    const r = rollFree(die, count);
    setLast({ results: r.results, total: r.total, key: `${r.at}`, die });
    setTimeout(() => setBusy(false), 1100);
  };

  return (
    <div className="dice-roller">
      <section className="panel">
        <h2>Dice tray</h2>
        <div className="die-picker" role="radiogroup" aria-label="Die type">
          {DIE_TYPES.map((d) => (
            <button key={d} role="radio" aria-checked={die === d} className={`chip ${die === d ? 'on' : ''}`} onClick={() => setDie(d)} title={USES[d]}>d{d}</button>
          ))}
        </div>
        <p className="muted small">{USES[die]}</p>
        <div className="row gap center">
          <label className="field inline">Number of dice
            <input type="number" min={1} max={8} value={count} onChange={(e) => setCount(Math.max(1, Math.min(8, Number(e.target.value) || 1)))} />
          </label>
          <button className="btn primary" onClick={roll} disabled={busy}>Roll {count}d{die}</button>
        </div>
        <div className="tray">
          {last ? last.results.map((v, i) => <Die key={`${last.key}-${i}`} sides={last.die} value={v} rollKey={`${last.key}-${i}`} size={last.results.length > 3 ? 84 : 120} />) : <p className="muted">The tray is empty. Choose a die and roll.</p>}
        </div>
        {last && <p className="total-line">Total: <strong>{last.total}</strong>{last.results.length > 1 && <span className="muted"> ({last.results.join(' + ')})</span>}</p>}
      </section>
      <ProbabilityCalculator />
      <section className="panel">
        <h2>Roll history</h2>
        {history.length === 0 ? <p className="muted">No rolls yet in this adventure.</p> : (
          <ol className="history">
            {[...history].reverse().slice(0, 30).map((r) => (
              <li key={r.id}><span className="h-purpose">{r.purpose}</span><span className="h-dice">{r.count}d{r.die}: {r.results.map((v, i) => <b key={i} className={r.kept !== undefined && r.results.length > 1 ? (i === r.kept ? 'kept' : 'dropped') : ''}>{v}</b>)}</span><span className="num">{r.total}</span></li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

export function ProbabilityCalculator() {
  const [dc, setDc] = useState(15);
  const [ability, setAbility] = useState(2);
  const [prof, setProf] = useState(true);
  const [perf, setPerf] = useState(4);
  const [item, setItem] = useState(0);
  const [sit, setSit] = useState(0);
  const [mode, setMode] = useState<RollMode>('normal');
  const B = ability + (prof ? 2 : 0) + perf + item + sit;
  const p = successChance(dc, B, mode);
  return (
    <section className="panel calc">
      <h2>Probability calculator</h2>
      <div className="calc-grid">
        <label className="field">Difficulty class <b>{dc} · {dcLabel(dc)}</b>
          <input type="range" min={5} max={30} value={dc} onChange={(e) => setDc(+e.target.value)} list="dc-marks" />
          <datalist id="dc-marks">{DC_LABELS.map(([v]) => <option key={v} value={v} />)}</datalist>
        </label>
        <label className="field">Ability modifier <b>{fmtMod(ability)}</b><input type="range" min={-2} max={5} value={ability} onChange={(e) => setAbility(+e.target.value)} /></label>
        <label className="field">Language performance <b>{fmtMod(perf)}</b>
          <select value={perf} onChange={(e) => setPerf(+e.target.value)}><option value={0}>0–49% · +0</option><option value={2}>50–74% · +2</option><option value={4}>75–99% · +4</option><option value={5}>100% · +5</option></select>
        </label>
        <label className="field">Item bonus <b>{fmtMod(item)}</b><input type="range" min={0} max={4} value={item} onChange={(e) => setItem(+e.target.value)} /></label>
        <label className="field">Situational <b>{fmtMod(sit)}</b><input type="range" min={-4} max={4} value={sit} onChange={(e) => setSit(+e.target.value)} /></label>
        <label className="toggle"><input type="checkbox" checked={prof} onChange={(e) => setProf(e.target.checked)} /><span>Proficiency bonus (+2)</span></label>
      </div>
      <div className="seg" role="radiogroup" aria-label="Roll mode">
        {(['disadvantage', 'normal', 'advantage'] as RollMode[]).map((m) => <button key={m} role="radio" aria-checked={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m[0].toUpperCase() + m.slice(1)}</button>)}
      </div>
      <div className="calc-out">
        <div><span>Total modifier</span><strong>{fmtMod(B)}</strong></div>
        <div><span>Required natural roll</span><strong>{requiredRoll(dc, B) >= 21 ? '—' : describeRequired(dc, B)}</strong></div>
        <div className="big"><span>Chance of success</span><strong>{pct(p)}</strong></div>
      </div>
      <div className="meter big"><i style={{ width: pct(p) }} /></div>
      <p className="muted small">P = clamp((21 − DC + B) / 20, 0, 1). Advantage: 1 − (1 − P)². Disadvantage: P². Normal {pct(successChance(dc, B))} · Advantage {pct(successChance(dc, B, 'advantage'))} · Disadvantage {pct(successChance(dc, B, 'disadvantage'))}.</p>
    </section>
  );
}
