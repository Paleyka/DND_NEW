import React, { useId } from 'react';
import { PaintDefs, Glow, Figure, Tree, Mountains, Embers, D20, rng } from './paint';

/**
 * Painted scenes, drawn as layered SVG with displacement "brush" edges and
 * canvas grain. These are clearly original placeholder illustrations; any
 * scene can be replaced with a real painting by passing `image`
 * (e.g. from public/assets/scenes/<key>.webp).
 */
/** Painted backgrounds supplied by the project owner (public/assets/scenes/<file>.webp and <file>-960.webp). */
const SCENE_IMAGES: Record<string, string> = {
  village: 'square', belltower: 'square', yard: 'alley',
  inn: 'inn', room: 'corridor', letter: 'letter',
  woods: 'woods', woods_voice: 'woods', glade: 'woods', oak: 'woods', sleepers: 'woods',
  bridge: 'bridge', archive: 'archive', archive_gate: 'archive',
  title: 'title',
};

export function SceneArt({ scene, className, image, label }: { scene: string; className?: string; image?: string; label?: string }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = `s${raw}`;
  const [failed, setFailed] = React.useState<string | null>(null);
  const file = SCENE_IMAGES[scene];
  if (image) return <div className={`scene ${className ?? ''}`}><img src={image} alt={label ?? ''} /></div>;
  if (file && failed !== file) {
    const base = `./assets/scenes/${file}`;
    return (
      <div className={`scene painted ${className ?? ''}`}>
        <img src={`${base}.webp`} srcSet={`${base}-960.webp 960w, ${base}.webp 1672w`} sizes={className?.includes('banner') || className?.includes('title-art') ? '100vw' : '(max-width: 700px) 100vw, 900px'}
          alt={label ?? `Painted scene: ${scene}`} decoding="async" onError={() => setFailed(file)} />
        <div className="fog fog-a" /><div className="fog fog-b" />
      </div>
    );
  }
  return (
    <div className={`scene ${className ?? ''}`} role="img" aria-label={label ?? `Painted scene: ${scene}`}>
      <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
        <PaintDefs id={id} />
        {renderScene(scene, id)}
        <rect width="1200" height="600" filter={`url(#${id}-grain)`} opacity="0.13" />
        <rect width="1200" height="600" fill={`url(#${id}-vignette)`} />
      </svg>
      <div className="fog fog-a" /><div className="fog fog-b" />
    </div>
  );
}

const sky = (id: string, a: string, b: string, c = '#0E1119') => (
  <>
    <defs><linearGradient id={`${id}-sky`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="0.55" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
    <rect width="1200" height="600" fill={`url(#${id}-sky)`} />
  </>
);
const moon = (id: string, x: number, y: number, r = 52) => (
  <g>
    <Glow id={id} x={x} y={y} r={r * 4} kind="cold" o={0.55} />
    <circle cx={x} cy={y} r={r} fill="#e8dcb8" filter={`url(#${id}-rough)`} />
    <circle cx={x + r * 0.25} cy={y - r * 0.15} r={r * 0.22} fill="#cfc29d" opacity="0.6" />
    <circle cx={x - r * 0.3} cy={y + r * 0.3} r={r * 0.14} fill="#cfc29d" opacity="0.5" />
  </g>
);
const clouds = (id: string, seed: number, y: number, fill = '#1d2a38') => {
  const r = rng(seed);
  return <g filter={`url(#${id}-blur)`} opacity="0.85">{Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={r() * 1200} cy={y + r() * 90} rx={150 + r() * 200} ry={30 + r() * 30} fill={fill} />)}</g>;
};

function Village({ id, belltower }: { id: string; belltower?: boolean }) {
  const r = rng(4);
  return (
    <g>
      {sky(id, '#172332', '#23454A')}
      {clouds(id, 2, 60)}
      {moon(id, 930, 120)}
      <g filter={`url(#${id}-paint)`}>
        <Mountains y={380} h={120} seed={5} fill="#1a2633" />
        <Mountains y={430} h={70} seed={9} fill="#141d27" />
        {/* chapel with clock tower */}
        <rect x="230" y="190" width="90" height="270" fill="#0f141c" />
        <path d="M222 192 L275 110 L328 192 Z" fill="#0c1017" />
        <circle cx="275" cy="235" r="28" fill="#DFCCA1" opacity="0.9" />
        <line x1="275" y1="235" x2="271" y2="213" stroke="#1b130c" strokeWidth="4" strokeLinecap="round" />
        <line x1="275" y1="235" x2="258" y2="227" stroke="#1b130c" strokeWidth="3" strokeLinecap="round" />
        {belltower && <path d="M250 300 q25 -40 50 0 v20 h-50 z" fill="#3b3326" />}
        {/* houses */}
        {Array.from({ length: 11 }, (_, i) => {
          const x = 330 + i * 78 + r() * 20, w = 70 + r() * 25, h = 70 + r() * 60, y = 470 - h;
          const lit = i === 3;
          return (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h + 40} fill={i % 2 ? '#10161f' : '#0d121a'} />
              <path d={`M ${x - 8} ${y} L ${x + w / 2} ${y - 40 - r() * 20} L ${x + w + 8} ${y} Z`} fill="#0a0e14" />
              <rect x={x + w * 0.35} y={y + h * 0.35} width={w * 0.28} height={h * 0.28} fill={lit ? '#f0b85a' : '#1b2431'} />
              {lit && <Glow id={id} x={x + w * 0.5} y={y + h * 0.5} r={110} />}
            </g>
          );
        })}
        <rect x="0" y="500" width="1200" height="100" fill="#090c12" />
        <path d="M0 520 Q 300 490 600 540 T 1200 520 L1200 600 L0 600 Z" fill="#07090e" />
      </g>
      <rect y="380" width="1200" height="160" fill={`url(#${id}-fog)`} />
    </g>
  );
}

function Inn({ id, variant }: { id: string; variant?: 'room' | 'letter' }) {
  return (
    <g>
      <rect width="1200" height="600" fill="#1a120d" />
      <g filter={`url(#${id}-paint)`}>
        {/* beams */}
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 300 - 40} y="0" width="34" height="600" fill="#120c08" />)}
        <rect x="0" y="70" width="1200" height="34" fill="#0f0a07" />
        {variant === 'room' ? (
          <>
            <rect x="760" y="120" width="190" height="210" fill="#23454A" />
            <path d="M760 120 h190 v210 h-190z" fill="none" stroke="#2b1d12" strokeWidth="14" />
            <Glow id={id} x={855} y={225} r={260} kind="cold" o={0.6} />
            <rect x="200" y="360" width="460" height="120" fill="#4a3424" />
            <rect x="200" y="330" width="120" height="60" rx="18" fill="#cbb994" />
            <rect x="300" y="345" width="360" height="45" fill="#6C2927" />
          </>
        ) : (
          <>
            {/* hearth */}
            <path d="M80 600 V 250 Q 230 180 380 250 V 600 Z" fill="#2a1d14" />
            <path d="M130 600 V 330 Q 230 280 330 330 V 600 Z" fill="#0b0705" />
            <path d="M170 560 Q 200 470 230 520 Q 250 430 280 540 Q 300 490 300 560 Z" fill="#D96A2D" />
            <path d="M200 560 Q 220 500 235 530 Q 250 480 265 560 Z" fill="#ffd27a" />
            <Glow id={id} x={235} y={500} r={330} kind="ember" o={0.9} />
            {/* table + candle + letter */}
            <rect x="640" y="430" width="420" height="24" fill="#3a2718" />
            <rect x="670" y="454" width="18" height="146" fill="#24170f" /><rect x="1010" y="454" width="18" height="146" fill="#24170f" />
            <rect x="890" y="380" width="14" height="50" fill="#e9dcc0" />
            <path d="M897 366 q8 8 0 16 q-8 -8 0 -16z" fill="#ffd27a" />
            <Glow id={id} x={897} y={372} r={170} />
            <path d="M760 424 l90 -10 l8 14 l-92 8 z" fill="#DFCCA1" transform={variant === 'letter' ? 'translate(-40 -4) scale(1.05)' : ''} />
            <circle cx="812" cy="421" r="5" fill="#141414" />
          </>
        )}
        {/* hanging lantern */}
        <line x1="600" y1="104" x2="600" y2="170" stroke="#0b0705" strokeWidth="3" />
        <rect x="586" y="170" width="28" height="36" rx="4" fill="#f0b85a" stroke="#3a2718" strokeWidth="4" />
        <Glow id={id} x={600} y={190} r={140} o={0.8} />
        {variant !== 'room' && <Figure id={id} x={1110} y={600} s={1.6} fill="#0a0706" rim="#D96A2D" facing={-1} />}
      </g>
    </g>
  );
}

function Woods({ id, mode }: { id: string; mode: 'woods' | 'voice' | 'glade' | 'oak' | 'sleepers' }) {
  const r = rng(mode.length * 7);
  return (
    <g>
      {sky(id, mode === 'voice' ? '#1c3a33' : '#172332', mode === 'sleepers' ? '#3b3a3a' : '#23454A')}
      {mode !== 'voice' && moon(id, 220, 110, 40)}
      {clouds(id, 6, 40, '#14202b')}
      {mode === 'sleepers' && <g filter={`url(#${id}-paint)`}>
        <Mountains y={330} h={60} seed={12} fill="#1c2733" />
        <path d="M900 330 v-90 h16 v-30 l10 -16 l10 16 v30 h14 v-60 l12 -20 l12 20 v60 h14 v90z" fill="#0b0e14" />
        <rect x="944" y="250" width="6" height="8" fill="#f0b85a" />
      </g>}
      <g filter={`url(#${id}-paint)`}>
        {Array.from({ length: 9 }, (_, i) => <Tree key={i} x={i * 150 + r() * 60} y={520} h={320 + r() * 120} seed={i + 3} fill="#16211c" lean={(r() - 0.5) * 40} />)}
        {mode === 'oak' && (
          <g>
            <path d="M520 560 C 500 380 470 260 560 160 C 640 120 700 200 690 300 C 680 400 690 480 720 560 Z" fill="#2a2a24" />
            <path d="M575 470 C 570 400 590 360 610 360 C 630 360 650 400 645 470 Z" fill="#0b0705" />
            <Glow id={id} x={610} y={420} r={150} o={0.8} />
            {[0, 1, 2].map((i) => <ellipse key={i} cx={460 + i * 150} cy={548} rx={22} ry={10} fill="#cfc7b2" />)}
          </g>
        )}
        {Array.from({ length: 6 }, (_, i) => <Tree key={'f' + i} x={i * 230 + 40} y={600} h={520 + r() * 80} seed={i + 30} fill="#0a100d" lean={(r() - 0.5) * 60} />)}
        <path d="M0 540 Q 400 500 600 560 T 1200 540 V 600 H 0 Z" fill="#070a08" />
      </g>
      {(mode === 'woods' || mode === 'glade' || mode === 'voice') && Array.from({ length: mode === 'glade' ? 12 : 6 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x = mode === 'glade' ? 600 + Math.cos(a) * 330 : 500 + i * 110;
        const y = mode === 'glade' ? 430 + Math.sin(a) * 70 : 330 + (i % 2) * 40;
        return <g key={i}><Glow id={id} x={x} y={y} r={mode === 'glade' ? 60 : 40} o={0.9} /><rect x={x - 5} y={y - 7} width="10" height="14" rx="2" fill="#ffd27a" /></g>;
      })}
      {mode === 'voice' && Array.from({ length: 5 }, (_, i) => <g key={i} opacity="0.85"><circle cx={260 + i * 190} cy={220 + (i % 2) * 60} r="5" fill="#cfe8a8" /><circle cx={278 + i * 190} cy={220 + (i % 2) * 60} r="5" fill="#cfe8a8" /></g>)}
      {mode === 'sleepers' && Array.from({ length: 9 }, (_, i) => <Figure key={i} id={id} x={250 + i * 75} y={520 - i * 18} s={0.55 - i * 0.025} lantern fill="#0b0d13" rim="#DFCCA1" />)}
      {mode === 'glade' && <Figure id={id} x={600} y={470} s={0.5} fill="#0b0d13" />}
      <rect y="380" width="1200" height="200" fill={`url(#${id}-fog)`} />
    </g>
  );
}

function Bridge({ id }: { id: string }) {
  return (
    <g>
      {sky(id, '#1d2c3a', '#3a4a55')}
      {clouds(id, 13, 70)}
      {moon(id, 980, 90, 36)}
      <g filter={`url(#${id}-paint)`}>
        <path d="M960 200 v-70 h14 v-26 l9 -14 l9 14 v26 h12 v-50 l11 -17 l11 17 v50 h12 v70z" fill="#121822" />
        <rect x="1004" y="140" width="5" height="7" fill="#f0b85a" />
        <path d="M0 230 L 330 250 L 300 600 L 0 600 Z" fill="#1b232c" />
        <path d="M1200 230 L 870 250 L 900 600 L 1200 600 Z" fill="#1b232c" />
        <path d="M300 600 L 330 250 L 870 250 L 900 600 Z" fill="#0c1218" />
        <path d="M330 420 Q 600 520 870 420 L 870 600 L 330 600 Z" fill="#23454A" opacity="0.7" />
        {/* the bridge arch, broken in the middle */}
        <path d="M250 300 H 560 L 548 330 Q 450 330 400 420 L 380 420 Q 330 340 250 340 Z" fill="#4a4a45" />
        <path d="M650 300 H 950 V 340 Q 870 340 820 420 L 800 420 Q 760 330 662 330 Z" fill="#4a4a45" />
        <path d="M560 300 L 590 315 L 575 330 L 548 330 Z" fill="#3d3d38" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={270 + i * 60} y={284} width="14" height="18" fill="#57564f" />)}
        <path d="M600 330 L 610 600" stroke="#7f9a9b" strokeWidth="2" opacity="0.4" />
        {/* knight */}
        <g transform="translate(600 300)">
          <path d="M-20 0 L -24 -70 Q -26 -95 0 -100 Q 26 -95 24 -70 L 20 0 Z" fill="#2c302f" />
          <rect x="-13" y="-128" width="26" height="30" rx="8" fill="#3a3f3d" />
          <rect x="-9" y="-116" width="18" height="3" fill="#0b0b0b" />
          <path d="M28 -100 L 36 10" stroke="#a9a69c" strokeWidth="5" />
          <path d="M-46 -80 q 20 -10 22 0 v 40 q -12 18 -22 0 z" fill="#5b5a54" />
        </g>
      </g>
      <rect y="380" width="1200" height="220" fill={`url(#${id}-fog)`} />
    </g>
  );
}

function Archive({ id, gate }: { id: string; gate?: boolean }) {
  const r = rng(21);
  return (
    <g>
      <rect width="1200" height="600" fill="#0f1214" />
      <g filter={`url(#${id}-paint)`}>
        {Array.from({ length: 6 }, (_, c) => (
          <g key={c}>
            <rect x={c * 210 - 20} y="40" width="180" height="520" fill="#1c1611" />
            {Array.from({ length: 7 }, (_, s) => (
              <g key={s}>
                <rect x={c * 210 - 20} y={70 + s * 70} width="180" height="8" fill="#2b2017" />
                {Array.from({ length: 9 }, (_, b) => <rect key={b} x={c * 210 - 14 + b * 19} y={70 + s * 70 - 40 - r() * 14} width={14} height={40 + r() * 14} fill={['#3a2a1d', '#4a2a22', '#23454A', '#3b3326', '#5a3d1e'][(b + s + c) % 5]} />)}
              </g>
            ))}
          </g>
        ))}
        {gate ? (
          <g>
            <rect x="420" y="120" width="360" height="480" fill="#0b0c0e" />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={430 + i * 40} y="130" width="8" height="470" fill="#26282b" />)}
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x="420" y={160 + i * 70} width="360" height="7" fill="#26282b" />)}
            <circle cx="600" cy="340" r="36" fill="#6C2927" /><circle cx="600" cy="340" r="24" fill="none" stroke="#B99A58" strokeWidth="3" />
            <Glow id={id} x={600} y={340} r={160} kind="ember" o={0.5} />
          </g>
        ) : (
          <g>
            <rect x="300" y="420" width="600" height="26" fill="#3a2718" />
            <rect x="330" y="446" width="22" height="154" fill="#24170f" /><rect x="850" y="446" width="22" height="154" fill="#24170f" />
            <path d="M400 418 l120 -8 l6 10 l-124 8 z" fill="#DFCCA1" /><path d="M560 414 l100 4 l-2 10 l-100 -4 z" fill="#cdb98e" /><rect x="690" y="398" width="70" height="20" fill="#5a3d1e" />
            <rect x="790" y="368" width="12" height="52" fill="#e9dcc0" /><path d="M796 354 q7 7 0 14 q-7 -7 0 -14z" fill="#ffd27a" />
            <Glow id={id} x={796} y={362} r={260} o={0.9} />
          </g>
        )}
      </g>
    </g>
  );
}

function Throne({ id, mode }: { id: string; mode: 'throne' | 'dawn' | 'shatter' | 'crowned' | 'castle' }) {
  if (mode === 'castle') {
    return (
      <g>
        {sky(id, '#172332', '#2a3340')}
        {clouds(id, 31, 90)}
        {moon(id, 240, 120, 30)}
        <g filter={`url(#${id}-paint)`}>
          <Mountains y={480} h={80} seed={40} fill="#141c26" />
          <path d="M380 600 L 450 330 L 520 300 L 600 330 L 700 300 L 790 340 L 840 600 Z" fill="#0d1117" />
          <path d="M480 330 v-150 h30 v-40 l20 -30 l20 30 v40 h24 v-60 l24 -40 l24 40 v60 h30 v150z" fill="#0a0d12" />
          <path d="M680 320 v-110 h22 v-30 l15 -22 l15 22 v30 h22 v110z" fill="#0a0d12" />
          <rect x="590" y="178" width="10" height="16" fill="#f0b85a" /><Glow id={id} x={595} y={186} r={70} />
        </g>
        <rect y="420" width="1200" height="180" fill={`url(#${id}-fog)`} />
      </g>
    );
  }
  const ground = mode === 'crowned' ? '#2a0c0b' : mode === 'dawn' ? '#3a2a18' : '#141016';
  return (
    <g>
      <rect width="1200" height="600" fill={ground} />
      {mode === 'dawn' && <rect width="1200" height="600" fill="#DDA748" opacity="0.18" />}
      <g filter={`url(#${id}-paint)`}>
        {[90, 290, 860, 1060].map((x, i) => <g key={i}><rect x={x} y="0" width="70" height="600" fill={mode === 'dawn' ? '#4a3a28' : '#1d181c'} /><rect x={x - 10} y="500" width="90" height="100" fill="#120e10" /></g>)}
        {[0, 1, 2].map((i) => <path key={i} d={`M ${470 + i * 90} 40 v 120 q 30 -40 60 0 v -120 z`} fill={mode === 'dawn' ? '#f0c97a' : '#23454A'} opacity={mode === 'dawn' ? 0.9 : 0.5} />)}
        <path d="M0 520 H 1200 V 600 H 0 Z" fill="#0c090b" />
        <path d="M420 520 L 460 480 H 740 L 780 520 Z" fill="#1d1418" />
        {/* throne */}
        <path d="M530 480 V 270 Q 600 200 670 270 V 480 Z" fill="#3a1614" />
        <path d="M545 470 V 285 Q 600 230 655 285 V 470 Z" fill="#6C2927" />
        {/* the hollow crown */}
        <g transform={mode === 'crowned' ? 'translate(600 300)' : 'translate(600 330)'}>
          <path d="M-46 0 L -50 -40 L -28 -18 L 0 -52 L 28 -18 L 50 -40 L 46 0 Z" fill="none" stroke="#f0d08a" strokeWidth="6" strokeLinejoin="round" />
          <ellipse cx="0" cy="0" rx="46" ry="9" fill="none" stroke="#f0d08a" strokeWidth="5" />
        </g>
        {mode !== 'crowned' && <Figure id={id} x={600} y={480} s={0.75} fill="#0d0a0c" rim="#A83224" />}
        {mode === 'crowned' && <Figure id={id} x={600} y={520} s={1.4} fill="#0b0607" rim="#DDA748" />}
        {/* bed of the princess */}
        {mode !== 'crowned' && <g><rect x="760" y="440" width="170" height="40" fill="#DFCCA1" /><rect x="760" y="420" width="44" height="26" rx="8" fill="#efe3c6" /><rect x="752" y="480" width="186" height="16" fill="#3a2718" /></g>}
        {/* sleepers along the walls */}
        {mode !== 'crowned' && [180, 230, 380, 960, 1010, 1130].map((x, i) => <Figure key={i} id={id} x={x} y={520} s={0.5} lantern={mode !== 'dawn' || i % 2 === 0} fill="#100c0e" rim="#B99A58" />)}
      </g>
      <Glow id={id} x={600} y={315} r={mode === 'shatter' ? 420 : 200} kind={mode === 'crowned' ? 'ember' : 'glow'} o={mode === 'dawn' ? 1 : 0.8} />
      {mode === 'shatter' && Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2, d = 120 + (i % 5) * 70; return <circle key={i} cx={600 + Math.cos(a) * d} cy={315 + Math.sin(a) * d * 0.6} r={4 + (i % 3) * 2} fill={['#ffd27a', '#9fc0b0', '#D96A2D', '#DFCCA1', '#cfe8a8'][i % 5]} />; })}
      {mode === 'crowned' && <Embers n={30} seed={8} />}
    </g>
  );
}

function Title({ id }: { id: string }) {
  return (
    <g>
      {sky(id, '#172332', '#23454A', '#0b0e16')}
      <Glow id={id} x={760} y={250} r={420} o={0.85} />
      <g filter={`url(#${id}-paint)`}>
        {/* hooded figure reaching from the darkness */}
        <path d="M960 20 C 1080 10 1150 120 1120 230 C 1100 300 1040 330 990 320 C 940 300 900 240 910 160 C 920 80 930 30 960 20 Z" fill="#1b2b2e" />
        <path d="M980 70 C 1040 60 1080 120 1070 190 C 1060 240 1020 260 995 250 C 960 235 950 190 955 140 C 960 100 965 75 980 70 Z" fill="#0b0d10" />
        <ellipse cx="1012" cy="175" rx="26" ry="34" fill="#c9a77d" opacity="0.6" />
        <path d="M900 260 C 860 300 820 330 760 360 L 740 340 C 790 300 830 260 870 220 Z" fill="#e3c08f" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${760 - i * 4} ${350 - i * 6} l ${-38 + i * 6} ${-24 + i * 12}`} stroke="#e3c08f" strokeWidth="11" strokeLinecap="round" />)}
        {/* figures leaping below */}
        <Figure id={id} x={350} y={560} s={0.9} fill="#141820" rim="#DDA748" />
        <path d="M470 560 L 520 420 L 560 430 L 590 560 Z" fill="#141820" />
        <path d="M540 430 L 680 330" stroke="#ece2c8" strokeWidth="6" strokeLinecap="round" />
      </g>
      <D20 cx={330} cy={250} r={170} rot={-12} value={2} />
      <D20 cx={980} cy={470} r={120} rot={8} value={20} tone="ember" />
      <D20 cx={560} cy={70} r={34} rot={20} showNums={false} />
      <path d="M0 600 C 200 520 380 560 520 520 C 700 470 900 560 1200 520 V 600 Z" fill="#D96A2D" opacity="0.35" filter={`url(#${id}-blur)`} />
      <Embers n={45} seed={3} />
    </g>
  );
}

function renderScene(scene: string, id: string) {
  switch (scene) {
    case 'village': return <Village id={id} />;
    case 'yard': return <Village id={id} />;
    case 'belltower': return <Village id={id} belltower />;
    case 'inn': return <Inn id={id} />;
    case 'letter': return <Inn id={id} variant="letter" />;
    case 'room': return <Inn id={id} variant="room" />;
    case 'woods': return <Woods id={id} mode="woods" />;
    case 'woods_voice': return <Woods id={id} mode="voice" />;
    case 'glade': return <Woods id={id} mode="glade" />;
    case 'oak': return <Woods id={id} mode="oak" />;
    case 'sleepers': return <Woods id={id} mode="sleepers" />;
    case 'bridge': return <Bridge id={id} />;
    case 'archive_gate': return <Archive id={id} gate />;
    case 'archive': return <Archive id={id} />;
    case 'castle': return <Throne id={id} mode="castle" />;
    case 'throne': return <Throne id={id} mode="throne" />;
    case 'dawn': return <Throne id={id} mode="dawn" />;
    case 'shatter': return <Throne id={id} mode="shatter" />;
    case 'crowned': return <Throne id={id} mode="crowned" />;
    default: return <Title id={id} />;
  }
}
