import React from 'react';

/** Seeded PRNG for repeatable painted details. */
export function rng(seed: number) {
  let s = (seed % 2147483646) + 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** Shared SVG filters: painted edges and canvas grain. Ids are prefixed per drawing. */
export function PaintDefs({ id }: { id: string }) {
  return (
    <defs>
      <filter id={`${id}-paint`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id={`${id}-rough`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="turbulence" baseFrequency="0.06" numOctaves="2" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="4" />
      </filter>
      <filter id={`${id}-grain`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" />
        <feColorMatrix values="0 0 0 0 0.85  0 0 0 0 0.75  0 0 0 0 0.55  0 0 0 0.55 0" />
      </filter>
      <filter id={`${id}-blur`}><feGaussianBlur stdDeviation="18" /></filter>
      <filter id={`${id}-soft`}><feGaussianBlur stdDeviation="4" /></filter>
      <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" /><stop offset="0.35" stopColor="#DDA748" stopOpacity="0.45" /><stop offset="1" stopColor="#D96A2D" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-ember`}><stop offset="0" stopColor="#ffb35c" stopOpacity="0.9" /><stop offset="1" stopColor="#A83224" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-cold`}><stop offset="0" stopColor="#e9f2e2" stopOpacity="0.9" /><stop offset="0.4" stopColor="#9fc0b0" stopOpacity="0.35" /><stop offset="1" stopColor="#23454A" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-vignette`} cx="50%" cy="45%" r="75%"><stop offset="0.55" stopColor="#0E1119" stopOpacity="0" /><stop offset="1" stopColor="#0E1119" stopOpacity="0.92" /></radialGradient>
      <linearGradient id={`${id}-fog`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9aa7a6" stopOpacity="0" /><stop offset="0.5" stopColor="#9aa7a6" stopOpacity="0.22" /><stop offset="1" stopColor="#9aa7a6" stopOpacity="0" /></linearGradient>
    </defs>
  );
}

export const Glow = ({ id, x, y, r, kind = 'glow', o = 1 }: { id: string; x: number; y: number; r: number; kind?: 'glow' | 'ember' | 'cold'; o?: number }) => (
  <circle cx={x} cy={y} r={r} fill={`url(#${id}-${kind})`} opacity={o} />
);

/** A hooded figure in silhouette; the lantern hand is optional. */
export function Figure({ x, y, s = 1, fill = '#0b0d13', lantern, id, rim = '#B99A58', facing = 1 }: { x: number; y: number; s?: number; fill?: string; lantern?: boolean; id: string; rim?: string; facing?: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
      <path d="M0 -150 C -22 -150 -32 -128 -30 -108 C -46 -96 -52 -60 -56 -20 L -62 0 L 62 0 L 56 -20 C 52 -60 46 -96 30 -108 C 32 -128 22 -150 0 -150 Z" fill={fill} />
      <path d="M -26 -112 C -18 -140 18 -140 26 -112" fill="none" stroke={rim} strokeOpacity="0.45" strokeWidth="2" />
      <ellipse cx="0" cy="-116" rx="13" ry="15" fill="#05060a" />
      {lantern && (
        <g transform="translate(40 -52)">
          <line x1="0" y1="-20" x2="0" y2="-8" stroke="#3a2a18" strokeWidth="2" />
          <rect x="-7" y="-8" width="14" height="18" rx="2" fill="#ffcf73" stroke="#5a3d1e" strokeWidth="2" />
          <Glow id={id} x={0} y={2} r={42} />
        </g>
      )}
    </g>
  );
}

export function Tree({ x, y, h, seed, fill = '#0f1712', lean = 0 }: { x: number; y: number; h: number; seed: number; fill?: string; lean?: number }) {
  const r = rng(seed);
  const w = h * 0.07;
  const branches = Array.from({ length: 5 }, (_, i) => {
    const by = y - h * (0.45 + i * 0.1);
    const dir = i % 2 ? 1 : -1;
    const len = h * (0.25 + r() * 0.2);
    return `M ${x + lean * (y - by) / h} ${by} q ${dir * len * 0.4} ${-len * 0.25} ${dir * len} ${-len * (0.1 + r() * 0.4)}`;
  });
  return (
    <g>
      <path d={`M ${x - w} ${y} C ${x - w * 0.6} ${y - h * 0.4}, ${x - w * 0.3 + lean} ${y - h * 0.7}, ${x + lean} ${y - h} C ${x + w * 0.3 + lean} ${y - h * 0.7}, ${x + w * 0.6} ${y - h * 0.4}, ${x + w} ${y} Z`} fill={fill} />
      {branches.map((d, i) => <path key={i} d={d} stroke={fill} strokeWidth={w * (0.5 - i * 0.06)} fill="none" strokeLinecap="round" />)}
    </g>
  );
}

export function Mountains({ y, h, seed, fill, w = 1200 }: { y: number; h: number; seed: number; fill: string; w?: number }) {
  const r = rng(seed);
  let d = `M 0 ${y}`;
  for (let x = 0; x <= w; x += 60) d += ` L ${x + r() * 30} ${y - h * (0.3 + r() * 0.7)}`;
  d += ` L ${w} ${y + 400} L 0 ${y + 400} Z`;
  return <path d={d} fill={fill} />;
}

export function Embers({ n, seed, w = 1200, h = 600 }: { n: number; seed: number; w?: number; h?: number }) {
  const r = rng(seed);
  return (
    <g className="embers">
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={r() * w} cy={h * 0.5 + r() * h * 0.5} r={1 + r() * 2.2} fill={i % 3 ? '#ffb35c' : '#DDA748'}
          style={{ animationDelay: `${(r() * 8).toFixed(2)}s`, animationDuration: `${(6 + r() * 6).toFixed(2)}s` }} />
      ))}
    </g>
  );
}

/** Icosahedron projection: the d20 used across the interface and the art. */
export function D20({ cx, cy, r, value, rot = 0, tone = 'ember', showNums = true }: { cx: number; cy: number; r: number; value?: number | string; rot?: number; tone?: 'ember' | 'stone' | 'amber'; showNums?: boolean }) {
  const P = {
    T: [0, -r], UR: [0.866 * r, -0.5 * r], LR: [0.866 * r, 0.5 * r], B: [0, r], LL: [-0.866 * r, 0.5 * r], UL: [-0.866 * r, -0.5 * r],
    IL: [-0.52 * r, -0.26 * r], IR: [0.52 * r, -0.26 * r], IB: [0, 0.56 * r],
  } as const;
  const pal = tone === 'stone'
    ? ['#a9a69c', '#8f8c83', '#77766F', '#6a6962', '#5b5a54', '#4c4b46', '#3f3e3a', '#34332f']
    : tone === 'amber'
      ? ['#f5c46f', '#e9a948', '#DDA748', '#c88a2e', '#b07326', '#965f20', '#7c4c1a', '#633c15']
      : ['#f2a24e', '#e8803a', '#D96A2D', '#c4542a', '#A83224', '#8e2a22', '#6C2927', '#55201f'];
  const faces: [keyof typeof P, keyof typeof P, keyof typeof P, number][] = [
    ['T', 'UL', 'IL', 0], ['T', 'IL', 'IR', 1], ['T', 'UR', 'IR', 3], ['UL', 'LL', 'IL', 2], ['UR', 'LR', 'IR', 5],
    ['IL', 'LL', 'IB', 4], ['IR', 'LR', 'IB', 6], ['LL', 'B', 'IB', 5], ['LR', 'B', 'IB', 7], ['IL', 'IR', 'IB', 2],
  ];
  const pt = (k: keyof typeof P) => P[k].join(',');
  const cen = (a: keyof typeof P, b: keyof typeof P, c: keyof typeof P) => [(P[a][0] + P[b][0] + P[c][0]) / 3, (P[a][1] + P[b][1] + P[c][1]) / 3];
  const small = [['T', 'IL', 'IR', '8'], ['UL', 'LL', 'IL', '12'], ['UR', 'LR', 'IR', '4'], ['LL', 'B', 'IB', '16'], ['LR', 'B', 'IB', '2']] as const;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      {faces.map(([a, b, c, s], i) => <polygon key={i} points={`${pt(a)} ${pt(b)} ${pt(c)}`} fill={pal[s]} stroke={pal[0]} strokeOpacity="0.55" strokeWidth={Math.max(1, r * 0.012)} strokeLinejoin="round" />)}
      <polygon points={`${pt('T')} ${pt('UR')} ${pt('LR')} ${pt('B')} ${pt('LL')} ${pt('UL')}`} fill="none" stroke="#f3c983" strokeOpacity="0.8" strokeWidth={Math.max(1.5, r * 0.02)} strokeLinejoin="round" />
      {showNums && small.map(([a, b, c, n]) => { const [x, y] = cen(a, b, c); return <text key={n} x={x} y={y} fontSize={r * 0.17} textAnchor="middle" dominantBaseline="central" fill="#2a120d" fillOpacity="0.55" fontFamily="Cinzel, serif">{n}</text>; })}
      {value !== undefined && (() => { const [x, y] = cen('IL', 'IR', 'IB'); return <text x={x} y={y + r * 0.02} fontSize={r * (String(value).length > 1 ? 0.3 : 0.36)} fontWeight="900" textAnchor="middle" dominantBaseline="central" fill="#1d0c08" fontFamily="Cinzel, serif">{value}</text>; })()}
    </g>
  );
}
