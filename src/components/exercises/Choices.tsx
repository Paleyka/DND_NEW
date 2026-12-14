import React, { useMemo } from 'react';
import type { AudioLine } from '../../types';
import { arrangeOptions, optionId } from '../../engine/levels';

type Q = { prompt: string; options: string[]; answer: number | number[]; fixedOrder?: boolean };

/**
 * Multiple-choice list shared by every challenge type.
 * · The display order comes from arrangeOptions(questions, seed): balanced key positions, stable for
 *   a given seed (so a reload shows the same order), meaningful orders kept.
 * · Picks are stable option ids (derived from the option text), never positions or letters.
 */
export function ChoiceList({ qs, seed, picks, onPick, eliminated = {}, name, multi }: {
  qs: Q[]; seed: number; picks: (string | string[] | null)[]; onPick: (qi: number, id: string) => void;
  eliminated?: Record<number, string[]>; name: string; multi?: boolean;
}) {
  const order = useMemo(() => arrangeOptions(qs, seed), [qs, seed]);
  return (
    <div className="q-list">{qs.map((q, qi) => {
      const isMulti = multi ?? Array.isArray(q.answer);
      return (
        <fieldset key={qi} className="q">
          <legend><span className="qn">{qi + 1}</span> {q.prompt}{isMulti && <em className="muted"> (choose all that apply)</em>}</legend>
          <div className="opts">{order[qi].map((oi, pos) => {
            const id = optionId(q.options[oi]);
            const letter = String.fromCharCode(65 + pos);
            if (eliminated[qi]?.includes(id)) return <span key={id} className="opt out"><s>{letter}. {q.options[oi]}</s></span>;
            const p = picks[qi];
            const checked = Array.isArray(p) ? p.includes(id) : p === id;
            return (
              <label key={id} className={`opt ${checked ? 'on' : ''}`} data-option-id={id}>
                <input type={isMulti ? 'checkbox' : 'radio'} name={`${name}-${qi}`} checked={checked} onChange={() => onPick(qi, id)} />
                <span><b className="opt-letter">{letter}.</b> {q.options[oi]}</span>
              </label>
            );
          })}</div>
        </fieldset>
      );
    })}</div>
  );
}

/** Listening is switched off in this version: the conversation is printed instead of played. */
export function Transcript({ title, lines }: { title: string; lines: AudioLine[] }) {
  return (
    <article className="document doc-scroll transcript" aria-label={title}>
      <header><h3>{title}</h3><p className="doc-from">What you overhear — printed transcript (listening challenges are switched off in this version)</p></header>
      {lines.map((l, i) => <p key={i}><b>{l.speaker}:</b> {l.text}</p>)}
    </article>
  );
}

export const togglePick = (cur: string | string[] | null, id: string, multi: boolean): string | string[] => {
  if (!multi) return id;
  const a = Array.isArray(cur) ? cur : [];
  return a.includes(id) ? a.filter((x) => x !== id) : [...a, id];
};

export const keyText = (q: Q) => (Array.isArray(q.answer) ? q.answer.map((a) => q.options[a]).join('; ') : q.options[q.answer]);
export type { Q as ChoiceQuestion };
export const Spacer = () => <React.Fragment />;
