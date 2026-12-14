import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGame, adventureOf } from '../../stores/game';
import { useLexicon, type LexOrigin, type LexTab } from '../../stores/lexicon';
import {
  STATUS_LABEL, checkTyped, displayNumber, filterEntries, isShortExpression, needsRevision, normalizeAnswer, planSession, statsOf, toCsv,
  type Activity, type LexEntry, type LexMode, type LexStatus, type SortKey,
} from '../../engine/lexicon';
import { COMMON_LANGUAGES, endpointOverride, languageName, setEndpointOverride, translate, type TranslateResult } from '../../utils/translate';

// ───────────────────────── shared helpers ─────────────────────────

function lexMode(): LexMode { return useGame.getState().teacher.lexiconMode ?? 'assisted'; }
function inChallenge(): boolean { const s = useGame.getState().game?.stage; return !!s && (s.step === 'exercise' || s.step === 'recovery'); }
/** Independent mode: no translation while a language challenge is open. */
export function translationBlocked(): boolean { return lexMode() === 'independent' && inChallenge(); }
/** Assisted mode: using translation during a challenge is recorded as assistance. */
function noteAssist() { if (lexMode() === 'assisted' && inChallenge()) useGame.getState().markLexiconAssist(); }

function whereNow(): { chapter?: number; location?: string } {
  const g = useGame.getState().game;
  if (!g) return {};
  const loc = adventureOf(g).locations.find((l) => l.id === g.location);
  return { chapter: g.chapter, location: loc?.name };
}

const STATUS_ICON: Record<LexStatus, string> = { discovered: 'ink', learning: 'quill', learned: 'seal' };
export function StatusMark({ s }: { s: LexStatus }) {
  return (
    <span className={`lx-mark lx-${STATUS_ICON[s]}`} title={STATUS_LABEL[s]} aria-label={STATUS_LABEL[s]}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        {s === 'discovered' && <path d="M12 3c3 5 7 8 7 12a7 7 0 01-14 0c0-4 4-7 7-12z" />}
        {s === 'learning' && <path d="M20 3C12 6 7 12 5 20l2 1c1-3 3-6 5-8 3-1 6-4 8-10zM4 21l3-1" />}
        {s === 'learned' && <><circle cx="12" cy="12" r="8" /><path d="M8.5 12.5l2.3 2.3 4.7-5" className="cut" /></>}
      </svg>
    </span>
  );
}

function Attribution({ r }: { r: TranslateResult | null }) {
  if (!r || !r.ok) return null;
  if (r.provider === 'google') return <p className="lx-attr">Translated by Google</p>;
  return <p className="lx-attr stub">Demo translation service — this is NOT a Google translation.</p>;
}

/** The sentence around a selection, for the "context" column. */
function sentenceAround(sel: Selection): string | undefined {
  const node = sel.anchorNode;
  const el = (node?.nodeType === 1 ? (node as Element) : node?.parentElement)?.closest('p, li, h1, h2, h3, blockquote, .prose, td, label, button');
  const text = (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const q = sel.toString().replace(/\s+/g, ' ').trim();
  if (!text || !q) return undefined;
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) ?? [text];
  const hit = sentences.find((s) => s.toLowerCase().includes(q.toLowerCase())) ?? text;
  return hit.trim().slice(0, 400);
}

// ───────────────────────── the open button + shortcut ─────────────────────────

export function LexiconButton({ className = 'icon-btn', compact }: { className?: string; compact?: boolean }) {
  const open = useLexicon((s) => s.openBook);
  return (
    <button className={`${className} lx-open-btn`} onClick={() => open()} title="The Lexicon of the Wanderer (L)" aria-keyshortcuts="L">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 5c3-1.5 6-1.5 8 0v15c-2-1.5-5-1.5-8 0zM20 5c-3-1.5-6-1.5-8 0v15c2-1.5 5-1.5 8 0z" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      <span className={compact ? 'sr-only' : undefined}>Lexicon</span>
    </button>
  );
}

/** L toggles the book (ignored while typing in a field). */
export function useLexiconHotkey() {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'l' && e.key !== 'L') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const st = useLexicon.getState();
      if (st.open) st.closeBook(); else st.openBook();
      e.preventDefault();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
}

// ───────────────────────── selection menu over game text ─────────────────────────

interface SelState { text: string; context?: string; x: number; y: number }

export function SelectionMenu() {
  const [sel, setSel] = useState<SelState | null>(null);
  const [pop, setPop] = useState<{ text: string; r: TranslateResult | null; saved?: 'new' | 'dup'; busy: boolean; x?: number; y?: number } | null>(null);
  const bookOpen = useLexicon((s) => s.open);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => {
      const s = window.getSelection();
      const text = s?.toString().replace(/\s+/g, ' ').trim() ?? '';
      if (!s || !text || text.length > 2000 || s.rangeCount === 0) { setSel(null); return; }
      const anchor = s.anchorNode?.nodeType === 1 ? (s.anchorNode as Element) : s.anchorNode?.parentElement;
      // only game text: not form fields, not the book itself, not the selection menu
      if (!anchor || anchor.closest('input, textarea, select, .lx-book, .lx-menu, .lx-pop, [contenteditable="true"]')) { setSel(null); return; }
      if (!/[A-Za-z]/.test(text)) { setSel(null); return; }
      const rect = s.getRangeAt(0).getBoundingClientRect();
      if (!rect.width && !rect.height) { setSel(null); return; }
      setSel({ text, context: sentenceAround(s), x: rect.left + rect.width / 2, y: rect.top });
    };
    const up = (e: Event) => { if (menuRef.current?.contains(e.target as Node)) return; setTimeout(read, 0); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSel(null); setPop(null); } else if (e.shiftKey) setTimeout(read, 0); };
    document.addEventListener('mouseup', up);
    document.addEventListener('touchend', up);
    document.addEventListener('keyup', key);
    return () => { document.removeEventListener('mouseup', up); document.removeEventListener('touchend', up); document.removeEventListener('keyup', key); };
  }, []);

  useEffect(() => { if (bookOpen) { setSel(null); setPop(null); } }, [bookOpen]);

  if (bookOpen) return null;
  const blocked = translationBlocked();
  const origin = (s: SelState): LexOrigin => ({ text: s.text, context: s.context, ...whereNow() });

  const doTranslate = async (s: SelState, save: boolean) => {
    if (blocked) return;
    noteAssist();
    const lx = useLexicon.getState();
    const pr = lx.active().prefs;
    const at = { x: s.x, y: s.y };
    setPop({ text: s.text, r: null, busy: true, ...at });
    setSel(null);
    const r = await translate(s.text, pr.source, pr.target);
    let saved: 'new' | 'dup' | undefined;
    if (r.ok) {
      lx.lookedUp(s.text);
      // automatic saving: short English expressions only; whole passages are never added silently
      if ((save || (pr.autoSave && isShortExpression(s.text))) && isShortExpression(s.text)) {
        const res = lx.add({ term: s.text, translation: r.text, sourceLang: r.detected ?? pr.source, targetLang: pr.target, provider: r.provider, context: s.context, ...whereNow() });
        saved = res.created ? 'new' : 'dup';
      }
    }
    setPop({ text: s.text, r, saved, busy: false, ...at });
  };

  return (
    <>
      {sel && (
        <div ref={menuRef} className="lx-menu" role="menu" aria-label="Selected text" style={{ left: Math.max(8, Math.min(window.innerWidth - 8, sel.x)), top: Math.max(8, sel.y - 8) }}
          onMouseDown={(e) => e.preventDefault()}>
          {blocked ? <span className="lx-menu-note">Translation is off during this challenge (Independent mode)</span> : (
            <>
              <button role="menuitem" onClick={() => doTranslate(sel, false)}>Translate</button>
              <button role="menuitem" onClick={() => (isShortExpression(sel.text) ? doTranslate(sel, true) : (useLexicon.getState().openBook('translate', origin(sel)), setSel(null)))}>Add to Lexicon</button>
            </>
          )}
          <button role="menuitem" onClick={() => { const st = useLexicon.getState(); const has = st.active().entries.some((e) => e.termKey === normalizeAnswer(sel.text) || e.term.toLowerCase() === sel.text.toLowerCase()); st.openBook(has ? 'vocab' : 'translate', origin(sel)); setSel(null); }}>View in Dictionary</button>
        </div>
      )}
      {pop && (
        <div className="lx-pop parchment" role="dialog" aria-label="Translation" style={popPos(pop.x, pop.y)}>
          <button className="lx-x" aria-label="Close" onClick={() => setPop(null)}>✕</button>
          <p className="lx-pop-src">{pop.text.length > 160 ? `${pop.text.slice(0, 160)}…` : pop.text}</p>
          {pop.busy ? <p className="lx-pop-tr muted">Consulting the Lexicon…</p> : pop.r?.ok ? (
            <>
              <p className="lx-pop-tr" lang={useLexicon.getState().active().prefs.target}>{pop.r.text}</p>
              {pop.r.detected && pop.r.detected !== 'en' && <p className="small muted">Detected: {languageName(pop.r.detected)}</p>}
              {pop.saved === 'new' && <p className="lx-saved">Written into your Lexicon</p>}
              {pop.saved === 'dup' && <p className="lx-saved">Already in your Lexicon — look-up counted</p>}
              <Attribution r={pop.r} />
            </>
          ) : <p className="lx-err">{pop.r && !pop.r.ok ? pop.r.message : ''}</p>}
          <div className="row gap wrap">
            {pop.r?.ok && !pop.saved && isShortExpression(pop.text) && <button className="btn small" onClick={() => { const r = pop.r as Extract<TranslateResult, { ok: true }>; const res = useLexicon.getState().add({ term: pop.text, translation: r.text, provider: r.provider, sourceLang: r.detected ?? 'en', ...whereNow() }); setPop({ ...pop, saved: res.created ? 'new' : 'dup' }); }}>Add to Lexicon</button>}
            <button className="btn small ghost" onClick={() => { useLexicon.getState().openBook('translate', { text: pop.text, ...whereNow() }); setPop(null); }}>Open the Lexicon</button>
          </div>
        </div>
      )}
    </>
  );
}

/** Popup just below the selected text, kept inside the window (falls back to the upper right). */
function popPos(x?: number, y?: number): React.CSSProperties | undefined {
  if (x === undefined || y === undefined || typeof window === 'undefined' || window.innerWidth < 640) return undefined;
  const w = Math.min(384, window.innerWidth - 32);
  const left = Math.max(16, Math.min(window.innerWidth - w - 16, x - w / 2));
  const below = y + 36;
  return below + 260 < window.innerHeight ? { left, right: 'auto', top: below } : { left, right: 'auto', top: 'auto', bottom: Math.max(16, window.innerHeight - y + 12) };
}

// ───────────────────────── the book ─────────────────────────

const TABS: [LexTab, string][] = [['translate', 'Translate'], ['vocab', 'My Vocabulary'], ['learned', 'Learned Words'], ['revision', 'Revision']];

export function LexiconBook() {
  const st = useLexicon();
  const ref = useRef<HTMLDivElement>(null);
  const p = st.active();
  useEffect(() => {
    if (!st.open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') st.closeBook(); };
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); prev?.focus?.(); };
  }, [st.open]);
  if (!st.open) return null;
  const s = statsOf(p);
  return (
    <div className={`lx-back ${p.prefs.animations ? 'anim' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && st.closeBook()}>
      <div className="lx-book" role="dialog" aria-modal="true" aria-labelledby="lx-title" tabIndex={-1} ref={ref}>
        <div className="lx-tabs" role="tablist" aria-label="Lexicon sections">
          {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={st.tab === k} className={`lx-tab ${st.tab === k ? 'on' : ''}`} onClick={() => st.setTab(k)}>{l}</button>)}
        </div>
        <header className="lx-head">
          <h2 id="lx-title">The Lexicon of the Wanderer</h2>
          <p className="lx-sub">{p.name} · {s.discovered} discovered · {s.learning} learning · {s.learned} learned{s.toRevise ? ` · ${s.toRevise} to revise` : ''}</p>
          <button className="lx-x" aria-label="Close the Lexicon" onClick={st.closeBook}>✕</button>
        </header>
        <div className="lx-pages" key={st.tab}>
          {st.tab === 'translate' && <TranslatePages />}
          {st.tab === 'vocab' && <VocabPages />}
          {st.tab === 'learned' && <LearnedPages />}
          {st.tab === 'revision' && <RevisionPages />}
        </div>
        <BookSettings />
      </div>
    </div>
  );
}

function BookSettings() {
  const st = useLexicon();
  const pr = st.active().prefs;
  return (
    <details className="lx-settings">
      <summary>Lexicon settings</summary>
      <div className="row gap wrap">
        <label className="check"><input type="checkbox" checked={pr.autoSave} onChange={(e) => st.setPrefs({ autoSave: e.target.checked })} /> Save short translated words automatically</label>
        <label className="check"><input type="checkbox" checked={pr.animations} onChange={(e) => st.setPrefs({ animations: e.target.checked })} /> Page and ink animations</label>
        <label className="check"><input type="checkbox" checked={pr.sounds} onChange={(e) => st.setPrefs({ sounds: e.target.checked })} /> Book sounds</label>
      </div>
      <p className="small muted">Your Lexicon belongs to the student profile “{st.active().name}” and stays when you start a new adventure.</p>
    </details>
  );
}

function LangSelect({ value, onChange, auto, label }: { value: string; onChange: (v: string) => void; auto?: boolean; label: string }) {
  const known = COMMON_LANGUAGES.some((l) => l.code === value);
  return (
    <select className="lx-lang" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {auto && <option value="auto">Detect language</option>}
      {!known && value !== 'auto' && <option value={value}>{languageName(value)}</option>}
      {COMMON_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
    </select>
  );
}

function TranslatePages() {
  const st = useLexicon();
  const pr = st.active().prefs;
  const [text, setText] = useState(st.origin?.text ?? '');
  const [r, setR] = useState<TranslateResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState('');
  const blocked = translationBlocked();
  const origin = st.origin;
  const run = async () => {
    if (blocked || !text.trim()) return;
    noteAssist();
    setBusy(true); setMsg(''); setCopied(false);
    const res = await translate(text, pr.source, pr.target);
    setBusy(false); setR(res);
    if (res.ok) st.lookedUp(text);
  };
  useEffect(() => { if (origin?.text && !blocked) void run(); }, []);   // a selection sent from the game is translated at once
  const save = (asNewSense = false) => {
    const tr = r?.ok ? r.text : manual.trim();
    if (!text.trim()) return;
    if (!tr) { setMsg('Write a translation first (or translate the text).'); return; }
    const res = st.add({ term: text, translation: tr, provider: r?.ok ? r.provider : 'manual', sourceLang: r?.ok ? r.detected ?? pr.source : pr.source, targetLang: pr.target, context: origin?.context, chapter: origin?.chapter ?? whereNow().chapter, location: origin?.location ?? whereNow().location, asNewSense });
    setMsg(res.created ? `Written as entry ${displayNumber(st.active().entries.length)}.` : `“${res.entry.term}” is already in your Lexicon — look-up counted${res.entry.alternatives.length ? '; the new meaning was kept as another meaning' : ''}.`);
  };
  const swap = () => { if (pr.source === 'auto') return; st.setPrefs({ source: pr.target, target: pr.source }); if (r?.ok) { setText(r.text); setR(null); } };
  const tooLong = text.length > 2000;
  return (
    <div className="lx-spread">
      <section className="lx-page left" aria-label="Text to translate">
        <div className="lx-langs"><LangSelect label="From" value={pr.source} auto onChange={(v) => st.setPrefs({ source: v })} />
          <button className="lx-swap" onClick={swap} disabled={pr.source === 'auto'} title="Swap languages" aria-label="Swap languages">⇄</button></div>
        <textarea className="lx-input" value={text} onChange={(e) => { setText(e.target.value); setR(null); }} placeholder="Write or paste a word, phrase or passage…" rows={7} lang={pr.source === 'auto' ? undefined : pr.source} />
        <p className={`small ${tooLong ? 'bad' : 'muted'}`}>{text.length} / 2000</p>
        {origin?.context && <p className="lx-ctx">“{origin.context}”{origin.location ? ` — ${origin.location}` : ''}</p>}
        <div className="row gap wrap">
          <button className="btn primary small" disabled={busy || blocked || !text.trim() || tooLong} onClick={run}>{busy ? 'Translating…' : 'Translate'}</button>
          <button className="btn ghost small" onClick={() => { setText(''); setR(null); setMsg(''); setManual(''); }}>Clear</button>
        </div>
        {blocked && <p className="notice small">Your teacher has chosen Independent mode: translation is unavailable until this challenge is finished. You can still open your saved words.</p>}
        {lexMode() === 'assisted' && inChallenge() && !blocked && <p className="small muted">Using translation now is recorded as help on this challenge.</p>}
      </section>
      <section className="lx-page right" aria-label="Translation">
        <div className="lx-langs"><LangSelect label="To" value={pr.target} onChange={(v) => st.setPrefs({ target: v })} /></div>
        <div className="lx-output" aria-live="polite" lang={pr.target}>
          {busy ? <p className="muted">The ink is drying…</p> : r?.ok ? <p className="lx-result">{r.text}</p> : r ? <p className="lx-err">{r.message}</p> : <p className="muted">The translation will appear here.</p>}
        </div>
        {r?.ok && r.detected && pr.source === 'auto' && <p className="small muted">Detected language: {languageName(r.detected)}</p>}
        <Attribution r={r} />
        {(!r || !r.ok) && <label className="field"><span>Or write your own translation</span><input className="input" value={manual} onChange={(e) => setManual(e.target.value)} /></label>}
        <div className="row gap wrap">
          <button className="btn small" disabled={!text.trim()} onClick={() => save(false)}>Save to Lexicon</button>
          {st.active().entries.some((e) => e.termKey === normalizeAnswer(text)) && <button className="btn ghost small" onClick={() => save(true)} title="Keep as a separate meaning in this context">Save as a new meaning</button>}
          <button className="btn ghost small" disabled={!r?.ok} onClick={async () => { try { await navigator.clipboard.writeText(r && r.ok ? r.text : ''); setCopied(true); } catch { setMsg('Copying is not allowed here — select the text and copy it.'); } }}>{copied ? 'Copied' : 'Copy'}</button>
        </div>
        {msg && <p className="lx-saved">{msg}</p>}
        <p className="small muted">Machine translation can miss the meaning in context. Check it, and correct the entry in My Vocabulary if needed.</p>
      </section>
    </div>
  );
}

function EntryCard({ n, e, open, onToggle }: { n: number; e: LexEntry; open: boolean; onToggle: () => void }) {
  const st = useLexicon();
  const requires = useGame((s) => s.teacher.learnedRequiresRevision ?? false);
  const [edit, setEdit] = useState(false);
  const [term, setTerm] = useState(e.term);
  const [tr, setTr] = useState(e.translation);
  const [notes, setNotes] = useState(e.notes ?? '');
  const [sure, setSure] = useState(false);
  const [msg, setMsg] = useState('');
  const fresh = st.highlight === e.id;
  return (
    <li className={`lx-entry ${fresh ? 'fresh' : ''} s-${e.status}`}>
      <button className="lx-entry-row" onClick={onToggle} aria-expanded={open}>
        <span className="lx-num">{displayNumber(n)}</span>
        <span className="lx-term" lang={e.sourceLang}>{e.term}{e.sense ? <sup> {e.sense}</sup> : null}</span>
        <span className="lx-tr" lang={e.targetLang}>{e.translation || <i className="muted">no translation yet</i>}</span>
        <StatusMark s={e.status} />
      </button>
      {open && (
        <div className="lx-entry-body">
          {edit ? (
            <div className="lx-edit">
              <label className="field"><span>English</span><input className="input" value={term} onChange={(x) => setTerm(x.target.value)} /></label>
              <label className="field"><span>Translation</span><input className="input" value={tr} onChange={(x) => setTr(x.target.value)} /></label>
              <label className="field"><span>My notes</span><textarea className="input" rows={2} value={notes} onChange={(x) => setNotes(x.target.value)} /></label>
              <div className="row gap"><button className="btn small primary" disabled={!term.trim()} onClick={() => { st.edit(e.id, { term: term.trim(), translation: tr.trim(), notes: notes.trim() || undefined }); setEdit(false); }}>Save</button><button className="btn small ghost" onClick={() => setEdit(false)}>Cancel</button></div>
            </div>
          ) : (
            <>
              {e.alternatives.length > 0 && <p className="small">Other meanings: {e.alternatives.join('; ')}</p>}
              {e.context && <p className="lx-ctx">“{e.context}”</p>}
              <p className="small muted">{[e.chapter ? `Chapter ${e.chapter}` : '', e.location, new Date(e.addedAt).toLocaleDateString(), `looked up ${e.lookups}×`, e.provider === 'google' ? 'Google translation' : e.provider === 'stub' ? 'demo translation (not Google)' : e.provider === 'edited' ? 'translation edited' : 'own translation'].filter(Boolean).join(' · ')}</p>
              {e.notes && <p className="lx-note">{e.notes}</p>}
              {e.teacherNotes && <p className="lx-note teacher">Teacher: {e.teacherNotes}</p>}
              <div className="lx-status-row" role="group" aria-label="Learning status">
                {(['discovered', 'learning', 'learned'] as LexStatus[]).map((s) => (
                  <button key={s} className={`lx-status ${e.status === s ? 'on' : ''}`} aria-pressed={e.status === s} onClick={() => { const ok = st.status(e.id, s, 'student', requires); setMsg(ok ? '' : 'Your teacher asks that a word is learned through revision first.'); }}><StatusMark s={s} /> {STATUS_LABEL[s]}</button>
                ))}
              </div>
              {msg && <p className="small bad">{msg}</p>}
              <div className="row gap wrap">
                <button className="btn small ghost" onClick={() => setEdit(true)}>Edit</button>
                {sure ? <><button className="btn small danger" onClick={() => st.remove(e.id)}>Yes, remove</button><button className="btn small ghost" onClick={() => setSure(false)}>Keep it</button></> : <button className="btn small ghost" onClick={() => setSure(true)}>Remove</button>}
              </div>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function ManualAdd() {
  const st = useLexicon();
  const [term, setTerm] = useState('');
  const [tr, setTr] = useState('');
  const [ctx, setCtx] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <details className="lx-manual">
      <summary>Add a word by hand</summary>
      <div className="lx-edit">
        <label className="field"><span>English word or phrase</span><input className="input" value={term} onChange={(e) => setTerm(e.target.value)} maxLength={200} /></label>
        <label className="field"><span>Translation</span><input className="input" value={tr} onChange={(e) => setTr(e.target.value)} maxLength={1000} /></label>
        <label className="field"><span>Context (optional)</span><input className="input" value={ctx} onChange={(e) => setCtx(e.target.value)} maxLength={400} /></label>
        <button className="btn small" disabled={!term.trim() || !tr.trim()} onClick={() => { const r = st.add({ term, translation: tr, provider: 'manual', context: ctx || undefined, ...whereNow() }); setMsg(r.created ? 'Written into the Lexicon.' : 'Already in the Lexicon — the look-up was counted.'); setTerm(''); setTr(''); setCtx(''); }}>Write it in</button>
        {msg && <p className="lx-saved">{msg}</p>}
      </div>
    </details>
  );
}

function VocabPages() {
  const st = useLexicon();
  const p = st.active();
  const [q, setQ] = useState(st.origin?.text ?? '');
  const [status, setStatus] = useState<LexStatus | 'all'>('all');
  const [chapter, setChapter] = useState<number | 'all'>('all');
  const [sort, setSort] = useState<SortKey>('chrono');
  const [open, setOpen] = useState<string | null>(null);
  const list = filterEntries(p, { q, status, chapter, sort });
  const chapters = [...new Set(p.entries.map((e) => e.chapter).filter((c): c is number => typeof c === 'number'))].sort((a, b) => a - b);
  useEffect(() => { if (list.length === 1) setOpen(list[0].e.id); }, []);
  return (
    <div className="lx-single">
      <div className="lx-tools">
        <input className="input" type="search" placeholder="Search words, translations, context" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the Lexicon" />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as LexStatus | 'all')}><option value="all">All statuses</option><option value="discovered">Discovered</option><option value="learning">Learning</option><option value="learned">Learned</option></select>
        <select aria-label="Chapter" value={String(chapter)} onChange={(e) => setChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))}><option value="all">All chapters</option>{chapters.map((c) => <option key={c} value={c}>Chapter {c}</option>)}</select>
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}><option value="chrono">In order collected</option><option value="alpha">A–Z</option><option value="lookups">Most looked up</option></select>
      </div>
      {p.entries.length === 0 ? <p className="lx-empty">The pages are empty. Select a word in the story and choose <b>Translate</b> or <b>Add to Lexicon</b> — it will be written here.</p>
        : list.length === 0 ? <p className="lx-empty">No entry matches.</p>
        : <ol className="lx-list">{list.map(({ n, e }) => <EntryCard key={e.id} n={n} e={e} open={open === e.id} onToggle={() => setOpen(open === e.id ? null : e.id)} />)}</ol>}
      <ManualAdd />
    </div>
  );
}

function LearnedPages() {
  const st = useLexicon();
  const list = filterEntries(st.active(), { status: 'learned' });
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="lx-single">
      <p className="small muted">Words sealed as learned. Marking one as Learning again sends it back to revision.</p>
      {list.length ? <ol className="lx-list">{list.map(({ n, e }) => <EntryCard key={e.id} n={n} e={e} open={open === e.id} onToggle={() => setOpen(open === e.id ? null : e.id)} />)}</ol>
        : <p className="lx-empty">No sealed words yet. Words become Learned after several successful revisions spread over days (or when you or your teacher mark them).</p>}
    </div>
  );
}

// ───────────────────────── revision ─────────────────────────

const KIND_LABEL: Record<Activity['kind'], string> = {
  'flash-en': 'Flashcards: English → meaning', 'flash-native': 'Flashcards: meaning → English', quiz: 'Choose the meaning', 'quiz-reverse': 'Choose the English word',
  match: 'Match the pairs', memory: 'Memory', scramble: 'Unscramble the word', spelling: 'Spell it', gap: 'Fill the gap',
};

function RevisionPages() {
  const st = useLexicon();
  const p = st.active();
  const level = useGame((s) => s.teacher.cefr);
  const [plan, setPlan] = useState<Activity[] | null>(null);
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [score, setScore] = useState({ ok: 0, all: 0 });
  const [done, setDone] = useState(false);
  const s = statsOf(p);
  const usable = p.entries.filter((e) => e.translation.trim()).length;
  const answer = (id: string, ok: boolean) => { st.answer(id, ok); setSeen((x) => new Set(x).add(id)); setScore((x) => ({ ok: x.ok + (ok ? 1 : 0), all: x.all + 1 })); };
  const next = () => { if (plan && step + 1 < plan.length) setStep(step + 1); else { setDone(true); st.finishSession(seen.size); } };
  if (usable < 3) return <div className="lx-single"><p className="lx-empty">Revision is built only from words you have collected. Collect at least 3 words with translations to begin (you have {usable}).</p></div>;
  if (!plan) {
    return (
      <div className="lx-single lx-rev-start">
        <p>{s.toRevise ? `${s.toRevise} word${s.toRevise === 1 ? '' : 's'} are waiting for revision.` : 'Nothing is overdue — a short session still strengthens your words.'}</p>
        <p className="small muted">Level {level}: the session picks the words you looked up most, answered wrongly or have not revised lately. A word moves up only when it is due, so cramming the same word does not count.</p>
        <button className="btn primary" onClick={() => { const pl = planSession(p, level); setPlan(pl); setStep(0); setSeen(new Set()); setScore({ ok: 0, all: 0 }); setDone(false); }}>Begin revision</button>
      </div>
    );
  }
  if (!plan.length) return <div className="lx-single"><p className="lx-empty">Your words cannot yet support these exercises honestly (for example, quizzes need enough different translations). Add a few more words.</p><button className="btn small" onClick={() => setPlan(null)}>Back</button></div>;
  if (done) {
    return (
      <div className="lx-single lx-rev-done">
        <h3>Session complete</h3>
        <p>{score.ok} of {score.all} answers correct · {seen.size} different words practised.</p>
        {seen.size < 5 && <p className="small muted">Sessions with at least 5 different words count towards the Beyond Translation achievement.</p>}
        <button className="btn primary small" onClick={() => setPlan(null)}>Another session</button>
      </div>
    );
  }
  const a = plan[step];
  return (
    <div className="lx-single lx-rev">
      <p className="lx-rev-head">{KIND_LABEL[a.kind]} <span className="muted small">· part {step + 1} of {plan.length}</span></p>
      <ActivityView key={`${step}-${a.kind}`} a={a} onAnswer={answer} onDone={next} />
    </div>
  );
}

function ActivityView({ a, onAnswer, onDone }: { a: Activity; onAnswer: (id: string, ok: boolean) => void; onDone: () => void }) {
  switch (a.kind) {
    case 'flash-en': case 'flash-native': return <Flashcards a={a} onAnswer={onAnswer} onDone={onDone} />;
    case 'quiz': case 'quiz-reverse': return <Quiz a={a} onAnswer={onAnswer} onDone={onDone} />;
    case 'match': return <Match a={a} onAnswer={onAnswer} onDone={onDone} />;
    case 'memory': return <Memory a={a} onAnswer={onAnswer} onDone={onDone} />;
    case 'scramble': case 'spelling': case 'gap': return <Typed a={a} onAnswer={onAnswer} onDone={onDone} />;
  }
}

type AProps = { a: Activity; onAnswer: (id: string, ok: boolean) => void; onDone: () => void };

function Flashcards({ a, onAnswer, onDone }: AProps) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const e = a.items[i];
  const front = a.kind === 'flash-en' ? e.term : e.translation;
  const back = a.kind === 'flash-en' ? e.translation : e.term;
  const mark = (ok: boolean) => { onAnswer(e.id, ok); setShown(false); if (i + 1 < a.items.length) setI(i + 1); else onDone(); };
  return (
    <div className="lx-card-wrap">
      <div className={`lx-card ${shown ? 'flipped' : ''}`}>
        <p className="lx-card-front">{front}</p>
        {shown && <p className="lx-card-back">{back}</p>}
        {shown && e.context && <p className="lx-ctx small">“{e.context}”</p>}
      </div>
      {!shown ? <button className="btn primary small" onClick={() => setShown(true)}>Show the answer</button> : (
        <div className="row gap"><button className="btn small" onClick={() => mark(true)}>I knew it</button><button className="btn small ghost" onClick={() => mark(false)}>Not yet</button></div>
      )}
      <p className="small muted">{i + 1} / {a.items.length} · be honest — the book only helps if you are.</p>
    </div>
  );
}

function Quiz({ a, onAnswer, onDone }: AProps) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const e = a.items[i];
  const right = a.kind === 'quiz' ? e.translation : e.term;
  const prompt = a.kind === 'quiz' ? e.term : e.translation;
  return (
    <div className="lx-quiz">
      <p className="lx-card-front">{prompt}</p>
      <div className="lx-options">
        {(a.options?.[e.id] ?? []).map((o) => (
          <button key={o} disabled={!!picked} className={`btn ${picked ? (o === right ? 'good' : o === picked ? 'bad' : '') : ''}`} onClick={() => { setPicked(o); onAnswer(e.id, o === right); }}>{o}</button>
        ))}
      </div>
      {picked && <button className="btn primary small" onClick={() => { setPicked(null); if (i + 1 < a.items.length) setI(i + 1); else onDone(); }}>Next</button>}
      <p className="small muted">{i + 1} / {a.items.length}</p>
    </div>
  );
}

function shuffled<T>(xs: T[]): T[] { const b = [...xs]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

function Match({ a, onAnswer, onDone }: AProps) {
  const right = useMemo(() => shuffled(a.items), [a]);
  const [pick, setPick] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<string | null>(null);
  const choose = (id: string) => {
    if (!pick) return;
    const ok = id === pick;
    if (ok) {
      onAnswer(pick, !wrong.has(pick));
      const d = new Set(done).add(pick); setDone(d); setPick(null);
      if (d.size === a.items.length) setTimeout(onDone, 500);
    } else { setWrong(new Set(wrong).add(pick)); setFlash(id); setTimeout(() => setFlash(null), 500); }
  };
  return (
    <div className="lx-match">
      <div className="col">{a.items.map((e) => <button key={e.id} disabled={done.has(e.id)} className={`btn ${pick === e.id ? 'on' : ''} ${done.has(e.id) ? 'good' : ''}`} onClick={() => setPick(e.id)}>{e.term}</button>)}</div>
      <div className="col">{right.map((e) => <button key={e.id} disabled={done.has(e.id) || !pick} className={`btn ${done.has(e.id) ? 'good' : ''} ${flash === e.id ? 'bad' : ''}`} onClick={() => choose(e.id)}>{e.translation}</button>)}</div>
      <p className="small muted span">Choose an English word, then its meaning. A pair counts as correct only if found without a wrong try.</p>
    </div>
  );
}

function Memory({ a, onAnswer, onDone }: AProps) {
  const cards = useMemo(() => shuffled(a.items.flatMap((e) => [{ k: `${e.id}:t`, id: e.id, text: e.term }, { k: `${e.id}:r`, id: e.id, text: e.translation }])), [a]);
  const [up, setUp] = useState<string[]>([]);
  const [got, setGot] = useState<Set<string>>(new Set());
  const [misses, setMisses] = useState<Set<string>>(new Set());
  const flip = (k: string) => {
    if (up.length === 2 || up.includes(k) || got.has(k.split(':')[0])) return;
    const n = [...up, k];
    setUp(n);
    if (n.length === 2) {
      const [x, y] = n.map((c) => cards.find((d) => d.k === c)!);
      if (x.id === y.id) {
        onAnswer(x.id, !misses.has(x.id));
        const g = new Set(got).add(x.id); setGot(g); setUp([]);
        if (g.size === a.items.length) setTimeout(onDone, 600);
      } else { setMisses(new Set(misses).add(x.id).add(y.id)); setTimeout(() => setUp([]), 900); }
    }
  };
  return (
    <div className="lx-memory">
      {cards.map((c) => { const open = up.includes(c.k) || got.has(c.id); return <button key={c.k} className={`lx-mem ${open ? 'open' : ''} ${got.has(c.id) ? 'good' : ''}`} onClick={() => flip(c.k)} aria-label={open ? c.text : 'Hidden card'}>{open ? c.text : '❦'}</button>; })}
    </div>
  );
}

function Typed({ a, onAnswer, onDone }: AProps) {
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [res, setRes] = useState<boolean | null>(null);
  const e = a.items[i];
  const prompt = a.kind === 'scramble' ? a.scrambled![e.id] : a.kind === 'gap' ? a.gaps![e.id] : e.translation;
  const submit = () => { if (res !== null || !val.trim()) return; const ok = checkTyped(e, val); setRes(ok); onAnswer(e.id, ok); };
  return (
    <form className="lx-typed" onSubmit={(x) => { x.preventDefault(); if (res === null) submit(); else { setVal(''); setRes(null); if (i + 1 < a.items.length) setI(i + 1); else onDone(); } }}>
      <p className={a.kind === 'scramble' ? 'lx-scramble' : 'lx-card-front'}>{prompt}</p>
      {a.kind === 'gap' && <p className="small muted">Meaning: {e.translation}</p>}
      <input className="input" value={val} onChange={(x) => setVal(x.target.value)} disabled={res !== null} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Your answer" autoFocus />
      {res !== null && <p className={res ? 'good' : 'bad'}>{res ? 'Correct.' : <>The answer: <b>{e.term}</b></>}</p>}
      <button className="btn primary small" type="submit" disabled={res === null && !val.trim()}>{res === null ? 'Check' : 'Next'}</button>
      <p className="small muted">{i + 1} / {a.items.length}</p>
    </form>
  );
}

// ───────────────────────── teacher tab ─────────────────────────

export function TeacherLexicon() {
  const lx = useLexicon();
  const teacher = useGame((s) => s.teacher);
  const setTeacher = useGame((s) => s.setTeacher);
  const p = lx.active();
  const [name, setName] = useState(p.name);
  const [newName, setNewName] = useState('');
  const [del, setDel] = useState(false);
  const [ep, setEp] = useState(endpointOverride());
  const [csvFor, setCsvFor] = useState<LexStatus | 'all' | null>(null);
  const [sheet, setSheet] = useState(false);
  const [bk, setBk] = useState('');
  const [imp, setImp] = useState('');
  const [impMsg, setImpMsg] = useState('');
  const [edit, setEdit] = useState<string | null>(null);
  const [tn, setTn] = useState('');
  const [tr, setTr] = useState('');
  useEffect(() => { setName(p.name); setDel(false); }, [p.id]);
  const s = statsOf(p);
  const frequent = [...p.entries].sort((a, b) => b.lookups - a.lookups).filter((e) => e.lookups > 1).slice(0, 10);
  const practice = p.entries.filter((e) => needsRevision(e)).sort((a, b) => b.srs.wrong - a.srs.wrong || b.lookups - a.lookups).slice(0, 10);
  const csv = csvFor ? toCsv(p, csvFor === 'all' ? undefined : csvFor) : '';
  const rows = filterEntries(p, {});
  return (
    <section className="panel teacher-lex">
      <h3>Student profile</h3>
      <div className="row gap wrap">
        <select aria-label="Student" value={lx.activeId} onChange={(e) => lx.switchProfile(e.target.value)}>{Object.values(lx.profiles).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <input className="input" aria-label="Rename student" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        <button className="btn small" disabled={!name.trim() || name === p.name} onClick={() => lx.renameProfile(p.id, name)}>Rename</button>
        <input className="input" placeholder="New student name" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={60} />
        <button className="btn small" disabled={!newName.trim()} onClick={() => { lx.newProfile(newName.trim()); setNewName(''); }}>Add student</button>
        {del ? <><button className="btn small danger" onClick={() => lx.deleteProfile(p.id)}>Delete {p.name}'s Lexicon for good</button><button className="btn small ghost" onClick={() => setDel(false)}>Cancel</button></> : <button className="btn small ghost" onClick={() => setDel(true)}>Delete profile</button>}
      </div>
      <p className="small muted">{s.discovered} entries · {s.learning} learning · {s.learned} learned · {s.toRevise} need practice · {p.stats.revisionSessions} revision sessions · {p.stats.sessions} study sessions · {p.stats.translations} translations.</p>

      <h3>Translation during challenges</h3>
      <div className="row gap wrap" role="radiogroup" aria-label="Lexicon mode">
        {([['free', 'Free use', 'Translation available everywhere, not recorded.'], ['assisted', 'Assisted', 'Available; using it during a challenge marks that challenge as assisted.'], ['independent', 'Independent', 'Unavailable while a challenge is open. Saved words stay readable.']] as [LexMode, string, string][]).map(([k, l, d]) => (
          <label key={k} className="check" title={d}><input type="radio" name="lexmode" checked={(teacher.lexiconMode ?? 'assisted') === k} onChange={() => setTeacher({ lexiconMode: k })} /> {l} <span className="small muted">— {d}</span></label>
        ))}
      </div>
      <label className="check"><input type="checkbox" checked={teacher.learnedRequiresRevision ?? false} onChange={(e) => setTeacher({ learnedRequiresRevision: e.target.checked })} /> Students may mark a word as Learned only after successful revision</label>

      <h3>Translation service</h3>
      <p className="small muted">The game calls your own translation server, which holds the Google Cloud key. Leave empty to use the address the game was built with.</p>
      <div className="row gap wrap"><input className="input wide" placeholder="https://your-translation-server.example/translate" value={ep} onChange={(e) => setEp(e.target.value)} /><button className="btn small" onClick={() => setEndpointOverride(ep.trim())}>Use this server</button></div>

      <div className="grid-2">
        <div><h3>Most looked-up</h3>{frequent.length ? <ol className="small">{frequent.map((e) => <li key={e.id}>{e.term} — {e.lookups}×</li>)}</ol> : <p className="small muted">No repeated look-ups yet.</p>}</div>
        <div><h3>Need practice</h3>{practice.length ? <ul className="small">{practice.map((e) => <li key={e.id}>{e.term} ({e.srs.wrong} wrong, {e.lookups} look-ups)</li>)}</ul> : <p className="small muted">Nothing flagged.</p>}</div>
      </div>

      <h3>Vocabulary</h3>
      {rows.length ? (
        <div className="table-scroll"><table className="rules small lx-table">
          <thead><tr><th>No.</th><th>English</th><th>Translation</th><th>Context</th><th>Status</th><th>Teacher notes</th><th /></tr></thead>
          <tbody>{rows.map(({ n, e }) => (
            <tr key={e.id}>
              <td className="num">{displayNumber(n)}</td><td>{e.term}</td>
              <td>{edit === e.id ? <input className="input" value={tr} onChange={(x) => setTr(x.target.value)} /> : e.translation}</td>
              <td className="ctx">{e.context}</td>
              <td><select aria-label={`Status of ${e.term}`} value={e.status} onChange={(x) => lx.status(e.id, x.target.value as LexStatus, 'teacher', false)}>{(['discovered', 'learning', 'learned'] as LexStatus[]).map((s2) => <option key={s2} value={s2}>{STATUS_LABEL[s2]}</option>)}</select></td>
              <td>{edit === e.id ? <input className="input" value={tn} onChange={(x) => setTn(x.target.value)} /> : e.teacherNotes}</td>
              <td>{edit === e.id ? <button className="btn small" onClick={() => { lx.edit(e.id, { translation: tr.trim(), teacherNotes: tn.trim() || undefined }); setEdit(null); }}>Save</button> : <button className="btn small ghost" onClick={() => { setEdit(e.id); setTn(e.teacherNotes ?? ''); setTr(e.translation); }}>Edit</button>}</td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <p className="small muted">This student has not collected any words yet.</p>}

      <h3>Export</h3>
      <div className="row gap wrap">
        <button className="btn small" onClick={() => setCsvFor('all')}>CSV: all words</button>
        <button className="btn small" onClick={() => setCsvFor('learning')}>CSV: learning</button>
        <button className="btn small" onClick={() => setCsvFor('learned')}>CSV: learned</button>
        <button className="btn small" onClick={() => setSheet(!sheet)}>{sheet ? 'Hide' : 'Show'} printable vocabulary sheet</button>
      </div>
      {csvFor && <><p className="small muted">Copy this into a spreadsheet (columns: Number, English, Translation, Context, Learning Status, then extras).</p><textarea className="mono" rows={6} readOnly value={csv} aria-label="Vocabulary CSV" onFocus={(e) => e.currentTarget.select()} />
        <button className="btn small" onClick={async () => { try { await navigator.clipboard.writeText(csv); } catch { /* select manually */ } }}>Copy to clipboard</button></>}
      {sheet && (
        <div className="lx-sheet print-area">
          <h2>{p.name} — vocabulary</h2>
          <p className="small">{new Date().toLocaleDateString()} · {p.entries.length} entries. Use your browser’s Print command to print this sheet.</p>
          <table><thead><tr><th>No.</th><th>English</th><th>Translation</th><th>Context</th><th>Status</th></tr></thead>
            <tbody>{rows.map(({ n, e }) => <tr key={e.id}><td>{displayNumber(n)}</td><td>{e.term}</td><td>{e.translation}</td><td>{e.context}</td><td>{STATUS_LABEL[e.status]}</td></tr>)}</tbody></table>
        </div>
      )}

      <h3>Backup</h3>
      <div className="row gap wrap">
        <button className="btn small" onClick={() => setBk(lx.backup())}>Show backup of {p.name}'s Lexicon</button>
      </div>
      {bk && <textarea className="mono" rows={5} readOnly value={bk} aria-label="Lexicon backup" onFocus={(e) => e.currentTarget.select()} />}
      <label className="field"><span>Restore from a backup (paste the text)</span><textarea className="mono" rows={4} value={imp} onChange={(e) => setImp(e.target.value)} /></label>
      <div className="row gap wrap">
        {(['new', 'replace'] as const).map((m) => <button key={m} className="btn small" disabled={!imp.trim()} onClick={() => { try { const r = lx.importBackup(JSON.parse(imp), m); setImpMsg(r.message); if (r.ok) setImp(''); } catch { setImpMsg('That text is not valid backup data.'); } }}>{m === 'new' ? 'Import as a new student' : `Replace ${p.name}'s Lexicon`}</button>)}
      </div>
      {impMsg && <p className="small">{impMsg}</p>}
    </section>
  );
}

