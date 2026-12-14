import type { ChallengeResult, ExerciseBody, ExerciseDef, ItemResult, Cefr, RubricCriterion } from '../types';
import { performanceBonus } from './abilities';
import { optionIndexById, resolveLevel } from './levels';

export type Answers =
  | { type: 'mcq'; picks: (string | string[] | number | number[] | null)[] }   // stable option ids (numbers = authored index, legacy)
  | { type: 'gapfill'; values: string[] }
  | { type: 'ordering'; order: number[] }         // indices into the correct list, as arranged by the player
  | { type: 'matching'; picks: (number | null)[] } // for each pair, index of the chosen right-hand item
  | { type: 'error'; picks: { index: number | null; text: string }[] };

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/^[\s"'.,!?;:]+|[\s"'.,!?;:]+$/g, '')
    .trim();
}

export function accepts(given: string, accepted: string[]): boolean {
  const g = normalize(given);
  return g.length > 0 && accepted.some((a) => normalize(a) === g);
}

const sameSet = (a: number[], b: number[]) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

/** Applies a CEFR variant on top of the base exercise. The game uses resolveLevel (strict, reports a missing level). */
export function resolveVariant(ex: ExerciseDef, level: Cefr): ExerciseDef {
  const v = ex.variants?.[level];
  // partial (legacy) variants are merged; complete level versions go through the strict resolver
  if (v && (!v.body || !v.narrativeFrame)) return { ...ex, ...v, id: ex.id } as ExerciseDef;
  return resolveLevel(ex, level).ex;
}

const toIndex = (q: { options: string[] }, p: string | string[] | number | number[] | null | undefined): number | number[] | null => {
  if (p === null || p === undefined) return null;
  if (Array.isArray(p)) return (p as (string | number)[]).map((x) => (typeof x === 'number' ? x : optionIndexById(q, x)));
  return typeof p === 'number' ? p : optionIndexById(q, p);
};

export function evaluate(body: ExerciseBody, answers: Answers): { items: ItemResult[]; score: number; total: number } {
  const items: ItemResult[] = [];
  let score = 0;
  if (body.type === 'mcq' && answers.type === 'mcq') {
    body.questions.forEach((q, i) => {
      const pick = toIndex(q, answers.picks[i]);
      const correct = Array.isArray(q.answer)
        ? Array.isArray(pick) && sameSet(pick, q.answer)
        : pick === q.answer;
      const fmt = (p: number | number[] | null | undefined) => p === null || p === undefined ? '—' : (Array.isArray(p) ? p.map((x) => q.options[x]).join('; ') : q.options[p]);
      if (correct) score++;
      items.push({ prompt: q.prompt, given: fmt(pick), correct, expected: fmt(q.answer), explanation: q.explanation });
    });
    return { items, score, total: body.questions.length };
  }
  if (body.type === 'gapfill' && answers.type === 'gapfill') {
    body.items.forEach((it, i) => {
      const given = answers.values[i] ?? '';
      const correct = accepts(given, it.answers);
      if (correct) score++;
      items.push({ prompt: `${it.before} ___ ${it.after}`, given: given || '—', correct, expected: it.answers[0], explanation: it.explanation });
    });
    return { items, score, total: body.items.length };
  }
  if (body.type === 'ordering' && answers.type === 'ordering') {
    body.items.forEach((it, pos) => {
      const placed = answers.order[pos];
      const correct = placed === pos;
      if (correct) score++;
      items.push({ prompt: `Position ${pos + 1}`, given: placed !== undefined ? body.items[placed] : '—', correct, expected: it, explanation: correct ? 'In the right place.' : `This position belongs to: “${it}”.` });
    });
    return { items, score, total: body.items.length };
  }
  if (body.type === 'matching' && answers.type === 'matching') {
    body.pairs.forEach((p, i) => {
      const pick = answers.picks[i];
      const correct = pick === i;
      if (correct) score++;
      const rights = [...body.pairs.map((x) => x.right), ...(body.distractors ?? [])];
      items.push({ prompt: p.left, given: pick === null || pick === undefined ? '—' : rights[pick], correct, expected: p.right, explanation: correct ? 'Correct match.' : `“${p.left}” goes with “${p.right}”.` });
    });
    return { items, score, total: body.pairs.length };
  }
  if (body.type === 'error' && answers.type === 'error') {
    body.items.forEach((it, i) => {
      const a = answers.picks[i] ?? { index: null, text: '' };
      const tokens = it.sentence.split(' ');
      const foundError = a.index === it.errorIndex;
      const fixed = foundError && accepts(a.text, it.corrections);
      const pts = fixed ? 1 : foundError ? 0.5 : 0;
      score += pts;
      items.push({
        prompt: it.sentence,
        given: a.index === null ? '—' : `${tokens[a.index]} → ${a.text || '…'}`,
        correct: fixed,
        expected: `${tokens[it.errorIndex]} → ${it.corrections[0]}`,
        explanation: (foundError && !fixed ? 'You found the error, but the correction is not right. ' : '') + it.explanation,
      });
    });
    return { items, score, total: body.items.length };
  }
  throw new Error(`Answer type ${answers.type} does not match exercise type ${body.type}`);
}

export function buildResult(ex: ExerciseDef, answers: Answers, table: [number, number, number, number], chapter: number): ChallengeResult {
  const { items, score, total } = evaluate(ex.body, answers);
  const accuracy = total ? score / total : 0;
  return {
    exerciseId: ex.id, ability: ex.ability, score, total, accuracy,
    bonus: performanceBonus(accuracy, table), assessment: 'auto', items,
    skillTags: ex.skillTags, at: Date.now(), chapter,
  };
}

export const wordCount = (s: string) => (s.trim().match(/[A-Za-z’'-]+/g) ?? []).length;

/**
 * Open (writing/speaking) tasks are NOT auto-graded. A rubric score comes from
 * the teacher (full bonus table) or from self-assessment (provisional bonus,
 * capped at +2 and clearly labelled).
 */
export function openResult(ex: ExerciseDef, response: string, rubricPoints: number[], by: 'self' | 'teacher', table: [number, number, number, number], chapter: number): ChallengeResult {
  const rubric = (ex.body as { rubric: RubricCriterion[] }).rubric;
  const total = rubric.length * 2;
  const score = rubricPoints.reduce((a, b) => a + b, 0);
  const accuracy = total ? score / total : 0;
  const full = performanceBonus(accuracy, table);
  const bonus = by === 'teacher' ? full : Math.min(2, full);
  return {
    exerciseId: ex.id, ability: ex.ability, score, total, accuracy, bonus,
    provisional: by === 'self', assessment: by === 'self' ? 'self' : 'teacher',
    items: rubric.map((c, i) => ({ prompt: c.name, given: `${rubricPoints[i] ?? 0}/2`, correct: (rubricPoints[i] ?? 0) === 2, expected: c.descriptors[2], explanation: c.descriptors[rubricPoints[i] ?? 0] })),
    response, skillTags: ex.skillTags, at: Date.now(), chapter,
  };
}

export function shuffleIndices(n: number, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = (seed % 2147483646) + 1;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  // never present an ordering task already solved
  if (n > 1 && a.every((v, i) => v === i)) [a[0], a[1]] = [a[1], a[0]];
  return a;
}
