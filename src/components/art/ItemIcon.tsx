import React from 'react';
import type { Rarity } from '../../types';

export const RARITY_COLOR: Record<Rarity, string> = {
  common: '#77766F', uncommon: '#5f8f7a', rare: '#4f7fa8', epic: '#A83224', legendary: '#DDA748',
};

/** Small engraved-style item icons. */
export function ItemIcon({ icon, rarity = 'common', size = 44 }: { icon: string; rarity?: Rarity; size?: number }) {
  const c = RARITY_COLOR[rarity];
  const s = { stroke: '#DFCCA1', strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const art: Record<string, React.ReactNode> = {
    lantern: <><path d="M16 14h16M18 14l-2 18h16l-2-18M20 32v4h8v-4M24 8v6" {...s} /><circle cx="24" cy="23" r="4" fill="#DDA748" /></>,
    book: <><path d="M10 12h12a4 4 0 0 1 4 4v20a3 3 0 0 0-3-3H10zM38 12H28a4 4 0 0 0-2 2" {...s} /><path d="M38 12v21H28a3 3 0 0 0-2 3" {...s} /><path d="M30 20q3 -4 5 0" stroke="#D96A2D" strokeWidth="2" fill="none" /></>,
    ring: <><circle cx="24" cy="28" r="9" {...s} /><path d="M19 17l5-6 5 6z" fill="#cfd8e0" stroke="#DFCCA1" strokeWidth="1.5" /></>,
    stone: <><path d="M10 28c0-8 8-14 15-14s13 6 13 13-7 11-15 11-13-3-13-10z" {...s} /><path d="M18 26q6 -4 12 0" stroke="#9fc0b0" strokeWidth="2" fill="none" /></>,
    quill: <><path d="M14 36L34 12c4 6 0 16-10 18l-6 2" {...s} /><path d="M12 38l4-4" {...s} /></>,
    ward: <><rect x="12" y="10" width="24" height="28" rx="3" {...s} /><path d="M17 18h14M17 24h10M17 30h14" stroke="#DDA748" strokeWidth="2" /></>,
    potion: <><path d="M20 8h8M21 8v8l-7 10a8 8 0 0 0 7 12h6a8 8 0 0 0 7-12l-7-10V8" {...s} /><path d="M16 28h16a6 6 0 0 1-5 8h-6a6 6 0 0 1-5-8z" fill="#A83224" /></>,
    vial: <><path d="M21 8h6v18a6 6 0 1 1-6 0z" {...s} /><circle cx="24" cy="31" r="4" fill="#4f7fa8" /></>,
    bread: <><path d="M10 30c0-10 8-14 14-14s14 4 14 14v4H10z" {...s} /><path d="M18 22l2 4M24 20l1 4M30 22l-1 4" {...s} /></>,
    crown: <><path d="M10 34l2-18 7 8 5-12 5 12 7-8 2 18z" {...s} /><ellipse cx="24" cy="34" rx="14" ry="3" stroke="#DDA748" fill="none" strokeWidth="2" /></>,
    clapper: <><path d="M24 8v8M18 16h12l-2 14a4 4 0 0 1-8 0z" {...s} /><circle cx="24" cy="36" r="4" fill="#77766F" stroke="#DFCCA1" strokeWidth="2" /></>,
    token: <><circle cx="24" cy="24" r="13" {...s} /><path d="M16 24q8 -6 16 0q-8 6 -16 0" stroke="#DDA748" strokeWidth="2" fill="none" /><path d="M16 24h16" stroke="#DDA748" strokeWidth="2" /></>,
    armour: <><path d="M14 12l10-4 10 4v12c0 8-6 13-10 15-4-2-10-7-10-15z" {...s} /><path d="M18 18h12M18 23h12M18 28h12" stroke="#77766F" strokeWidth="2" /></>,
  };
  return (
    <svg className="item-icon" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="8" fill="#141922" stroke={c} strokeWidth="2" />
      {art[icon] ?? <circle cx="24" cy="24" r="8" {...s} />}
    </svg>
  );
}

/** Painted item illustration when available, engraved icon otherwise. */
export function ItemArt({ item, size = 52 }: { item: { icon: string; rarity: Rarity; image?: string; name: string }; size?: number }) {
  if (item.image) {
    return (
      <span className={`item-art r-${item.rarity}`} style={{ width: size, height: size }}>
        <img src={item.image} alt="" width={size} height={size} loading="lazy" decoding="async" />
      </span>
    );
  }
  return <ItemIcon icon={item.icon} rarity={item.rarity} size={size} />;
}
