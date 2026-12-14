import React, { useEffect, useState } from 'react';
import { D20 } from '../art/paint';
import type { DieType } from '../../types';
import { useGame } from '../../stores/game';
import { audio } from '../../utils/audio';

/**
 * Renders a die. The RESULT IS ALWAYS DECIDED BY THE ENGINE before this
 * component mounts; the animation only reveals `value`. The tumbling faces
 * are a deterministic sequence derived from the final value, never a second
 * random roll.
 */
export function Die({ sides, value, rollKey, size = 120, selected, dim, onRevealed }: { sides: DieType; value: number; rollKey: string | number; size?: number; selected?: boolean; dim?: boolean; onRevealed?: () => void }) {
  const settings = useGame((s) => s.settings);
  const instant = settings.skipDice || settings.reducedMotion;
  const [phase, setPhase] = useState<'tumble' | 'done'>(instant ? 'done' : 'tumble');
  const [face, setFace] = useState(value);

  useEffect(() => {
    if (instant) { setPhase('done'); setFace(value); onRevealed?.(); return; }
    setPhase('tumble');
    audio.dice(1);
    const seq = Array.from({ length: 9 }, (_, i) => ((value * 7 + i * 13) % sides) + 1);
    let i = 0;
    const t = setInterval(() => {
      if (i < seq.length) { setFace(seq[i]); i++; } else { clearInterval(t); setFace(value); setPhase('done'); onRevealed?.(); }
    }, 105);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rollKey]);

  const label = sides === 100 ? `${face}` : String(face);
  return (
    <div className={`die die-${sides} ${phase} ${selected ? 'selected' : ''} ${dim ? 'dim' : ''}`} style={{ width: size, height: size }}
      role="img" aria-label={phase === 'done' ? `d${sides} shows ${value}` : `rolling d${sides}`}>
      <svg viewBox="-110 -110 220 220">
        <defs>
          <radialGradient id="dieShade" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#f2a24e" /><stop offset="0.6" stopColor="#c4542a" /><stop offset="1" stopColor="#6C2927" /></radialGradient>
        </defs>
        {sides === 20 ? <D20 cx={0} cy={0} r={100} value={label} /> : <Poly sides={sides} label={label} />}
      </svg>
      {phase === 'done' && <span className="sr-only" aria-live="polite">{value}</span>}
    </div>
  );
}

function Poly({ sides, label }: { sides: DieType; label: string }) {
  const stroke = { stroke: '#f3c983', strokeWidth: 3, strokeLinejoin: 'round' as const };
  let body: React.ReactNode;
  if (sides === 4) body = <><polygon points="0,-95 90,70 -90,70" fill="url(#dieShade)" {...stroke} /><polygon points="0,-95 0,70 -90,70" fill="#000" opacity="0.18" /></>;
  else if (sides === 6) body = <><rect x="-80" y="-80" width="160" height="160" rx="18" fill="url(#dieShade)" {...stroke} /><rect x="-62" y="-62" width="124" height="124" rx="12" fill="none" stroke="#f3c983" strokeOpacity="0.4" strokeWidth="2" /></>;
  else if (sides === 8) body = <><polygon points="0,-100 85,0 0,100 -85,0" fill="url(#dieShade)" {...stroke} /><polyline points="-85,0 85,0" stroke="#f3c983" strokeOpacity="0.5" strokeWidth="2" /><polygon points="0,0 85,0 0,100" fill="#000" opacity="0.18" /></>;
  else if (sides === 10 || sides === 100) body = <><polygon points="0,-100 85,-15 60,60 0,100 -60,60 -85,-15" fill="url(#dieShade)" {...stroke} /><polyline points="-85,-15 0,25 85,-15 M0,25 0,100" fill="none" stroke="#f3c983" strokeOpacity="0.5" strokeWidth="2" /></>;
  else body = <><polygon points="0,-100 95,-31 59,81 -59,81 -95,-31" fill="url(#dieShade)" {...stroke} /><polygon points="0,-50 48,-15 30,40 -30,40 -48,-15" fill="#e8803a" stroke="#f3c983" strokeOpacity="0.5" strokeWidth="2" /></>;
  const y = sides === 4 ? 30 : sides === 8 ? -18 : sides === 10 || sides === 100 ? -5 : 4;
  return (
    <g>
      {body}
      <text x="0" y={y} textAnchor="middle" dominantBaseline="central" fontSize={label.length > 2 ? 40 : 52} fontWeight="900" fill="#1d0c08" fontFamily="Cinzel, serif">{label}</text>
      <text x="0" y={sides === 4 ? 58 : 80} textAnchor="middle" fontSize="16" fill="#2a120d" fillOpacity="0.6" fontFamily="Cinzel, serif">d{sides}</text>
    </g>
  );
}
