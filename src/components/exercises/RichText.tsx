import React, { useState } from 'react';
import { useGame, adventureOf } from '../../stores/game';
import type { Cefr, DocumentDef } from '../../types';
import { LEVEL_LABEL, resolveDocument, resolveLevel } from '../../engine/levels';
import type { GameState } from '../../types';

/**
 * Words that a glossary note must not explain right now: anything that appears in the active, assessed
 * challenge (its vocabulary list, items, options or answers). The note returns once the challenge is over;
 * during the challenge, help comes only through the challenge's own hint lines.
 */
function protectedWords(g: GameState | null): (w: string) => boolean {
  const st = g?.stage;
  if (!g || !st?.exerciseId || (st.step !== 'exercise' && st.step !== 'recovery')) return () => false;
  const base = adventureOf(g).exercises[st.exerciseId];
  if (!base) return () => false;
  let ex = base;
  try { ex = resolveLevel(base, st.level ?? 'B1-B2').ex; } catch { /* fall back to the base text */ }
  const hay = (JSON.stringify(ex.body) + ' ' + (ex.vocabulary ?? []).join(' ')).toLowerCase();
  return (w) => new RegExp(`\\b${w.toLowerCase().replace(/[^a-z' -]/g, '')}`).test(hay);
}

/** Renders text, turning [[word]] into a clickable glossary entry when glossary help is on. */
export function RichText({ text }: { text: string }) {
  const g = useGame((s) => s.game);
  const teacher = useGame((s) => s.teacher);
  const glossary = adventureOf(g).glossary;
  const marginNotes = g?.character.specialAbilities.some((a) => a.name === 'Margin Notes');
  const on = teacher.glossary || marginNotes;
  const examples = adventureOf(g).glossaryExamples ?? {};
  const locked = protectedWords(g);
  // Glossary terms are found automatically (first use in each paragraph), so every level gets the same help;
  // explicit [[word]] marks are still honoured.
  const terms = Object.keys(glossary).sort((x, y) => y.length - x.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(\\[\\[[^\\]]+\\]\\]|\\b(?:${terms.join('|') || '(?!)'})\\b)`, 'gi');
  const seen = new Set<string>();
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        const m = /^\[\[([^\]]+)\]\]$/.exec(p);
        const word = m ? m[1] : p;
        const key = word.toLowerCase();
        const def = glossary[key];
        if (!m && (!def || i % 2 === 0)) return <React.Fragment key={i}>{p}</React.Fragment>;
        const show = on && def && !seen.has(key) && !locked(word);
        seen.add(key);
        return show ? <Gloss key={i} word={word} def={def} example={examples[key]} /> : <React.Fragment key={i}>{word}</React.Fragment>;
      })}
    </>
  );
}

function Gloss({ word, def, example }: { word: string; def: string; example?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="gloss-wrap">
      <button type="button" className="gloss" aria-expanded={open} onClick={() => setOpen((o) => !o)} onBlur={() => setOpen(false)}>{word}</button>
      {open && <span role="tooltip" className="gloss-pop"><b>{word}</b> — {def}{example && <i className="gloss-ex">“{example}”</i>}</span>}
    </span>
  );
}

export function DocumentView({ doc: raw, level }: { doc: DocumentDef; level?: Cefr }) {
  const current = useGame((s) => s.teacher.cefr);
  const lv = level ?? current;
  const doc = resolveDocument(raw, lv);
  return (
    <article className={`document doc-${doc.kind}`} aria-label={doc.title}>
      <header>
        <h3>{doc.title}</h3>
        {doc.from && <p className="doc-from">{doc.from}</p>}
      </header>
      {doc.missingLevel && <p className="notice small">This document has no {LEVEL_LABEL[lv]} version yet — the B1–B2 text is shown.</p>}
      {doc.body.map((p, i) => <p key={i}><RichText text={p} /></p>)}
    </article>
  );
}
