import React, { useId } from 'react';
import { useGame, adventureOf } from '../../stores/game';
import { evalCond } from '../../engine/checks';
import { rng } from '../art/paint';

/** Node-based parchment map. Locations reveal themselves as the story unlocks them. */
export function WorldMap() {
  const g = useGame((s) => s.game)!;
  const travel = useGame((s) => s.travel);
  const adv = adventureOf(g);
  const id = 'm' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const r = rng(77);
  const order = ['blackhollow', 'crossroads', 'kings_road', 'bridge_of_oaths', 'ashenmoor', 'hall_of_witnesses'];
  const L = Object.fromEntries(adv.locations.map((l) => [l.id, l]));
  const visitedLocs = new Set(g.visitedNodes.map((n) => adv.nodes[n]?.location));
  const status = (lid: string) => g.location === lid ? 'current' : visitedLocs.has(lid) ? 'visited' : g.locationsUnlocked.includes(lid) ? 'available' : g.locationsDiscovered.includes(lid) ? 'rumoured' : 'hidden';
  const sides = adv.locations.filter((l) => l.sideNode && l.sideChapter === g.chapter && evalCond(l.sideWhen, g) && !(l.sideDone && g.flags.includes(l.sideDone)));

  return (
    <div className="map-wrap">
      <svg viewBox="0 0 1000 700" className="map" role="img" aria-label="Map of Ashenmoor">
        <defs>
          <radialGradient id={`${id}-p`} cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#e8d7ad" /><stop offset="0.7" stopColor="#d7bf8b" /><stop offset="1" stopColor="#8a6b3f" /></radialGradient>
          <filter id={`${id}-n`}><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0.35 0 0 0 0 0.25 0 0 0 0 0.12 0 0 0 0.35 0" /></filter>
          <filter id={`${id}-ink`}><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
        </defs>
        <rect width="1000" height="700" fill={`url(#${id}-p)`} />
        <rect width="1000" height="700" filter={`url(#${id}-n)`} />
        <g filter={`url(#${id}-ink)`} stroke="#4a3520" fill="none" strokeLinecap="round">
          {/* coastline & sea */}
          <path d="M0 640 C 120 600 200 660 320 650 C 420 640 460 690 520 700 L0 700 Z" fill="#9fb0a2" fillOpacity="0.45" strokeWidth="2" />
          {/* mountains */}
          {Array.from({ length: 22 }, (_, i) => { const x = 560 + (i % 11) * 40 + r() * 15, y = 70 + Math.floor(i / 11) * 60 + r() * 20; return <path key={i} d={`M ${x - 22} ${y + 26} L ${x} ${y - 14} L ${x + 22} ${y + 26} M ${x} ${y - 14} L ${x + 6} ${y + 26}`} strokeWidth="2" />; })}
          {/* forest */}
          {Array.from({ length: 46 }, (_, i) => { const x = 300 + r() * 220, y = 260 + r() * 200; return <g key={i}><path d={`M ${x} ${y - 14} L ${x - 9} ${y + 6} L ${x + 9} ${y + 6} Z`} fill="#4f6a4f" fillOpacity="0.5" strokeWidth="1.4" /><path d={`M ${x} ${y + 6} v 6`} strokeWidth="1.4" /></g>; })}
          {/* river */}
          <path d="M700 0 C 680 120 640 200 620 280 C 600 360 560 420 580 520 C 600 600 560 660 520 700" stroke="#3f6a7a" strokeWidth="6" strokeOpacity="0.7" />
          {/* moor hatching */}
          {Array.from({ length: 30 }, (_, i) => { const x = 60 + r() * 220, y = 430 + r() * 150; return <path key={i} d={`M ${x} ${y} q 6 -6 12 0`} strokeWidth="1.2" />; })}
        </g>
        {/* roads between nodes */}
        {order.slice(0, -1).map((a, i) => {
          const b = order[i + 1]; const A = L[a], B = L[b];
          const known = g.locationsDiscovered.includes(a) && g.locationsDiscovered.includes(b);
          if (!A || !B || !known) return null;
          return <path key={a} d={`M ${A.x} ${A.y} Q ${(A.x + B.x) / 2 + 30} ${(A.y + B.y) / 2 + 30} ${B.x} ${B.y}`} stroke="#6C2927" strokeWidth="3" strokeDasharray="8 8" fill="none" />;
        })}
        {adv.locations.map((l) => {
          const s = status(l.id);
          if (s === 'hidden') return null;
          const side = sides.find((x) => x.id === l.id);
          return (
            <g key={l.id} className={`loc ${s}`} transform={`translate(${l.x} ${l.y})`}>
              {s === 'current' && <circle r="26" fill="none" stroke="#A83224" strokeWidth="3" className="pulse" />}
              <circle r="13" fill={s === 'rumoured' ? '#d7bf8b' : s === 'available' ? '#DDA748' : '#4a3520'} stroke="#2a1d12" strokeWidth="3" />
              {s === 'rumoured' && <text y="5" textAnchor="middle" fontSize="16" fill="#2a1d12">?</text>}
              {side && <circle r="5" cx="12" cy="-12" fill="#A83224" />}
              <text y="36" textAnchor="middle" className="map-label">{s === 'rumoured' ? 'Unexplored' : l.name}</text>
            </g>
          );
        })}
        <g transform="translate(920 620)" stroke="#4a3520" fill="none" strokeWidth="2"><circle r="34" /><path d="M0 -44 L 8 0 L 0 44 L -8 0 Z" fill="#6C2927" /><text y="-50" textAnchor="middle" fontSize="16" fill="#4a3520" stroke="none">N</text></g>
        <text x="40" y="60" className="map-title">The Kingdom of Ashenmoor</text>
      </svg>
      <div className="map-legend">
        <p><span className="dot current" /> You are here <span className="dot visited" /> Visited <span className="dot available" /> Open to travel <span className="dot rumoured" /> Heard of</p>
        {sides.length > 0 ? (
          <div className="side-trips">
            <h3>Optional places nearby</h3>
            {sides.map((l) => <button key={l.id} className="choice" onClick={() => travel(l.id)}><b>{l.sideLabel ?? `Visit ${l.name}`}</b><span>{l.description} You will return to the story afterwards.</span></button>)}
          </div>
        ) : <p className="muted small">No optional places to explore right now.</p>}
        <h3>Places</h3>
        <ul className="loc-list">{adv.locations.filter((l) => status(l.id) !== 'hidden').map((l) => <li key={l.id}><b>{status(l.id) === 'rumoured' ? 'Unexplored place' : l.name}</b> <span className="muted small">— {status(l.id)}</span>{status(l.id) !== 'rumoured' && <p className="small">{l.description}</p>}</li>)}</ul>
      </div>
    </div>
  );
}
