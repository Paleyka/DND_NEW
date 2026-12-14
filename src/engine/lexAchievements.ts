import type { AchDef, Rarity } from './achievements';
import { LEX_ACHIEVEMENTS, type LexProfile } from './lexicon';

/**
 * The nine Lexicon achievements, in the same shape as the core registry so that the Compendium and
 * the notification queue treat them alike. They unlock inside the Lexicon profile (engine/lexicon.ts),
 * where collecting and learning are counted separately and cannot be farmed.
 */
const RARITY: Record<string, Rarity> = {
  lex_first_ink: 'common', lex_apprentice: 'common', lex_keeper: 'uncommon', lex_hundred: 'rare', lex_living: 'epic',
  lex_remembered: 'rare', lex_never_fades: 'epic', lex_beyond: 'uncommon', lex_habit: 'uncommon',
};
const TARGET: Record<string, number> = { lex_first_ink: 1, lex_apprentice: 10, lex_keeper: 50, lex_hundred: 100, lex_living: 250, lex_remembered: 25, lex_never_fades: 100, lex_beyond: 10, lex_habit: 5 };
const A1: Record<string, string> = {
  lex_first_ink: 'Put your first word in the Lexicon.', lex_apprentice: 'Collect 10 different words.', lex_keeper: 'Collect 50 different words.', lex_hundred: 'Collect 100 different words.',
  lex_living: 'Collect 250 different words.', lex_remembered: 'Learn 25 words by practising them.', lex_never_fades: 'Learn 100 words by practising them.', lex_beyond: 'Finish 10 practice sessions with your own words.', lex_habit: 'Use the Lexicon on 5 different occasions.',
};

export const LEX_DEFS: AchDef[] = LEX_ACHIEVEMENTS.map((a) => ({
  id: a.id, name: a.title, desc: [A1[a.id], a.condition], category: 'lexicon', rarity: RARITY[a.id], target: TARGET[a.id], scope: 'learner', events: [],
}));

export function lexProgress(p: LexProfile, id: string): number {
  switch (id) {
    case 'lex_first_ink': case 'lex_apprentice': case 'lex_keeper': case 'lex_hundred': case 'lex_living': return p.stats.collectedKeys.length;
    case 'lex_remembered': case 'lex_never_fades': return p.stats.learnedByRevision.length;
    case 'lex_beyond': return p.stats.revisionSessions;
    case 'lex_habit': return p.stats.sessions;
    default: return 0;
  }
}
