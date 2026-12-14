import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Cefr, ChallengeResult, ExerciseBody, ExerciseDef, McqQuestion } from '../../types';
import { useGame } from '../../stores/game';
import { ITEMS } from '../../content';
import { performanceBonus } from '../../engine/abilities';
import { shuffleIndices, normalize } from '../../engine/evaluation';
import * as M from '../../engine/minigames';
import { LADDER_WORDS } from '../../content/adventures/hollow-crown/minigames';
import { AudioPlayer } from '../exercises/AudioPlayer';
import { ChoiceList, Transcript } from '../exercises/Choices';
import { LISTENING_ENABLED, optionId, optionIndexById } from '../../engine/levels';

type B<T extends M.MgType> = Extract<ExerciseBody, { type: T }>;
interface P<T extends M.MgType> { body: B<T>; hints: number; done: (e: M.Eval) => void; seed: number }

const HINT_ITEMS: Record<string, string[]> = {
  // which scrolls help which formats (scrolls give a hint; never the whole answer)
  any: ['scroll_of_guidance'],
  eliminate: ['scroll_of_elimination'],
  reconstruct: ['scroll_of_reconstruction'],
  translate: ['scroll_of_translation'],
};
const ELIMINATE_TYPES: M.MgType[] = ['oddone', 'listening', 'mystery', 'logic'];
const RECONSTRUCT_TYPES: M.MgType[] = ['story', 'builder', 'ladder'];
const TRANSLATE_TYPES: M.MgType[] = ['crossword', 'scramble', 'wordsearch', 'wordbuild', 'connections', 'memory', 'cryptogram', 'detective'];

/**
 * Wraps a mini-game: optional timer, hints/aids (MP, scrolls, companion),
 * difficulty scaling and result building. The result goes into the same
 * pipeline as every other challenge (bonus → d20 check).
 */
export function MinigameView({ ex, chapter, table, onSubmit, seed: seedIn, level }: { ex: ExerciseDef; chapter: number; table: [number, number, number, number]; onSubmit: (r: ChallengeResult) => void; seed?: number; level?: Cefr }) {
  const st = useGame();
  const g = st.game!;
  const type = ex.body.type as M.MgType;
  // support: A1–A2 players start with one free reveal
  const freeStart = (level ?? st.teacher.cefr) === 'A1-A2' ? 1 : 0;
  const codexFree = Object.values(g.slots ?? {}).some((id) => id && ITEMS[id]?.passives?.freeHintFor?.includes(ex.ability)) ? 1 : 0;
  const [paidHints, setPaidHints] = useState(0);
  const [freeUsed, setFreeUsed] = useState(0);
  const [aidLog, setAidLog] = useState<string[]>([]);
  const [hintsOn] = useState(st.teacher.hints);
  const hints = freeStart + paidHints + freeUsed;
  const started = useRef(Date.now());
  const hourglass = Object.values(g.slots ?? {}).reduce((a, id) => a + (id ? ITEMS[id]?.passives?.timerBonus ?? 0 : 0), 0);
  const timeLimit = ex.timed && st.teacher.timers !== false ? ex.timed + hourglass : 0;
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState(false);
  useEffect(() => { if (!timeLimit || finished) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [timeLimit, finished]);
  const elapsed = Math.round((now - started.current) / 1000);
  const left = timeLimit ? Math.max(0, timeLimit - elapsed) : 0;
  const companion = g.flags.find((f) => f.startsWith('companion:'))?.slice('companion:'.length);
  const companionUsed = g.appliedEffects.includes(`companion:${g.nodeId}`);

  const done = (e: M.Eval) => {
    if (finished) return;
    setFinished(true);
    const secs = Math.round((Date.now() - started.current) / 1000);
    const acc = e.total ? e.score / e.total : 0;
    const assisted = paidHints > 0 || freeUsed > 0;
    onSubmit({
      exerciseId: ex.id, ability: ex.ability, score: e.score, total: e.total, accuracy: Math.min(1, acc),
      bonus: performanceBonus(Math.min(1, acc), table), assessment: 'auto', items: e.items, skillTags: ex.skillTags, at: Date.now(), chapter,
      hintsUsed: paidHints + freeUsed, assisted, secondsTaken: secs, beatTimer: timeLimit ? secs <= timeLimit : undefined, hiddenFound: e.hiddenFound,
    });
  };
  const useAid = (how: 'mp' | 'item' | 'companion' | 'free', itemId?: string) => {
    if (how === 'free') { setFreeUsed((n) => n + 1); setAidLog((l) => [...l, 'Free hint (Codex)']); return; }
    if (st.spendHint(how === 'mp' ? 'mp' : how, itemId)) { setPaidHints((n) => n + 1); setAidLog((l) => [...l, how === 'mp' ? 'Hint (MP)' : how === 'companion' ? `Help from ${companion}` : ITEMS[itemId!]?.name ?? 'Aid']); }
  };
  const scrolls = [
    ...HINT_ITEMS.any,
    ...(ELIMINATE_TYPES.includes(type) ? HINT_ITEMS.eliminate : []),
    ...(RECONSTRUCT_TYPES.includes(type) ? HINT_ITEMS.reconstruct : []),
    ...(TRANSLATE_TYPES.includes(type) ? HINT_ITEMS.translate : []),
  ].filter((id) => (g.inventory[id] ?? 0) > 0);
  const seed = seedIn ?? ex.id.length * 97 + chapter;

  return (
    <div className={`minigame mg-${type} setting-${ex.setting ?? 'parchment'}`}>
      <div className="mg-bar">
        <span className="mg-name">{M.MG_NAMES[type]}{ex.title ? ` · ${ex.title}` : ''}</span>
        {timeLimit > 0 && !finished && <span className={`mg-timer ${left === 0 ? 'over' : left < 30 ? 'low' : ''}`} role="timer" aria-live="off">{left > 0 ? `⏳ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} for a bonus` : 'Time bonus missed — take your time'}</span>}
        {hintsOn && !finished && (
          <span className="mg-aids">
            {codexFree > freeUsed && <button className="btn tiny" onClick={() => useAid('free')}>Free hint</button>}
            <button className="btn tiny" disabled={g.mp < (st.teacher.hintCostMp ?? 1)} onClick={() => useAid('mp')} title="Hints are recorded as assisted work">Hint (−{st.teacher.hintCostMp ?? 1} MP)</button>
            {scrolls.map((id) => <button key={id} className="btn tiny" onClick={() => useAid('item', id)}>{ITEMS[id].name} ×{g.inventory[id]}</button>)}
            {companion && <button className="btn tiny" disabled={companionUsed} onClick={() => useAid('companion')}>Ask {companion}</button>}
          </span>
        )}
      </div>
      {aidLog.length > 0 && <p className="small muted">Aids used: {aidLog.join(', ')} — this result will be reported as assisted.</p>}
      {freeStart > 0 && <p className="small muted">Level A1–A2: one starting reveal is given automatically.</p>}
      <Game type={type} body={ex.body} hints={hints} done={done} seed={seed} ex={ex} />
    </div>
  );
}

function Game({ type, body, hints, done, seed, ex }: { type: M.MgType; body: ExerciseBody; hints: number; done: (e: M.Eval) => void; seed: number; ex: ExerciseDef }) {
  const p = { hints, done, seed } as const;
  switch (type) {
    case 'crossword': return <Crossword body={body as B<'crossword'>} {...p} />;
    case 'wordsearch': return <WordSearch body={body as B<'wordsearch'>} {...p} />;
    case 'scramble': return <Scramble body={body as B<'scramble'>} {...p} />;
    case 'connections': return <Connections body={body as B<'connections'>} {...p} />;
    case 'ladder': return <Ladder body={body as B<'ladder'>} {...p} />;
    case 'cryptogram': return <Cryptogram body={body as B<'cryptogram'>} {...p} />;
    case 'builder': return <Builder body={body as B<'builder'>} {...p} />;
    case 'detective': return <Detective body={body as B<'detective'>} {...p} />;
    case 'oddone': return <OddOne body={body as B<'oddone'>} {...p} />;
    case 'memory': return <Memory body={body as B<'memory'>} {...p} />;
    case 'wordbuild': return <WordBuild body={body as B<'wordbuild'>} {...p} />;
    case 'logic': return <Logic body={body as B<'logic'>} {...p} />;
    case 'story': return <Story body={body as B<'story'>} {...p} />;
    case 'mystery': return <Mystery body={body as B<'mystery'>} {...p} />;
    case 'listening': return <Listening body={body as B<'listening'>} {...p} ex={ex} />;
  }
}

const Submit = ({ ok, label, onClick, children }: { ok: boolean; label?: string; onClick: () => void; children?: React.ReactNode }) => (
  <div className="mg-submit">{children}<button className="btn primary" disabled={!ok} onClick={onClick}>{label ?? 'Check my answers'}</button></div>
);

// ── 1. Crossword ─────────────────────────────────────────────
function Crossword({ body, hints, done }: P<'crossword'>) {
  const cw = useMemo(() => M.buildCrossword(body.entries), [body]);
  const [cells, setCells] = useState<Record<string, string>>({});
  const [dir, setDir] = useState<'across' | 'down'>('across');
  const [secret, setSecret] = useState('');
  const refs = useRef<Record<string, HTMLInputElement | null>>({});
  // hints reveal the first letter of the first k entries
  const revealed = useMemo(() => {
    const r: Record<string, string> = {};
    cw.placed.slice(0, hints).forEach((p) => { r[`${p.row},${p.col}`] = p.answer[0]; });
    return r;
  }, [hints, cw]);
  const numAt: Record<string, number> = {};
  for (const p of cw.placed) numAt[`${p.row},${p.col}`] = p.num;
  const all = { ...cells, ...revealed };
  const filled = Object.keys(all).filter((k) => all[k]).length;
  const totalCells = cw.grid.flat().filter(Boolean).length;
  const move = (r: number, c: number) => {
    const k = dir === 'across' ? `${r},${c + 1}` : `${r + 1},${c}`;
    refs.current[k]?.focus();
  };
  return (
    <div className="cw">
      <div className="cw-grid" style={{ gridTemplateColumns: `repeat(${cw.cols}, minmax(0, 36px))` }} role="grid" aria-label="Crossword grid">
        {cw.grid.map((row, r) => row.map((ch, c) => {
          const k = `${r},${c}`;
          if (!ch) return <span key={k} className="cw-block" aria-hidden="true" />;
          return (
            <label key={k} className={`cw-cell ${revealed[k] ? 'given' : ''}`}>
              {numAt[k] && <span className="cw-num">{numAt[k]}</span>}
              <input ref={(el) => { refs.current[k] = el; }} aria-label={`Row ${r + 1}, column ${c + 1}`} maxLength={1} value={all[k] ?? ''} readOnly={!!revealed[k]}
                onChange={(e) => { const v = e.target.value.slice(-1).toUpperCase().replace(/[^A-Z]/g, ''); setCells((s) => ({ ...s, [k]: v })); if (v) move(r, c); }} />
            </label>
          );
        }))}
      </div>
      <div className="cw-clues">
        {(['across', 'down'] as const).map((d) => (
          <div key={d}><h4><button className={`link ${dir === d ? 'on' : ''}`} onClick={() => setDir(d)}>{d === 'across' ? 'Across' : 'Down'}</button></h4>
            <ol>{cw.placed.filter((p) => p.dir === d).map((p) => <li key={p.answer} value={p.num}><button className="link" onClick={() => { setDir(d); refs.current[`${p.row},${p.col}`]?.focus(); }}>{p.clue}</button> <span className="muted">({p.answer.length})</span></li>)}</ol>
          </div>
        ))}
        <p className="small muted">Typing moves {dir}. Click “Across” or “Down” to change direction.</p>
      </div>
      {body.secret && <label className="field hidden-obj">{body.secret.clue}<input value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="optional" /></label>}
      <Submit ok={filled > 0} label={filled < totalCells ? `Check (${filled}/${totalCells} letters)` : 'Check the crossword'} onClick={() => done(M.evalCrossword(body, all, secret))} />
    </div>
  );
}

// ── 2. Word search ───────────────────────────────────────────
function WordSearch({ body, hints, done }: P<'wordsearch'>) {
  const ws = useMemo(() => M.buildWordSearch(body), [body]);
  const [start, setStart] = useState<[number, number] | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const marked = useMemo(() => {
    const s = new Set<string>();
    for (const p of ws.placed) if (found.includes(p.word)) for (let i = 0; i < p.word.length; i++) s.add(`${p.r + p.dr * i},${p.c + p.dc * i}`);
    return s;
  }, [found, ws]);
  const words = [...body.targets.map((t) => t.word.toUpperCase()), ...(body.bonus ? [body.bonus.word.toUpperCase()] : [])];
  const hinted = new Set(ws.placed.filter((p) => !found.includes(p.word) && body.targets.some((t) => t.word.toUpperCase() === p.word)).slice(0, hints).map((p) => `${p.r},${p.c}`));
  const click = (r: number, c: number) => {
    if (!start) { setStart([r, c]); setMsg('Now click the last letter.'); return; }
    const line = M.readLine(ws.grid, start, [r, c]);
    setStart(null);
    if (!line) { setMsg('Words run in straight lines.'); return; }
    const rev = [...line].reverse().join('');
    const w = words.find((x) => x === line || x === rev);
    if (w && !found.includes(w)) { setFound((f) => [...f, w]); setMsg(body.bonus && w === body.bonus.word.toUpperCase() ? `Hidden word found: ${w}!` : `Found ${w}.`); }
    else setMsg(w ? 'Already found.' : `“${line}” is not on the list.`);
  };
  return (
    <div className="ws">
      <div className="ws-grid" style={{ gridTemplateColumns: `repeat(${body.size}, minmax(0, 34px))` }}>
        {ws.grid.map((row, r) => row.map((ch, c) => (
          <button key={`${r},${c}`} className={`ws-cell ${marked.has(`${r},${c}`) ? 'found' : ''} ${start && start[0] === r && start[1] === c ? 'sel' : ''} ${hinted.has(`${r},${c}`) ? 'hint' : ''}`} onClick={() => click(r, c)} aria-label={`${ch}, row ${r + 1} column ${c + 1}`}>{ch}</button>
        )))}
      </div>
      <div>
        <p className="small" aria-live="polite">{msg || 'Click the first letter of a word, then the last.'}</p>
        <ul className="ws-list">{body.targets.map((t) => <li key={t.word} className={found.includes(t.word.toUpperCase()) ? 'done' : ''}>{t.clue} {found.includes(t.word.toUpperCase()) && <b>{t.word.toUpperCase()}</b>}</li>)}</ul>
        {body.bonus && <p className="small muted hidden-obj">Hidden objective: {body.bonus.clue}</p>}
        <Submit ok label={found.length >= body.targets.length ? 'Finish' : `Finish now (${found.filter((f) => f !== body.bonus?.word.toUpperCase()).length}/${body.targets.length})`} onClick={() => done(M.evalWordSearch(body, found))} />
      </div>
    </div>
  );
}

// ── 3. Scramble ──────────────────────────────────────────────
function Scramble({ body, hints, done, seed }: P<'scramble'>) {
  const [vals, setVals] = useState<string[]>(body.items.map(() => ''));
  return (
    <div className="q-list">
      {body.items.map((it, i) => {
        const sc = M.scrambleWord(it.answers[0], seed + i);
        const reveal = hints > i ? it.answers[0].slice(0, 1 + Math.floor(hints / body.items.length)).toUpperCase() : '';
        return (
          <div key={i} className="q scramble">
            <div className="tiles" aria-label={`Letters: ${sc.split('').join(' ')}`}>{sc.split('').map((ch, k) => <span key={k} className="tile">{ch}</span>)}</div>
            <label className="field">{it.context}{reveal && <span className="small muted"> (starts with {reveal}…)</span>}
              <input value={vals[i]} onChange={(e) => setVals((v) => v.map((x, j) => (j === i ? e.target.value : x)))} autoCapitalize="off" spellCheck={false} /></label>
          </div>
        );
      })}
      <Submit ok={vals.some((v) => v.trim())} onClick={() => done(M.evalScramble(body, vals))} />
    </div>
  );
}

// ── 4. Connections ───────────────────────────────────────────
function Connections({ body, hints, done, seed }: P<'connections'>) {
  const words = useMemo(() => { const all = body.groups.flatMap((g) => g.words); return shuffleIndices(all.length, seed).map((i) => all[i]); }, [body, seed]);
  const [sel, setSel] = useState<string[]>([]);
  const [solved, setSolved] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState('');
  const limit = body.mistakes ?? 4;
  const over = mistakes >= limit;
  const taken = new Set(solved.flatMap((i) => body.groups[i].words));
  const guess = () => {
    const r = M.checkConnectionGuess(body, sel);
    if (r.group >= 0) { setSolved((s) => [...s, r.group]); setSel([]); setMsg(`Group found: ${body.groups[r.group].name}.`); }
    else { setMistakes((m) => m + 1); setMsg(r.closest === 3 ? 'One away…' : 'Not a group.'); }
  };
  const finished = solved.length === body.groups.length || over;
  return (
    <div className="conn">
      {solved.map((i) => <div key={i} className={`conn-solved c${i}`}><b>{body.groups[i].name}</b><span>{body.groups[i].words.join(', ')}</span></div>)}
      {!finished && <div className="conn-grid">{words.filter((w) => !taken.has(w)).map((w) => (
        <button key={w} className={`conn-word ${sel.includes(w) ? 'on' : ''}`} aria-pressed={sel.includes(w)} onClick={() => setSel((s) => (s.includes(w) ? s.filter((x) => x !== w) : s.length < 4 ? [...s, w] : s))}>{w}</button>
      ))}</div>}
      {hints > 0 && !finished && <p className="small muted">Hint: one group is “{body.groups.find((_, i) => !solved.includes(i))?.name}”.{hints > 1 && ` It contains “${body.groups.find((_, i) => !solved.includes(i))?.words[0]}”.`}</p>}
      <p className="small" aria-live="polite">{msg} Mistakes: {mistakes}/{limit}</p>
      {!finished ? (
        <div className="row gap"><button className="btn" disabled={sel.length !== 4} onClick={guess}>Submit group</button><button className="btn ghost" onClick={() => setSel([])}>Clear</button><button className="btn ghost" onClick={() => done(M.evalConnections(body, solved, mistakes))}>Stop here</button></div>
      ) : <Submit ok label={over && solved.length < body.groups.length ? 'Out of guesses — see the groups' : 'Finish'} onClick={() => done(M.evalConnections(body, solved, mistakes))} />}
    </div>
  );
}

// ── 5. Word ladder ───────────────────────────────────────────
function Ladder({ body, hints, done }: P<'ladder'>) {
  const [steps, setSteps] = useState<string[]>([]);
  const [word, setWord] = useState('');
  const [msg, setMsg] = useState('');
  const cur = steps.length ? steps[steps.length - 1] : body.start.toLowerCase();
  const reached = cur === body.end.toLowerCase();
  const path = useMemo(() => M.ladderPath(cur, body.end, LADDER_WORDS), [cur, body.end]);
  const add = () => {
    const w = word.toLowerCase().trim();
    if (!LADDER_WORDS.has(w)) { setMsg(`“${w}” is not in the ladder’s word list.`); return; }
    if (!M.oneLetterApart(cur, w)) { setMsg('Change exactly one letter.'); return; }
    setSteps((s) => [...s, w]); setWord(''); setMsg('');
  };
  return (
    <div className="ladder">
      <ol className="ladder-steps"><li className="fixed">{body.start.toUpperCase()}</li>{steps.map((s, i) => <li key={i}>{s.toUpperCase()}</li>)}{!reached && <li className="goal">… {body.end.toUpperCase()}</li>}</ol>
      {body.clues && <p className="small muted">Clues along the way: {body.clues.join(' · ')}</p>}
      {hints > 0 && path && path[1] && !reached && <p className="small muted">Hint: try {path[1].toUpperCase().split('').map((ch, i) => (i < hints ? ch : '_')).join(' ')}</p>}
      {!reached && <form className="row gap" onSubmit={(e) => { e.preventDefault(); add(); }}><input aria-label="Next word" value={word} maxLength={body.start.length} onChange={(e) => setWord(e.target.value)} /><button className="btn" disabled={word.length !== body.start.length}>Add step</button><button type="button" className="btn ghost" disabled={!steps.length} onClick={() => setSteps((s) => s.slice(0, -1))}>Undo</button></form>}
      <p className="small" aria-live="polite">{msg || `${steps.length} step${steps.length === 1 ? '' : 's'} · target ≤ ${body.maxSteps}`}</p>
      <Submit ok label={reached ? 'Finish' : 'Give up and see a route'} onClick={() => done(M.evalLadder(body, steps, LADDER_WORDS))} />
    </div>
  );
}

// ── 6. Cryptogram ────────────────────────────────────────────
function Cryptogram({ body, hints, done, seed }: P<'cryptogram'>) {
  const map = useMemo(() => M.cipherMap(body), [body]);
  const inv = useMemo(() => Object.fromEntries(Object.entries(map).map(([p, c]) => [c, p])), [map]);
  const coded = useMemo(() => M.encode(body), [body]);
  const codeLetters = [...new Set(coded.replace(/[^A-Z]/g, '').split(''))].sort();
  const given = Object.fromEntries((body.given ?? []).map((p) => [map[p.toUpperCase()], p.toUpperCase()]));
  const hinted = Object.fromEntries(codeLetters.filter((c) => !given[c]).slice(0, hints).map((c) => [c, inv[c]]));
  const [g, setG] = useState<Record<string, string>>({});
  const [picks, setPicks] = useState<(string | null)[]>((body.followUp ?? []).map(() => null));
  const [sig, setSig] = useState('');
  const all = { ...g, ...given, ...hinted };
  const sym = (c: string) => (body.cipher === 'symbol' ? M.SYMBOLS[c.charCodeAt(0) - 65] : c);
  return (
    <div className="crypto">
      <p className="crypto-line" aria-label="Coded message">{coded.split('').map((ch, i) => (/[A-Z]/.test(ch) ? <span key={i} className="cg"><b>{sym(ch)}</b><i>{all[ch] || '_'}</i></span> : <span key={i} className="cg sp">{ch === ' ' ? ' ' : ch}</span>))}</p>
      <div className="crypto-keys">{codeLetters.map((c) => (
        <label key={c} className={`ck ${given[c] || hinted[c] ? 'given' : ''}`}><b>{sym(c)}</b><input aria-label={`Real letter for code ${c}`} maxLength={1} value={all[c] ?? ''} readOnly={!!(given[c] || hinted[c])} onChange={(e) => setG((s) => ({ ...s, [c]: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') }))} /></label>
      ))}</div>
      {body.cipher === 'caesar' && hints > 1 && <p className="small muted">Hint: every letter moved {body.shift} places forward.</p>}
      {body.followUp && <McqList qs={body.followUp} picks={picks} setPicks={setPicks} seed={seed} />}
      {body.signature && <label className="field hidden-obj">Hidden objective: the message ends with two small letters, “{M.encode({ ...body, plaintext: body.signature.text })}”. Decode them (optional).<input value={sig} onChange={(e) => setSig(e.target.value)} /></label>}
      <Submit ok={Object.keys(g).length > 0 || hints > 0} onClick={() => done(M.evalCryptogram(body, all, idxOf(body.followUp ?? [], picks), sig))} />
    </div>
  );
}

/** Mini-game multiple choice: shuffled by seed (balanced), picks are stable option ids; evaluated by authored index. */
function McqList({ qs, picks, setPicks, eliminated = {}, seed = 1 }: { qs: McqQuestion[]; picks: (string | null)[]; setPicks: (f: (p: (string | null)[]) => (string | null)[]) => void; eliminated?: Record<number, string[]>; seed?: number }) {
  return <ChoiceList qs={qs} seed={seed} picks={picks} name={`mq${qs[0]?.prompt.length ?? 0}`} eliminated={eliminated} onPick={(qi, id) => setPicks((p) => p.map((v, i) => (i === qi ? id : v)))} />;
}
const idxOf = (qs: McqQuestion[], picks: (string | null)[]) => picks.map((p, i) => { const k = optionIndexById(qs[i], p); return k < 0 ? null : k; });
const wrongOptions = (q: McqQuestion) => q.options.filter((_, i) => i !== q.answer).map(optionId);

// ── 7. Sentence builder ──────────────────────────────────────
function Builder({ body, hints, done, seed }: P<'builder'>) {
  const [built, setBuilt] = useState<number[][]>(body.items.map(() => []));
  return (
    <div className="q-list">
      {body.items.map((it, i) => {
        const order = shuffleIndices(it.tokens.length, seed + i * 7);
        const firstWord = normalize(it.accepted[0]).split(' ')[0];
        const hintIdx = hints > i ? it.tokens.findIndex((t) => normalize(t) === firstWord) : -1;
        const used = built[i];
        return (
          <div key={i} className="q builder">
            <p>{it.context}{hintIdx >= 0 && <span className="small muted"> (Hint: start with “{it.tokens[hintIdx]}”)</span>}</p>
            <div className="built" aria-label="Your sentence">{used.length ? used.map((ti, k) => <button key={k} className="tile on" onClick={() => setBuilt((b) => b.map((x, j) => (j === i ? x.filter((_, n) => n !== k) : x)))}>{it.tokens[ti]}</button>) : <span className="muted small">Tap words below…</span>}</div>
            <div className="tiles">{order.filter((ti) => !used.includes(ti)).map((ti) => <button key={ti} className="tile" onClick={() => setBuilt((b) => b.map((x, j) => (j === i ? [...x, ti] : x)))}>{it.tokens[ti]}</button>)}</div>
          </div>
        );
      })}
      <Submit ok={built.some((b) => b.length)} onClick={() => done(M.evalBuilder(body, built.map((b, i) => b.map((ti) => body.items[i].tokens[ti]))))} />
    </div>
  );
}

// ── 8. Error detective ───────────────────────────────────────
function Detective({ body, hints, done }: P<'detective'>) {
  const [picks, setPicks] = useState<({ wrong: string; fix: string } | null | undefined)[]>(body.sentences.map(() => undefined));
  const hinted = body.sentences.map((s, i) => i).filter((i) => !body.sentences[i].error).slice(0, hints);
  return (
    <div className="q-list">
      {body.sentences.map((s, i) => {
        const p = picks[i];
        const words = s.text.split(' ');
        return (
          <div key={i} className="q detective">
            <p className="det-line">{words.map((w, k) => <button key={k} className={`word ${p && p.wrong === w.replace(/[.,]/g, '') ? 'on' : ''}`} onClick={() => setPicks((ps) => ps.map((x, j) => (j === i ? { wrong: w.replace(/[.,]/g, ''), fix: x?.fix ?? '' } : x)))}>{w}</button>)}</p>
            {hinted.includes(i) && <p className="small muted">Hint: this line is correct.</p>}
            <div className="row gap wrap">
              <button className={`btn tiny ${p === null ? 'on' : ''}`} aria-pressed={p === null} onClick={() => setPicks((ps) => ps.map((x, j) => (j === i ? null : x)))}>No error</button>
              {p && <label className="field inline">Replace “{p.wrong}” with <input value={p.fix} onChange={(e) => setPicks((ps) => ps.map((x, j) => (j === i ? { ...p, fix: e.target.value } : x)))} placeholder="correction (or 'delete')" /></label>}
            </div>
          </div>
        );
      })}
      <Submit ok={picks.every((p) => p !== undefined)} label={picks.every((p) => p !== undefined) ? 'Check' : 'Decide on every line'} onClick={() => done(M.evalDetective(body, picks))} />
    </div>
  );
}

// ── 9. Odd one out ───────────────────────────────────────────
function OddOne({ body, hints, done }: P<'oddone'>) {
  const [picks, setPicks] = useState(body.sets.map(() => ({ odd: null as number | null, reason: null as number | null })));
  return (
    <div className="q-list">
      {body.sets.map((s, i) => {
        const deadReasons = s.reasons.map((_, r) => r).filter((r) => !s.accepted.some((a) => a.reason === r)).slice(0, hints > i ? 1 : 0);
        return (
          <fieldset key={i} className="q oddone"><legend><span className="qn">{i + 1}</span> Which word does not belong?</legend>
            <div className="tiles">{s.options.map((o, k) => <button key={k} className={`tile ${picks[i].odd === k ? 'on' : ''}`} aria-pressed={picks[i].odd === k} onClick={() => setPicks((p) => p.map((x, j) => (j === i ? { ...x, odd: k } : x)))}>{o}</button>)}</div>
            <div className="opts">{s.reasons.map((r, k) => deadReasons.includes(k) ? <span key={k} className="opt out"><s>{r}</s></span> : (
              <label key={k} className={`opt ${picks[i].reason === k ? 'on' : ''}`}><input type="radio" name={`odd${i}`} checked={picks[i].reason === k} onChange={() => setPicks((p) => p.map((x, j) => (j === i ? { ...x, reason: k } : x)))} /><span>{r}</span></label>
            ))}</div>
          </fieldset>
        );
      })}
      <Submit ok={picks.every((p) => p.odd !== null && p.reason !== null)} onClick={() => done(M.evalOddOne(body, picks))} />
    </div>
  );
}

// ── 10. Memory ───────────────────────────────────────────────
function Memory({ body, hints, done, seed }: P<'memory'>) {
  const cards = useMemo(() => { const c = body.pairs.flatMap((p, i) => [{ t: p.a, pair: i }, { t: p.b, pair: i }]); return shuffleIndices(c.length, seed).map((i) => c[i]); }, [body, seed]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [peek, setPeek] = useState(false);
  const usedHints = useRef(0);
  useEffect(() => { if (hints > usedHints.current) { usedHints.current = hints; setPeek(true); const t = setTimeout(() => setPeek(false), 1800); return () => clearTimeout(t); } }, [hints]);
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || matched.includes(cards[i].pair)) return;
    const o = [...open, i];
    setOpen(o);
    if (o.length === 2) {
      if (cards[o[0]].pair === cards[o[1]].pair) { setMatched((m) => [...m, cards[o[0]].pair]); setOpen([]); }
      else { setMiss((m) => m + 1); setTimeout(() => setOpen([]), 900); }
    }
  };
  const all = matched.length === body.pairs.length;
  return (
    <div className="memory">
      <p className="small muted">Match each word with its {body.relation}.</p>
      <div className="mem-grid">{cards.map((c, i) => {
        const shown = peek || open.includes(i) || matched.includes(c.pair);
        return <button key={i} className={`mem-card ${shown ? 'up' : ''} ${matched.includes(c.pair) ? 'done' : ''}`} onClick={() => flip(i)} aria-label={shown ? c.t : `Hidden lantern ${i + 1}`}>{shown ? c.t : '✦'}</button>;
      })}</div>
      <p className="small" aria-live="polite">{matched.length}/{body.pairs.length} pairs · {miss} mismatches</p>
      <Submit ok label={all ? 'Finish' : 'Stop here'} onClick={() => done(M.evalMemory(body, matched, miss))} />
    </div>
  );
}

// ── 11. Word building machine ────────────────────────────────
function WordBuild({ body, hints, done }: P<'wordbuild'>) {
  const [picks, setPicks] = useState(body.items.map(() => ({ prefix: '', suffix: '' })));
  return (
    <div className="q-list">
      {body.items.map((it, i) => {
        const word = M.joinMorphemes(picks[i].prefix, it.root, picks[i].suffix);
        const ans = it.answers[0];
        const hintPre = hints > i ? it.prefixes.concat('').find((p) => it.suffixes.concat('').some((s) => M.joinMorphemes(p, it.root, s) === ans)) : undefined;
        return (
          <div key={i} className="q wb">
            <p>{it.sentence.replace('______', `[ ${word} ]`)}</p>
            <div className="wb-machine">
              <div className="wheel" role="radiogroup" aria-label="Prefix">{['', ...it.prefixes].map((p) => <button key={p || 'none'} role="radio" aria-checked={picks[i].prefix === p} className={`tile ${picks[i].prefix === p ? 'on' : ''}`} onClick={() => setPicks((x) => x.map((v, j) => (j === i ? { ...v, prefix: p } : v)))}>{p ? `${p}-` : '—'}</button>)}</div>
              <div className="wheel root"><span className="tile fixed">{it.root}</span></div>
              <div className="wheel" role="radiogroup" aria-label="Suffix">{['', ...it.suffixes].map((s) => <button key={s || 'none'} role="radio" aria-checked={picks[i].suffix === s} className={`tile ${picks[i].suffix === s ? 'on' : ''}`} onClick={() => setPicks((x) => x.map((v, j) => (j === i ? { ...v, suffix: s } : v)))}>{s ? `-${s}` : '—'}</button>)}</div>
            </div>
            {hintPre !== undefined && <p className="small muted">Hint: the prefix is “{hintPre || 'none'}”.</p>}
          </div>
        );
      })}
      <Submit ok onClick={() => done(M.evalWordBuild(body, picks))} />
    </div>
  );
}

// ── 12. Logic grid ───────────────────────────────────────────
function Logic({ body, hints, done, seed }: P<'logic'>) {
  const rows = body.rowCategory.items;
  const [grid, setGrid] = useState<Record<string, string[]>>(Object.fromEntries(rows.map((r) => [r, body.columns.map(() => '')])));
  const [crossed, setCrossed] = useState<number[]>([]);
  const [q, setQ] = useState<(string | null)[]>([null]);
  const reveals = rows.flatMap((r) => body.columns.map((_, ci) => [r, ci] as const)).slice(0, hints);
  const val = (r: string, ci: number) => (reveals.some(([rr, cc]) => rr === r && cc === ci) ? body.solution[r][ci] : grid[r][ci]);
  const full = { ...Object.fromEntries(rows.map((r) => [r, body.columns.map((_, ci) => val(r, ci))])) };
  return (
    <div className="logic">
      <ol className="logic-clues">{body.clues.map((c, i) => <li key={i}><label><input type="checkbox" checked={crossed.includes(i)} onChange={() => setCrossed((x) => (x.includes(i) ? x.filter((y) => y !== i) : [...x, i]))} /> <span className={crossed.includes(i) ? 'used' : ''}>{c}</span></label></li>)}</ol>
      <table className="logic-table"><thead><tr><th>{body.rowCategory.name}</th>{body.columns.map((c) => <th key={c.name}>{c.name}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r}><th>{r}</th>{body.columns.map((c, ci) => (
          <td key={c.name}><select aria-label={`${r}: ${c.name}`} value={val(r, ci)} disabled={reveals.some(([rr, cc]) => rr === r && cc === ci)} onChange={(e) => setGrid((g) => ({ ...g, [r]: g[r].map((v, k) => (k === ci ? e.target.value : v)) }))}>
            <option value="">?</option>{c.items.map((it) => <option key={it} value={it} disabled={rows.some((o) => o !== r && val(o, ci) === it)}>{it}</option>)}
          </select></td>
        ))}</tr>)}</tbody></table>
      <p className="small muted">Tick a clue when you have used it. Each item can only be chosen once per column.</p>
      {body.question && <McqList qs={[body.question]} picks={q} setPicks={setQ} seed={seed} />}
      <Submit ok={rows.every((r) => full[r].every(Boolean))} label={rows.every((r) => full[r].every(Boolean)) ? 'Check the grid' : 'Fill every cell'} onClick={() => done(M.evalLogic(body, full, body.question ? idxOf([body.question], q)[0] : null))} />
    </div>
  );
}

// ── 13. Story reconstruction ─────────────────────────────────
function Story({ body, hints, done, seed }: P<'story'>) {
  const [order, setOrder] = useState<number[]>(() => shuffleIndices(body.fragments.length, seed));
  const locked = Math.min(hints, body.fragments.length - 1);
  useEffect(() => {
    if (!locked) return;
    setOrder((o) => { let n = [...o]; for (let k = 0; k < locked; k++) { n = n.filter((x) => x !== k); n.splice(k, 0, k); } return n; });
  }, [locked]);
  const move = (i: number, d: number) => setOrder((o) => { const j = i + d; if (j < locked || j >= o.length || i < locked) return o; const n = [...o]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  return (
    <div className="story">
      <ol className="order-list">{order.map((f, i) => (
        <li key={f} className={i < locked ? 'fixed' : ''}><span className="frag">{body.fragments[f]}</span>
          <span className="order-btns"><button className="btn tiny" disabled={i <= locked} onClick={() => move(i, -1)} aria-label="Move up">↑</button><button className="btn tiny" disabled={i < locked || i === order.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button></span></li>
      ))}</ol>
      <Submit ok onClick={() => done(M.evalStory(body, order))} />
    </div>
  );
}

// ── 14. Mystery investigation ────────────────────────────────
function Mystery({ body, hints, done, seed }: P<'mystery'>) {
  const [kinds, setKinds] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<string[]>([]);
  const [pairs, setPairs] = useState<[string, string][]>([]);
  const [picks, setPicks] = useState<(string | null)[]>(body.questions.map(() => null));
  const revealed = body.statements.slice(0, hints).map((s) => s.id);
  const k = (id: string) => (revealed.includes(id) ? body.statements.find((s) => s.id === id)!.kind : kinds[id]);
  return (
    <div className="mystery">
      <ul className="stmts">{body.statements.map((s) => (
        <li key={s.id} className={sel.includes(s.id) ? 'sel' : ''}>
          <label className="row gap"><input type="checkbox" checked={sel.includes(s.id)} onChange={() => setSel((x) => (x.includes(s.id) ? x.filter((y) => y !== s.id) : x.length < 2 ? [...x, s.id] : x))} aria-label={`Select statement by ${s.who}`} /><span><b>{s.who}:</b> {s.text}</span></label>
          <span className="seg">{(['fact', 'claim', 'assumption'] as const).map((kk) => <button key={kk} className={`btn tiny ${k(s.id) === kk ? 'on' : ''}`} aria-pressed={k(s.id) === kk} disabled={revealed.includes(s.id)} onClick={() => setKinds((x) => ({ ...x, [s.id]: kk }))}>{kk}</button>)}</span>
        </li>
      ))}</ul>
      <div className="row gap wrap"><button className="btn" disabled={sel.length !== 2} onClick={() => { setPairs((p) => [...p, [sel[0], sel[1]]]); setSel([]); }}>Mark the two selected as a contradiction</button>
        {pairs.map((p, i) => <span key={i} className="chip">{p.map((id) => body.statements.find((s) => s.id === id)?.who).join(' ✕ ')} <button className="link" onClick={() => setPairs((x) => x.filter((_, j) => j !== i))} aria-label="Remove">×</button></span>)}</div>
      <McqList qs={body.questions} picks={picks} setPicks={setPicks} seed={seed} />
      <Submit ok={picks.every((p) => p !== null)} onClick={() => done(M.evalMystery(body, Object.fromEntries(body.statements.map((s) => [s.id, k(s.id) ?? ''])), pairs, idxOf(body.questions, picks)))} />
    </div>
  );
}

// ── 15. Listening challenge ──────────────────────────────────
function Listening({ body, hints, done, seed, ex }: P<'listening'> & { ex: ExerciseDef }) {
  const [picks, setPicks] = useState<(string | null)[]>(body.questions.map(() => null));
  const [order, setOrder] = useState<number[]>(() => (body.sequence ? shuffleIndices(body.sequence.events.length, seed) : []));
  const [answered, setAnswered] = useState(false);
  const elim: Record<number, string[]> = {};
  body.questions.forEach((q, i) => { if (i < hints) elim[i] = [wrongOptions(q)[0]]; });
  const qsShown = useMemo(() => body.questions.map((q) => ({ ...q, prompt: `[${q.skill}] ${q.prompt}` })), [body]);
  return (
    <div className="listening">
      {ex.audio && (LISTENING_ENABLED ? <AudioPlayer title={ex.audio.title} lines={ex.audio.lines} src={ex.audio.src} answered={answered} /> : <Transcript title={ex.audio.title} lines={ex.audio.lines} />)}
      <McqList qs={qsShown} picks={picks} setPicks={setPicks} eliminated={elim} seed={seed} />
      {body.sequence && <div className="q"><p>{body.sequence.prompt}</p><ol className="order-list">{order.map((e, i) => (
        <li key={e}><span className="frag">{body.sequence!.events[e]}</span><span className="order-btns"><button className="btn tiny" disabled={i === 0} onClick={() => setOrder((o) => { const n = [...o]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })} aria-label="Move up">↑</button><button className="btn tiny" disabled={i === order.length - 1} onClick={() => setOrder((o) => { const n = [...o]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; return n; })} aria-label="Move down">↓</button></span></li>
      ))}</ol></div>}
      <Submit ok={picks.every((p) => p !== null)} onClick={() => { setAnswered(true); done(M.evalListening(body, idxOf(body.questions, picks), order)); }} />
    </div>
  );
}
