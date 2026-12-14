import React, { useId } from 'react';

/**
 * Painted silhouette portrait used until real portraits are supplied.
 * Pass `src` to show a real portrait image instead.
 */
export function Portrait({ tint = '#23454A', seed = 1, src, label, size = 120, placeholder, focus, tall }: { tint?: string; seed?: number; src?: string; label: string; size?: number; placeholder?: boolean; focus?: string; tall?: boolean }) {
  const id = 'p' + useId().replace(/[^a-zA-Z0-9]/g, '');
  if (src) return (
    <span className={`portrait img ${tall ? 'tall' : ''}`} style={{ width: size, height: tall ? Math.round(size * 4 / 3) : size }}>
      <img src={src} alt={label} style={{ objectPosition: focus ?? '50% 20%' }} loading="lazy" decoding="async" />
    </span>
  );
  const hood = seed % 3;
  return (
    <div className="portrait" style={{ width: size, height: size }} role="img" aria-label={`${label}${placeholder ? ' (placeholder portrait)' : ''}`}>
      <svg viewBox="0 0 120 120">
        <defs>
          <radialGradient id={`${id}-bg`} cx="50%" cy="35%" r="70%"><stop offset="0" stopColor={tint} stopOpacity="0.95" /><stop offset="1" stopColor="#0E1119" /></radialGradient>
          <filter id={`${id}-p`}><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={seed} /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
        </defs>
        <rect width="120" height="120" fill={`url(#${id}-bg)`} />
        <g filter={`url(#${id}-p)`}>
          <path d="M14 120 C 18 92 34 82 60 80 C 86 82 102 92 106 120 Z" fill="#0b0d12" />
          {hood === 0 && <path d="M60 18 C 34 18 28 46 30 70 C 32 86 44 92 60 92 C 76 92 88 86 90 70 C 92 46 86 18 60 18 Z" fill="#0d1016" />}
          {hood === 1 && <path d="M60 22 C 40 22 36 40 38 58 C 40 74 48 84 60 84 C 72 84 80 74 82 58 C 84 40 80 22 60 22 Z M38 40 C 34 30 40 16 60 14 C 80 16 86 30 82 40 Z" fill="#0d1016" />}
          {hood === 2 && <path d="M60 16 L 30 76 Q 60 96 90 76 Z" fill="#0d1016" />}
          <ellipse cx="60" cy="60" rx="13" ry="17" fill="#000" opacity="0.65" />
          <path d={hood === 2 ? 'M60 16 L 30 76' : 'M34 66 C 30 40 40 20 60 19'} stroke={tint} strokeWidth="2" fill="none" opacity="0.9" />
          <circle cx="54" cy="58" r="1.4" fill="#DDA748" /><circle cx="66" cy="58" r="1.4" fill="#DDA748" />
        </g>
      </svg>
      {placeholder && <span className="ph-tag">Placeholder</span>}
    </div>
  );
}

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const seedOf = (s: string) => hash(s) % 997;

import type { NpcDef, GameState } from '../../types';
import { evalCond } from '../../engine/checks';

/** Name to show for an NPC: their alias until their identity is revealed. */
export function npcName(n: NpcDef, g: GameState | null): string {
  if (n.alias && n.revealWhen && g && !evalCond(n.revealWhen, g)) return n.alias;
  return n.name;
}

export function NpcPortrait({ npc, size = 92, g }: { npc: NpcDef; size?: number; g: GameState | null }) {
  return <Portrait tint={npc.tint} seed={seedOf(npc.id)} src={npc.portrait} focus={npc.portraitFocus} label={npcName(npc, g)} size={size} />;
}
