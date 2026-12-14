import React, { useState } from 'react';
import type { Choice, SceneNode } from '../../types';
import { useGame } from '../../stores/game';
import { evalCond } from '../../engine/checks';
import { rollDice } from '../../engine/dice';

/**
 * Tavern dice tournament — a non-language activity with NO stakes: nothing is wagered,
 * no gold changes hands, and the result only grants story flags, XP and bragging rights.
 * Each round: roll three dice, choose which to keep, reroll the rest once. Highest total wins.
 */
export function DiceDuel({ node }: { node: SceneNode }) {
  const st = useGame();
  const rounds = node.activity?.rounds ?? 3;
  const opp = node.activity?.opponent ?? 'Your opponent';
  const [round, setRound] = useState(1);
  const [mine, setMine] = useState<number[] | null>(null);
  const [keep, setKeep] = useState<boolean[]>([true, true, true]);
  const [rerolled, setRerolled] = useState(false);
  const [theirs, setTheirs] = useState<number[] | null>(null);
  const [score, setScore] = useState({ me: 0, them: 0 });
  const [log, setLog] = useState<string[]>([]);
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const done = round > rounds || score.me * 2 > rounds || score.them * 2 > rounds;

  const roll = () => { setMine(rollDice(3, 6)); setKeep([true, true, true]); setRerolled(false); setTheirs(null); };
  const reroll = () => { if (!mine) return; const fresh = rollDice(3, 6); setMine(mine.map((d, i) => (keep[i] ? d : fresh[i]))); setRerolled(true); };
  const reveal = () => {
    if (!mine) return;
    // the opponent rolls three and rerolls anything below 4, once
    const first = rollDice(3, 6); const fresh = rollDice(3, 6);
    const t = first.map((d, i) => (d < 4 ? fresh[i] : d));
    setTheirs(t);
    const a = sum(mine), b = sum(t);
    const s = { me: score.me + (a > b ? 1 : 0), them: score.them + (b > a ? 1 : 0) };
    setScore(s);
    setLog([...log, `Round ${round}: you ${a} – ${b} ${opp}${a === b ? ' (a tie — nobody scores)' : ''}`]);
    setRound(round + 1);
  };

  return (
    <div className="stage-box dice-duel">
      <p className="small muted">No stakes: nothing is bet. Keep the dice you like, reroll the rest once, then compare totals. Best of {rounds}.</p>
      <p className="duel-score"><b>You {score.me}</b> · <b>{opp} {score.them}</b></p>
      {!done && (
        <>
          {mine && (
            <div className="duel-dice" role="group" aria-label="Your dice">
              {mine.map((d, i) => (
                <button key={i} className={`die-btn ${keep[i] ? 'kept' : 'loose'}`} disabled={rerolled || !!theirs} aria-pressed={keep[i]}
                  onClick={() => setKeep(keep.map((k, j) => (j === i ? !k : k)))}>
                  <span className="pip">{d}</span><small>{keep[i] ? 'keep' : 'reroll'}</small>
                </button>
              ))}
              <span className="duel-total">= {sum(mine)}</span>
            </div>
          )}
          {theirs && <p className="small">{opp} rolled {theirs.join(' + ')} = {sum(theirs)}</p>}
          <div className="row gap wrap">
            {(!mine || theirs) && <button className="btn primary" onClick={roll}>{mine ? `Round ${round}: roll` : 'Roll three dice'}</button>}
            {mine && !theirs && !rerolled && keep.some((k) => !k) && <button className="btn" onClick={reroll}>Reroll the loose dice</button>}
            {mine && !theirs && <button className="btn primary" onClick={reveal}>Stand — compare totals</button>}
          </div>
        </>
      )}
      {log.length > 0 && <ul className="duel-log small">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}
      {done && (
        <button className="btn primary" onClick={() => st.finishActivity(score.me > score.them, `Dice tournament: you ${score.me} – ${score.them} ${opp}.`)}>
          {score.me > score.them ? 'Collect your bragging rights' : 'Shake hands'}
        </button>
      )}
    </div>
  );
}

const ICON: Record<string, string> = { inn: '🏠', market: '⚖', chapel: '⛪', flask: '⚗', house: '🏚', alley: '⋯', board: '📜', well: '◎', hall: '⚑', road: '➜', person: '●' };

/** A drawn village map for hub nodes: each spot is one of the node's choices. */
export function HubMap({ node, onPick }: { node: SceneNode; onPick: (c: Choice) => void }) {
  const g = useGame((s) => s.game)!;
  const spots = node.hub?.spots ?? [];
  const byId = Object.fromEntries((node.choices ?? []).map((c) => [c.id, c]));
  const visitedChoice = (c: Choice) => g.visitedNodes.includes(c.next);
  return (
    <div className="hub-map" aria-label={`Map of ${node.hub?.title ?? 'the area'}`}>
      <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="hub-bg" aria-hidden="true">
        <defs><radialGradient id="hubp" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#e8d7ad" /><stop offset="1" stopColor="#b8995f" /></radialGradient></defs>
        <rect width="100" height="80" fill="url(#hubp)" />
        <path d="M0 52 C 20 48 35 60 50 55 S 80 50 100 62" stroke="#8a6b3f" strokeWidth="3" fill="none" strokeOpacity=".55" />
        <path d="M50 0 C 48 20 52 35 50 55 C 48 65 52 72 50 80" stroke="#8a6b3f" strokeWidth="2.2" fill="none" strokeOpacity=".5" />
        <path d="M10 30 C 25 38 35 34 50 40 S 75 42 90 66" stroke="#8a6b3f" strokeWidth="1.6" fill="none" strokeDasharray="2 2" strokeOpacity=".6" />
      </svg>
      {spots.map((s) => {
        const c = byId[s.choice];
        if (!c || !evalCond(c.when, g)) return null;
        return (
          <button key={s.choice} className={`hub-spot ${visitedChoice(c) ? 'seen' : 'new'}`} style={{ left: `${s.x}%`, top: `${(s.y / 80) * 100}%` }} onClick={() => onPick(c)} title={c.intent}>
            {s.image
              ? <span className="hub-ico hub-thumb" aria-hidden="true"><img src={`./assets/${s.image}.webp`} alt="" decoding="async" /></span>
              : <span className="hub-ico" aria-hidden="true">{ICON[s.icon ?? ''] ?? '•'}</span>}
            <span className="hub-label">{c.label}</span>
          </button>
        );
      })}
    </div>
  );
}
