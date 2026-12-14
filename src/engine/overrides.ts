import type { ExerciseDef, TeacherConfig } from '../types';
import { isMinigame, validateMinigame } from './minigames';

const BODY_TYPES = ['mcq', 'gapfill', 'ordering', 'matching', 'error', 'open', 'crossword', 'wordsearch', 'scramble', 'connections', 'ladder', 'cryptogram', 'builder', 'detective', 'oddone', 'memory', 'wordbuild', 'logic', 'story', 'mystery', 'listening'];

/**
 * Validates a teacher-supplied replacement for an exercise (no code needed: JSON in the Teacher panel).
 * The replacement keeps the original id, ability and place in the story; only its content changes.
 */
export function validateOverride(base: ExerciseDef, raw: unknown): { ex?: ExerciseDef; errors: string[] } {
  const e: string[] = [];
  if (!raw || typeof raw !== 'object') return { errors: ['The override must be a JSON object.'] };
  const o = raw as Partial<ExerciseDef>;
  const body = o.body as ExerciseDef['body'] | undefined;
  if (!body || typeof body !== 'object') e.push('Missing "body".');
  else if (!BODY_TYPES.includes((body as { type: string }).type)) e.push(`Unknown body type "${(body as { type: string }).type}".`);
  else {
    const t = body.type;
    if (t === 'mcq') {
      if (!Array.isArray(body.questions) || !body.questions.length) e.push('mcq needs a non-empty "questions" list.');
      else body.questions.forEach((q, i) => {
        if (!q.prompt || !Array.isArray(q.options) || q.options.length < 2) e.push(`Question ${i + 1}: needs a prompt and at least two options.`);
        const ans = Array.isArray(q.answer) ? q.answer : [q.answer];
        if (ans.some((a) => typeof a !== 'number' || a < 0 || a >= (q.options?.length ?? 0))) e.push(`Question ${i + 1}: the answer index is out of range.`);
      });
    } else if (t === 'gapfill') {
      if (!Array.isArray(body.items) || !body.items.length) e.push('gapfill needs a non-empty "items" list.');
    } else if (t === 'ordering') {
      if (!Array.isArray(body.items) || body.items.length < 2) e.push('ordering needs at least two items.');
    } else if (t === 'matching') {
      if (!Array.isArray(body.pairs) || body.pairs.length < 2) e.push('matching needs at least two pairs.');
    } else if (isMinigame(t)) e.push(...validateMinigame(body));
    if (t !== base.body.type && (t === 'open' || base.body.type === 'open')) e.push('Open writing/speaking tasks can only be replaced by another open task.');
  }
  if (o.instructions !== undefined && typeof o.instructions !== 'string') e.push('"instructions" must be text.');
  if (e.length) return { errors: e };
  const ex: ExerciseDef = { ...base, ...o, id: base.id, ability: base.ability, body: body!, variants: undefined };
  return { ex, errors: [] };
}

export function exerciseWithOverride(base: ExerciseDef | undefined, teacher: Pick<TeacherConfig, 'exerciseOverrides'>): ExerciseDef | undefined {
  if (!base) return base;
  const raw = teacher.exerciseOverrides?.[base.id];
  if (!raw) return base;
  const v = validateOverride(base, raw);
  return v.ex ?? base;
}
