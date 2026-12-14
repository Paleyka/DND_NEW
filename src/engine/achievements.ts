/**
 * Achievement engine — registry, event processing, progress, milestones, rewards.
 *
 * Events are produced in one place (engine/achievementEvents.ts: by comparing the game state
 * before and after every change, plus a few explicit actions). Every event carries a stable id;
 * every counter stores the unique keys it has counted, so replaying, reloading, switching level or
 * clicking twice can never add progress twice.
 */
import type { AbilityKey, Cefr } from '../types';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type Category = 'language' | 'puzzles' | 'exploration' | 'fortune' | 'inventory' | 'narrative' | 'lexicon';
export type Scope = 'learner' | 'adventure';

export type EventType =
  | 'LANGUAGE_QUESTION_ANSWERED' | 'LANGUAGE_CHALLENGE_COMPLETED' | 'MISTAKE_CORRECTED'
  | 'PUZZLE_COMPLETED' | 'WORD_FORMED'
  | 'LOCATION_DISCOVERED' | 'SECRET_DISCOVERED' | 'ROUTE_DISCOVERED' | 'HIDDEN_OBJECT_FOUND' | 'NPC_INTERACTED' | 'QUEST_COMPLETED' | 'CHAPTER_EXPLORED'
  | 'ABILITY_CHECK_RESOLVED' | 'REROLL_RESOLVED' | 'COMBAT_RESOLVED' | 'COMBAT_AVOIDED'
  | 'ITEM_ACQUIRED' | 'ITEM_CRAFTED' | 'EQUIPMENT_CHANGED' | 'GOLD_BALANCE_CHANGED' | 'MERCHANT_NEGOTIATION_SUCCEEDED'
  | 'NARRATIVE_FLAG_CHANGED' | 'REVELATION' | 'PROMISE_KEPT' | 'FAILURE_BRANCH' | 'DELAYED_CONSEQUENCE_TRIGGERED' | 'ENDING_DISCOVERED' | 'CAMPAIGN_COMPLETED';

export interface AchEvent {
  id: string;                    // stable: the same real occurrence always has the same id
  type: EventType;
  at: number;
  playthrough?: string;          // game.startedAt
  chapter?: number;
  level?: Cefr;
  skill?: AbilityKey;
  exerciseId?: string;
  bodyType?: string;
  correct?: boolean;
  firstAttempt?: boolean;
  accuracy?: number;
  hints?: number;
  assisted?: boolean;
  assessment?: 'auto' | 'self' | 'teacher' | 'pending';
  probability?: number;          // success chance calculated before the roll
  success?: boolean;
  natural?: number;
  checkKind?: 'ability' | 'save' | 'attack';
  key?: string;                  // the unique thing (npc id, item id, location id, word…)
  rarity?: string;
  value?: number;                // gauges: gold, slots filled, share of locations…
  outcome?: 'win' | 'parley' | 'escape' | 'lose';
  tag?: string;                  // potion / failure-only node / ending id …
}

export interface AchDef {
  id: string;
  name: string;
  desc: [string, string, string?];   // A1–A2, B1–B2, C1 (C1 falls back to B1–B2)
  category: Category;
  rarity: Rarity;
  secret?: boolean;
  target: number;
  scope: Scope;
  events: EventType[];
  /** returns the unique key this event adds to the counter, or null if it does not qualify */
  count?: (e: AchEvent) => string | null;
  /** gauge achievements: the event's measured value (progress = best value seen) */
  measure?: (e: AchEvent) => number | null;
  progressLabel?: string;            // "words formed"
  milestones?: number[];             // explicit progress-notification thresholds
  title?: string;
  reward?: { inspiration?: number };
  /** shown in the Compendium / teacher report when the game has no content that can trigger it yet */
  unavailable?: string;
}

const LISTENING_ENABLED = false;
export const MINIGAME_TYPES = ['ladder', 'cryptogram', 'crossword', 'connections', 'scramble', 'wordsearch', 'builder', 'detective', 'oddone', 'memory', 'wordbuild', 'logic', 'story', 'mystery'];
/** Language skills that can currently be practised (Listening challenges are switched off in this campaign). */
export function activeSkills(present: AbilityKey[]): AbilityKey[] {
  return [...new Set(present)].filter((s) => s !== 'LIST' || LISTENING_ENABLED);
}

const ok = (e: AchEvent) => (e.accuracy ?? 0) >= 0.5 && e.assessment !== 'pending' && e.assessment !== 'self';
const lang = (e: AchEvent) => e.type === 'LANGUAGE_CHALLENGE_COMPLETED';
const puzzle = (e: AchEvent, t?: string) => e.type === 'PUZZLE_COMPLETED' && (e.accuracy ?? 0) >= 0.5 && (!t || e.bodyType === t);

export const ACHIEVEMENTS: AchDef[] = [
  // ── LANGUAGE MASTERY ──
  { id: 'first_word', name: 'The First Word', category: 'language', rarity: 'common', target: 1, scope: 'learner', events: ['LANGUAGE_CHALLENGE_COMPLETED'],
    desc: ['Finish your first English challenge well.', 'Complete your first language challenge successfully.', 'Complete your first language challenge successfully.'], count: (e) => (lang(e) && ok(e) ? e.exerciseId! : null) },
  { id: 'quick_learner', name: 'Quick Learner', category: 'language', rarity: 'common', target: 5, scope: 'learner', events: ['LANGUAGE_QUESTION_ANSWERED'], progressLabel: 'correct answers in a row',
    desc: ['Answer 5 questions correctly, one after another.', 'Answer 5 consecutive assessed questions correctly.'], measure: (e) => e.value ?? null },
  { id: 'on_a_roll', name: 'On a Roll', category: 'language', rarity: 'uncommon', target: 10, scope: 'learner', events: ['LANGUAGE_QUESTION_ANSWERED'], progressLabel: 'correct answers in a row', milestones: [5],
    desc: ['Answer 10 questions correctly, one after another.', 'Answer 10 consecutive assessed questions correctly.'], measure: (e) => e.value ?? null, reward: { inspiration: 1 } },
  { id: 'flawless_mind', name: 'Flawless Mind', category: 'language', rarity: 'epic', target: 20, scope: 'learner', events: ['LANGUAGE_QUESTION_ANSWERED'], progressLabel: 'correct answers in a row', milestones: [10, 15],
    desc: ['Answer 20 questions correctly, one after another.', 'Answer 20 consecutive assessed questions correctly.', 'Answer twenty consecutive assessed questions without a single error.'], measure: (e) => e.value ?? null },
  { id: 'between_lines', name: 'Between the Lines', category: 'language', rarity: 'uncommon', target: 5, scope: 'learner', events: ['LANGUAGE_CHALLENGE_COMPLETED'], progressLabel: 'Inferencing challenges',
    desc: ['Finish 5 challenges where you find hidden meaning.', 'Successfully complete 5 Inferencing challenges.', 'Successfully complete five Inferencing challenges — reading what is implied, not stated.'], count: (e) => (lang(e) && ok(e) && e.skill === 'INF' ? e.exerciseId! : null), reward: { inspiration: 1 } },
  { id: 'word_collector', name: 'Word Collector', category: 'language', rarity: 'uncommon', target: 20, scope: 'learner', events: ['LANGUAGE_QUESTION_ANSWERED'], progressLabel: 'vocabulary answers', milestones: [5, 10, 15],
    desc: ['Answer 20 word questions correctly.', 'Correctly complete 20 vocabulary questions.'], count: (e) => (e.correct && e.skill === 'VOC' ? e.key! : null) },
  { id: 'walking_dictionary', name: 'Walking Dictionary', category: 'language', rarity: 'rare', target: 50, scope: 'learner', events: ['LANGUAGE_QUESTION_ANSWERED'], progressLabel: 'vocabulary answers', milestones: [25, 35, 45],
    desc: ['Answer 50 word questions correctly.', 'Correctly complete 50 vocabulary questions.'], count: (e) => (e.correct && e.skill === 'VOC' ? e.key! : null) },
  { id: 'master_syntax', name: 'Master of Syntax', category: 'language', rarity: 'rare', target: 10, scope: 'learner', events: ['LANGUAGE_CHALLENGE_COMPLETED'], progressLabel: 'perfect grammar challenges', title: 'The Master of Syntax',
    desc: ['Finish 10 grammar challenges with no mistakes.', 'Complete 10 grammar challenges without mistakes.'], count: (e) => (lang(e) && e.skill === 'GRM' && (e.accuracy ?? 0) >= 1 ? e.exerciseId! : null) },
  { id: 'polyglot_path', name: "The Polyglot's Path", category: 'language', rarity: 'rare', target: 1, scope: 'learner', events: ['LANGUAGE_CHALLENGE_COMPLETED'], progressLabel: 'skills covered',
    desc: ['Do well in every kind of English challenge in the game.', 'Successfully complete challenges covering all currently active language skills.'], measure: (e) => e.value ?? null },
  { id: 'helping_hand', name: 'Without a Helping Hand', category: 'language', rarity: 'rare', target: 10, scope: 'learner', events: ['LANGUAGE_CHALLENGE_COMPLETED'], progressLabel: 'independent challenges', milestones: [3, 6],
    desc: ['Finish 10 challenges well without hints or help.', 'Successfully complete 10 challenges without hints or assistance.'], count: (e) => (lang(e) && ok(e) && !e.assisted && !(e.hints ?? 0) ? e.exerciseId! : null) },
  { id: 'learning_mistakes', name: 'Learning from Mistakes', category: 'language', rarity: 'uncommon', target: 5, scope: 'learner', events: ['MISTAKE_CORRECTED'], progressLabel: 'mistakes corrected', milestones: [2],
    desc: ['Fix 5 answers that were wrong before.', 'Successfully correct 5 previously incorrect answers through meaningful revision.'], count: (e) => e.key ?? null, reward: { inspiration: 1 } },
  { id: 'art_precision', name: 'The Art of Precision', category: 'language', rarity: 'epic', target: 10, scope: 'learner', events: ['LANGUAGE_CHALLENGE_COMPLETED'], progressLabel: 'perfect C1 challenges', milestones: [5],
    desc: ['Finish 10 C1 challenges with every answer right.', 'Complete 10 C1 challenges with perfect accuracy.', 'Complete ten C1 challenges with flawless accuracy.'], count: (e) => (lang(e) && e.level === 'C1' && (e.accuracy ?? 0) >= 1 && e.assessment !== 'pending' && e.assessment !== 'self' ? e.exerciseId! : null) },
  // ── PUZZLE MASTERY ──
  { id: 'codebreaker', name: 'The Codebreaker', category: 'puzzles', rarity: 'common', target: 1, scope: 'learner', events: ['PUZZLE_COMPLETED'],
    desc: ['Solve your first secret-letter puzzle.', 'Solve the first cryptogram.'], count: (e) => (puzzle(e, 'cryptogram') ? e.exerciseId! : null) },
  { id: 'master_secrets', name: 'Master of Secrets', category: 'puzzles', rarity: 'rare', target: 5, scope: 'learner', events: ['PUZZLE_COMPLETED'], progressLabel: 'cryptograms', title: 'The Codebreaker',
    desc: ['Solve 5 different secret-letter puzzles.', 'Solve 5 distinct cryptograms.'], count: (e) => (puzzle(e, 'cryptogram') ? e.exerciseId! : null), unavailable: 'The current campaign contains 2 cryptograms; chapters II–V will add more.' },
  { id: 'crossword_conqueror', name: 'Crossword Conqueror', category: 'puzzles', rarity: 'rare', target: 5, scope: 'learner', events: ['PUZZLE_COMPLETED'], progressLabel: 'crosswords',
    desc: ['Finish 5 different crosswords.', 'Complete 5 distinct crosswords.'], count: (e) => (puzzle(e, 'crossword') ? e.exerciseId! : null), unavailable: 'The current campaign contains 2 crosswords; chapters II–V will add more.' },
  { id: 'everything_connected', name: 'Everything Is Connected', category: 'puzzles', rarity: 'uncommon', target: 1, scope: 'learner', events: ['PUZZLE_COMPLETED'],
    desc: ['Solve a Connections puzzle with no mistakes.', 'Solve a Connections puzzle without mistakes.'], count: (e) => (e.type === 'PUZZLE_COMPLETED' && e.bodyType === 'connections' && (e.accuracy ?? 0) >= 1 && !(e.hints ?? 0) ? e.exerciseId! : null), reward: { inspiration: 1 } },
  { id: 'steel_trap', name: 'A Mind Like a Steel Trap', category: 'puzzles', rarity: 'rare', target: 1, scope: 'learner', events: ['PUZZLE_COMPLETED'],
    desc: ['Finish a Memory game with no wrong pairs.', 'Complete a Memory Match challenge without incorrect matches.'], count: (e) => (e.type === 'PUZZLE_COMPLETED' && e.bodyType === 'memory' && (e.accuracy ?? 0) >= 1 && !(e.hints ?? 0) ? e.exerciseId! : null) },
  { id: 'elementary', name: 'Elementary, My Dear', category: 'puzzles', rarity: 'rare', target: 1, scope: 'learner', events: ['PUZZLE_COMPLETED'],
    desc: ['Solve a whole mystery with the right evidence.', 'Fully resolve a mystery investigation using valid evidence.'], count: (e) => (e.type === 'PUZZLE_COMPLETED' && (e.bodyType === 'mystery' || e.bodyType === 'detective') && (e.accuracy ?? 0) >= 1 ? e.exerciseId! : null) },
  { id: 'wordsmith', name: 'The Wordsmith', category: 'puzzles', rarity: 'rare', target: 25, scope: 'learner', events: ['WORD_FORMED'], progressLabel: 'words formed', milestones: [10, 15, 20], title: 'The Wordsmith',
    desc: ['Make 25 different correct words.', 'Correctly form 25 distinct words.'], count: (e) => (e.correct && e.key ? e.key.toLowerCase() : null) },
  { id: 'one_letter', name: 'One Letter at a Time', category: 'puzzles', rarity: 'rare', target: 5, scope: 'learner', events: ['PUZZLE_COMPLETED'], progressLabel: 'word ladders',
    desc: ['Finish 5 different word ladders.', 'Complete 5 distinct Word Ladder puzzles.'], count: (e) => (puzzle(e, 'ladder') ? e.exerciseId! : null), unavailable: 'The current campaign contains 2 word ladders; chapters II–V will add more.' },
  { id: 'puzzle_virtuoso', name: 'Puzzle Virtuoso', category: 'puzzles', rarity: 'legendary', target: MINIGAME_TYPES.length, scope: 'learner', events: ['PUZZLE_COMPLETED'], progressLabel: 'puzzle formats', milestones: [4, 7, 10],
    desc: ['Finish every kind of puzzle in the game.', `Successfully complete all ${MINIGAME_TYPES.length} currently active mini-game formats.`], count: (e) => (puzzle(e) && MINIGAME_TYPES.includes(e.bodyType!) ? e.bodyType! : null) },
  // ── EXPLORATION ──
  { id: 'beyond_familiar', name: 'Beyond the Familiar', category: 'exploration', rarity: 'common', target: 1, scope: 'adventure', events: ['LOCATION_DISCOVERED'],
    desc: ['Leave Blackhollow for the first time.', 'Leave Blackhollow for the first time.'], count: (e) => (e.type === 'LOCATION_DISCOVERED' && e.tag === 'left_home' ? 'left' : null) },
  { id: 'curiosity', name: 'Curiosity Rewarded', category: 'exploration', rarity: 'common', target: 1, scope: 'adventure', events: ['SECRET_DISCOVERED'],
    desc: ['Find your first secret place.', 'Discover the first secret location.'], count: (e) => e.key ?? null, unavailable: 'No location in the current chapters is marked as secret yet.' },
  { id: 'no_stone', name: 'Leave No Stone Unturned', category: 'exploration', rarity: 'epic', target: 1, scope: 'adventure', events: ['CHAPTER_EXPLORED'],
    desc: ['Visit every place you can reach in one chapter.', 'Explore every location accessible within the current route of one chapter.'], count: (e) => e.key ?? null },
  { id: 'road_less', name: 'The Road Less Travelled', category: 'exploration', rarity: 'uncommon', target: 1, scope: 'adventure', events: ['ROUTE_DISCOVERED'],
    desc: ['Find another road to travel.', 'Discover an alternative travel route.'], count: (e) => e.key ?? null, unavailable: 'Alternative travel routes arrive with the overland map of chapter II.' },
  { id: 'seeker_forgotten', name: 'Seeker of Forgotten Things', category: 'exploration', rarity: 'rare', target: 10, scope: 'learner', events: ['HIDDEN_OBJECT_FOUND'], progressLabel: 'hidden objects', milestones: [3, 6],
    desc: ['Find 10 different hidden things.', 'Discover 10 unique hidden objects.'], count: (e) => e.key ?? null },
  { id: 'thousand_stories', name: 'A Thousand Stories', category: 'exploration', rarity: 'rare', target: 25, scope: 'adventure', events: ['NPC_INTERACTED'], progressLabel: 'people met', milestones: [10, 15, 20],
    desc: ['Talk to 25 different people.', 'Interact with 25 unique NPCs.'], count: (e) => e.key ?? null },
  { id: 'not_my_quest', name: 'Not My Quest, But My Problem', category: 'exploration', rarity: 'uncommon', target: 5, scope: 'adventure', events: ['QUEST_COMPLETED'], progressLabel: 'optional quests', milestones: [2],
    desc: ['Finish 5 different side quests.', 'Complete 5 distinct optional quests.'], count: (e) => e.key ?? null, reward: { inspiration: 1 } },
  { id: 'cartographer', name: 'Cartographer of Ashenmoor', category: 'exploration', rarity: 'legendary', target: 80, scope: 'learner', events: ['LOCATION_DISCOVERED'], progressLabel: '% of locations', milestones: [25, 50],
    desc: ['Find most places in Ashenmoor (80 %), over all your games.', 'Discover 80% of all discoverable campaign locations across playthroughs.'], measure: (e) => e.value ?? null, title: 'The Loreseeker' },
  // ── FORTUNE & COMBAT ──
  { id: 'fortune_smiles', name: 'Fortune Smiles', category: 'fortune', rarity: 'common', target: 1, scope: 'learner', events: ['ABILITY_CHECK_RESOLVED'],
    desc: ['Roll your first natural 20.', 'Roll the first natural 20.'], count: (e) => (e.natural === 20 ? 'n20' : null) },
  { id: 'not_today', name: 'Not Today, Fate', category: 'fortune', rarity: 'common', target: 1, scope: 'learner', events: ['ABILITY_CHECK_RESOLVED'],
    desc: ['Roll your first natural 1.', 'Roll the first natural 1.'], count: (e) => (e.natural === 1 ? 'n1' : null) },
  { id: 'against_odds', name: 'Against All Odds', category: 'fortune', rarity: 'epic', target: 1, scope: 'learner', events: ['ABILITY_CHECK_RESOLVED', 'REROLL_RESOLVED'], title: 'The Fortune Weaver',
    desc: ['Win a check when your chance was 15 % or less.', 'Succeed at a check with a genuine success probability of 15% or lower.'], count: (e) => (e.success && (e.probability ?? 1) <= 0.15 ? e.id : null) },
  { id: 'humility', name: 'A Lesson in Humility', category: 'fortune', rarity: 'rare', target: 1, scope: 'learner', events: ['ABILITY_CHECK_RESOLVED'],
    desc: ['Fail a check when your chance was 90 % or more.', 'Fail a check with a genuine success probability of 90% or higher.'], count: (e) => (e.success === false && (e.probability ?? 0) >= 0.9 ? e.id : null) },
  { id: 'unbreakable', name: 'Unbreakable', category: 'fortune', rarity: 'uncommon', target: 5, scope: 'learner', events: ['ABILITY_CHECK_RESOLVED', 'REROLL_RESOLVED'], progressLabel: 'saving throws', milestones: [2],
    desc: ['Pass 5 saving throws.', 'Successfully complete 5 saving throws.'], count: (e) => (e.checkKind === 'save' && e.success ? e.key ?? e.id : null), reward: { inspiration: 1 } },
  { id: 'second_chance', name: 'Second Chance', category: 'fortune', rarity: 'uncommon', target: 1, scope: 'learner', events: ['REROLL_RESOLVED'],
    desc: ['Turn a failed check into a success with a reroll.', 'Convert a failed check into a successful one through a legitimate reroll.'], count: (e) => (e.success ? e.id : null) },
  { id: 'words_weapons', name: 'Words Are Weapons', category: 'fortune', rarity: 'common', target: 1, scope: 'learner', events: ['COMBAT_RESOLVED'],
    desc: ['Win your first fight.', 'Defeat the first opponent.'], count: (e) => (e.outcome === 'win' ? 'win' : null) },
  { id: 'pen_mightier', name: 'The Pen Is Mightier', category: 'fortune', rarity: 'epic', target: 5, scope: 'learner', events: ['COMBAT_AVOIDED'], progressLabel: 'fights avoided', milestones: [2], title: 'The Voice of Reason',
    desc: ['Stop 5 different fights by talking.', 'Prevent 5 distinct combat encounters through diplomacy.'], count: (e) => e.key ?? null },
  { id: 'brink', name: 'Back from the Brink', category: 'fortune', rarity: 'rare', target: 1, scope: 'adventure', events: ['COMBAT_RESOLVED', 'COMBAT_AVOIDED'],
    desc: ['Finish a fight after falling to 3 HP or less.', 'Survive and resolve a combat encounter after reaching 3 HP or less.'], count: (e) => (e.tag === 'brink' && e.outcome !== 'lose' ? e.key ?? 'brink' : null) },
  // ── INVENTORY & CRAFTING ──
  { id: 'shiny_things', name: 'Shiny Things', category: 'inventory', rarity: 'common', target: 1, scope: 'learner', events: ['ITEM_ACQUIRED'],
    desc: ['Get your first rare (or better) item.', 'Acquire the first Rare or higher-rarity item.'], count: (e) => (['rare', 'epic', 'legendary'].includes(e.rarity ?? '') ? 'rare+' : null) },
  { id: 'relic_hunter', name: 'Relic Hunter', category: 'inventory', rarity: 'legendary', target: 1, scope: 'learner', events: ['ITEM_ACQUIRED'],
    desc: ['Get your first legendary treasure.', 'Acquire the first Legendary artefact.'], count: (e) => (e.rarity === 'legendary' ? 'legendary' : null) },
  { id: 'prepared', name: 'Prepared for Anything', category: 'inventory', rarity: 'uncommon', target: 5, scope: 'adventure', events: ['EQUIPMENT_CHANGED'], progressLabel: 'slots filled',
    desc: ['Fill every equipment slot.', 'Fill all equipment slots available to the current character.'], measure: (e) => e.value ?? null },
  { id: 'alchemist', name: 'The Alchemist', category: 'inventory', rarity: 'uncommon', target: 5, scope: 'learner', events: ['ITEM_CRAFTED'], progressLabel: 'potions crafted', milestones: [2],
    desc: ['Make 5 potions.', 'Craft 5 potions.'], count: (e) => (e.tag === 'potion' ? e.key ?? e.id : null) },
  { id: 'master_artisan', name: 'Master Artisan', category: 'inventory', rarity: 'rare', target: 15, scope: 'learner', events: ['ITEM_CRAFTED'], progressLabel: 'items crafted', milestones: [5, 10],
    desc: ['Make 15 items.', 'Successfully craft 15 items.'], count: (e) => e.key ?? e.id },
  { id: 'silver_tongue', name: 'A Silver Tongue', category: 'inventory', rarity: 'rare', target: 5, scope: 'learner', events: ['MERCHANT_NEGOTIATION_SUCCEEDED'], progressLabel: 'discounts', title: 'The Silver Tongue',
    desc: ['Get a lower price from a trader 5 times.', 'Successfully negotiate a merchant discount on 5 distinct occasions.'], count: (e) => e.key ?? null, unavailable: 'Traders do not haggle yet: merchant negotiation is not part of the current game.' },
  { id: 'deep_pockets', name: 'Deep Pockets', category: 'inventory', rarity: 'rare', target: 250, scope: 'adventure', events: ['GOLD_BALANCE_CHANGED'], progressLabel: 'gold at once', milestones: [100, 175],
    desc: ['Have 250 gold at the same time.', 'Accumulate 250 Gold simultaneously.'], measure: (e) => e.value ?? null },
  { id: 'collector', name: "A Collector's Obsession", category: 'inventory', rarity: 'epic', target: 30, scope: 'adventure', events: ['ITEM_ACQUIRED'], progressLabel: 'item types', milestones: [10, 20],
    desc: ['Own 30 different kinds of item.', 'Acquire 30 distinct item types.'], count: (e) => e.key ?? null },
  // ── NARRATIVE & SECRET ──
  { id: 'failure_door', name: 'Failure Is Another Door', category: 'narrative', rarity: 'uncommon', secret: true, target: 1, scope: 'learner', events: ['FAILURE_BRANCH'],
    desc: ['A failed check took you somewhere new.', 'Discover a unique narrative branch as a result of a failed ability check.'], count: (e) => e.key ?? null, reward: { inspiration: 1 } },
  { id: 'world_remembers', name: 'The World Remembers', category: 'narrative', rarity: 'rare', secret: true, target: 1, scope: 'adventure', events: ['DELAYED_CONSEQUENCE_TRIGGERED'],
    desc: ['Something you did long ago came back to you.', 'Experience a significant delayed consequence originating in an earlier chapter.'], count: (e) => e.key ?? null, unavailable: 'Needs consequences that cross chapters; chapters II–V are not written yet.' },
  { id: 'promise_kept', name: 'A Promise Kept', category: 'narrative', rarity: 'rare', secret: true, target: 1, scope: 'adventure', events: ['PROMISE_KEPT'], title: 'The Oathkeeper',
    desc: ['You kept a promise, even though it cost you.', 'Honour an important promise despite a genuine personal or strategic cost.'], count: (e) => (e.tag === 'costly' ? e.key ?? null : null) },
  { id: 'inconvenient_truth', name: 'An Inconvenient Truth', category: 'narrative', rarity: 'epic', secret: true, target: 1, scope: 'adventure', events: ['NARRATIVE_FLAG_CHANGED'],
    desc: ['You found proof against people you had helped.', 'Discover credible evidence against a faction the player has previously supported.'], count: (e) => (e.key === 'ach:inconvenient_truth' ? e.key : null), unavailable: 'Faction evidence of this kind appears in chapters III–IV.' },
  { id: 'right_silence', name: 'The Right to Silence', category: 'narrative', rarity: 'rare', secret: true, target: 1, scope: 'adventure', events: ['NARRATIVE_FLAG_CHANGED'],
    desc: ['You let someone keep their secret.', "Respect an NPC's refusal to disclose sensitive personal information in a designated narrative encounter."], count: (e) => (e.key === 'r7_left' || e.key === 'ach:right_to_silence' ? 'respected' : null) },
  { id: 'watchmen', name: 'Who Watches the Watchmen?', category: 'narrative', rarity: 'epic', secret: true, target: 1, scope: 'adventure', events: ['REVELATION'],
    desc: ['You found out how the Concordance is misused.', 'Uncover systematic abuses of the Concordance.'], count: (e) => (e.key === 'altered' ? e.key : null) },
  { id: 'crown_hollow', name: 'The Crown Is Hollow', category: 'narrative', rarity: 'legendary', secret: true, target: 1, scope: 'learner', events: ['REVELATION'], title: 'The Architect of Truth',
    desc: ['You learned what the crown really is.', 'Discover the true nature of the Hollow Crown.'], count: (e) => (e.key === 'no_will' ? e.key : null) },
  { id: 'could_have_been', name: 'What Could Have Been', category: 'narrative', rarity: 'epic', secret: true, target: 2, scope: 'learner', events: ['ENDING_DISCOVERED'], progressLabel: 'endings',
    desc: ['Finish the story again with a different ending.', 'Complete the campaign and discover a different ending from a previous playthrough.'], count: (e) => (e.key && e.key !== 'preview_end' ? e.key : null), unavailable: 'The campaign currently ends after chapter I (preview ending).' },
  { id: 'story_yours', name: 'The Story Is Yours', category: 'narrative', rarity: 'legendary', secret: true, target: 1, scope: 'learner', events: ['CAMPAIGN_COMPLETED'], title: 'The Unforgotten',
    desc: ['You finished the whole story.', 'Complete the entire campaign for the first time.'], count: (e) => (e.key && e.key !== 'preview_end' ? 'done' : null), unavailable: 'The campaign currently ends after chapter I (preview ending).' },
];

export const ACH_BY_ID: Record<string, AchDef> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
export const CATEGORY_LABEL: Record<Category, string> = { language: 'Language', puzzles: 'Puzzles', exploration: 'Exploration', fortune: 'Combat & Fortune', inventory: 'Inventory & Crafting', narrative: 'Narrative', lexicon: 'Lexicon' };
export const TITLES: { title: string; achievement: string }[] = ACHIEVEMENTS.filter((a) => a.title).map((a) => ({ title: a.title!, achievement: a.id }));

export function describe(a: AchDef, level: Cefr): string {
  return level === 'A1-A2' ? a.desc[0] : level === 'C1' ? a.desc[2] ?? a.desc[1] : a.desc[1];
}

// ── student achievement record ──
export interface LevelStats { correct: number; wrong: number; independent: number; assisted: number; firstTryCorrect: number; firstTryTotal: number; challenges: number }
export interface SessionRec { start: number; last: number; counts: Record<string, number>; unlocked: string[] }

export interface AchRecord {
  unlocked: Record<string, { at: number; level?: Cefr }>;
  keys: Record<string, string[]>;            // learner-scope counters: unique keys counted
  adv: Record<string, Record<string, string[]>>;   // adventure-scope counters per playthrough
  gauge: Record<string, number>;             // best measured value (learner gauges)
  advGauge: Record<string, Record<string, number>>;
  announced: Record<string, number[]>;       // milestones already shown
  rewards: Record<string, number>;           // reward claimed (timestamp)
  seen: string[];                            // processed event ids (ring buffer)
  streak: number;
  bestStreak: number;
  wrongItems: string[];                      // items once answered wrongly (for Learning from Mistakes)
  solvedExercises: string[];                 // challenge answered well once (replays do not add question progress)
  byLevel: Partial<Record<Cefr, LevelStats>>;
  bySkill: Partial<Record<AbilityKey, { correct: number; wrong: number }>>;
  rpg: { checksOk: number; checksFail: number; nat20: number; nat1: number; saves: number; wins: number; avoided: number };
  sessions: SessionRec[];
  title?: string;
  notifications: boolean;
  sounds: boolean;
}

export function emptyRecord(): AchRecord {
  return { unlocked: {}, keys: {}, adv: {}, gauge: {}, advGauge: {}, announced: {}, rewards: {}, seen: [], streak: 0, bestStreak: 0, wrongItems: [], solvedExercises: [], byLevel: {}, bySkill: {}, rpg: { checksOk: 0, checksFail: 0, nat20: 0, nat1: 0, saves: 0, wins: 0, avoided: 0 }, sessions: [], notifications: true, sounds: true };
}

export function progressOf(r: AchRecord, a: AchDef, playthrough?: string): number {
  if (a.measure) return a.scope === 'adventure' ? (playthrough ? r.advGauge[playthrough]?.[a.id] ?? 0 : Math.max(0, ...Object.values(r.advGauge).map((g) => g[a.id] ?? 0))) : r.gauge[a.id] ?? 0;
  if (a.scope === 'adventure') return playthrough ? r.adv[playthrough]?.[a.id]?.length ?? 0 : Math.max(0, ...Object.values(r.adv).map((m) => m[a.id]?.length ?? 0));
  return r.keys[a.id]?.length ?? 0;
}

export function milestonesFor(a: AchDef): number[] {
  if (a.secret || a.target < 5) return [];
  if (a.milestones) return a.milestones.filter((m) => m > 0 && m < a.target);
  return [...new Set([0.25, 0.5, 0.75].map((f) => Math.round(a.target * f)))].filter((m) => m > 0 && m < a.target);
}

export interface Notice { kind: 'unlock' | 'progress'; achievement: AchDef; value?: number; at: number }
export interface ProcessOut { record: AchRecord; notices: Notice[]; rewards: AchDef[] }

const SEEN_MAX = 6000;
const SESSION_GAP = 30 * 60000;

/** Applies one event. Pure: returns the new record, notices to show and rewards to grant. */
export interface AchEnv { skills: AbilityKey[]; totalLocations: number }
const NO_ENV: AchEnv = { skills: [], totalLocations: 0 };

export function processEvent(rec: AchRecord, e: AchEvent, env: AchEnv = NO_ENV, now = e.at): ProcessOut {
  if (rec.seen.includes(e.id)) return { record: rec, notices: [], rewards: [] };
  const r: AchRecord = JSON.parse(JSON.stringify(rec));
  r.seen.push(e.id);
  if (r.seen.length > SEEN_MAX) r.seen = r.seen.slice(-SEEN_MAX);

  // ── session bookkeeping ──
  let s = r.sessions[r.sessions.length - 1];
  if (!s || now - s.last > SESSION_GAP) { s = { start: now, last: now, counts: {}, unlocked: [] }; r.sessions.push(s); if (r.sessions.length > 60) r.sessions.shift(); }
  s.last = now;
  const bump = (k: string, n = 1) => { s.counts[k] = (s.counts[k] ?? 0) + n; };

  // ── statistics (education and RPG kept apart) ──
  const ev: AchEvent = { ...e };
  // a question answered again on a later attempt that was wrong before = a corrected mistake
  const correction = e.type === 'LANGUAGE_QUESTION_ANSWERED' && e.correct && !!e.key && !e.firstAttempt && rec.wrongItems.includes(e.key);
  // replaying a challenge already solved well adds no question progress (streaks, vocabulary counts)
  const replay = e.type === 'LANGUAGE_QUESTION_ANSWERED' && !!e.exerciseId && rec.solvedExercises.includes(e.exerciseId);
  if (replay) {
    if (!correction) return { record: r, notices: [], rewards: [] };
    return processEvent(r, { id: `${e.id}:fix`, type: 'MISTAKE_CORRECTED', at: e.at, key: e.key, level: e.level, skill: e.skill, playthrough: e.playthrough }, env, now);
  }
  if (e.type === 'LANGUAGE_QUESTION_ANSWERED') {
    const lv = e.level ?? 'B1-B2';
    const L = (r.byLevel[lv] ??= { correct: 0, wrong: 0, independent: 0, assisted: 0, firstTryCorrect: 0, firstTryTotal: 0, challenges: 0 });
    const S = (r.bySkill[e.skill!] ??= { correct: 0, wrong: 0 });
    if (e.correct) { L.correct++; S.correct++; r.streak++; bump('correct'); if (e.skill === 'VOC') bump('vocab'); } else { L.wrong++; S.wrong++; r.streak = 0; }
    if (e.firstAttempt) { L.firstTryTotal++; if (e.correct) L.firstTryCorrect++; }
    if (e.assisted) L.assisted++; else L.independent++;
    r.bestStreak = Math.max(r.bestStreak, r.streak);
    ev.value = r.streak;
    if (!e.correct && e.key && !r.wrongItems.includes(e.key)) r.wrongItems.push(e.key);
  }
  if (e.type === 'LANGUAGE_CHALLENGE_COMPLETED') {
    const L = (r.byLevel[e.level ?? 'B1-B2'] ??= { correct: 0, wrong: 0, independent: 0, assisted: 0, firstTryCorrect: 0, firstTryTotal: 0, challenges: 0 });
    L.challenges++; bump('challenges');
    if (ok(e) && e.exerciseId && !r.solvedExercises.includes(e.exerciseId)) r.solvedExercises.push(e.exerciseId);
    // polyglot: distinct active skills completed successfully (open tasks only once a teacher has assessed them)
    const okSkill = ok(e) && ((e.skill !== 'WRT' && e.skill !== 'SPK') || e.assessment === 'teacher');
    if (okSkill && e.skill) { const k = r.keys.__skills ?? []; if (!k.includes(e.skill)) r.keys.__skills = [...k, e.skill]; }
    const active = activeSkills(env.skills);
    const have = (r.keys.__skills ?? []).filter((x) => active.includes(x as AbilityKey)).length;
    ev.value = active.length && have >= active.length ? 1 : 0;
  }
  if (e.type === 'MISTAKE_CORRECTED') bump('corrected');
  if (e.type === 'PUZZLE_COMPLETED' && (e.accuracy ?? 0) >= 0.5) bump('puzzles');
  if (e.type === 'LOCATION_DISCOVERED' && e.tag !== 'left_home') {
    bump('locations');
    // Cartographer: share of all locations ever discovered by this student, across playthroughs
    if (e.key) { const k = r.keys.__locs ?? []; if (!k.includes(e.key)) r.keys.__locs = [...k, e.key]; }
    ev.value = env.totalLocations ? Math.floor((100 * (r.keys.__locs ?? []).length) / env.totalLocations) : 0;
  }
  if (e.type === 'NPC_INTERACTED') bump('npcs');
  if (e.type === 'ABILITY_CHECK_RESOLVED' || e.type === 'REROLL_RESOLVED') {
    if (e.type === 'ABILITY_CHECK_RESOLVED') { if (e.success) r.rpg.checksOk++; else r.rpg.checksFail++; if (e.natural === 20) r.rpg.nat20++; if (e.natural === 1) r.rpg.nat1++; }
    if (e.checkKind === 'save' && e.success) r.rpg.saves++;
  }
  if (e.type === 'COMBAT_RESOLVED' && e.outcome === 'win') r.rpg.wins++;
  if (e.type === 'COMBAT_AVOIDED') r.rpg.avoided++;

  // ── achievements ──
  const notices: Notice[] = [];
  const rewards: AchDef[] = [];
  for (const a of ACHIEVEMENTS) {
    if (!a.events.includes(e.type)) continue;
    const pt = e.playthrough ?? 'none';
    const before = progressOf(r, a, a.scope === 'adventure' ? pt : undefined);
    if (a.measure) {
      const v = a.measure(ev);
      if (v === null || v === undefined) continue;
      if (a.scope === 'adventure') { const g = (r.advGauge[pt] ??= {}); g[a.id] = Math.max(g[a.id] ?? 0, v); }
      else r.gauge[a.id] = Math.max(r.gauge[a.id] ?? 0, v);
    } else if (a.count) {
      const k = a.count(ev);
      if (!k) continue;
      if (a.scope === 'adventure') { const m = (r.adv[pt] ??= {}); const list = (m[a.id] ??= []); if (list.includes(k)) continue; list.push(k); }
      else { const list = (r.keys[a.id] ??= []); if (list.includes(k)) continue; list.push(k); }
    }
    const after = progressOf(r, a, a.scope === 'adventure' ? pt : undefined);
    if (r.unlocked[a.id]) continue;
    if (after >= a.target) {
      r.unlocked[a.id] = { at: now, level: e.level };
      s.unlocked.push(a.id);
      notices.push({ kind: 'unlock', achievement: a, at: now });
      if (a.reward && !r.rewards[a.id]) { r.rewards[a.id] = now; rewards.push(a); }
      continue;
    }
    // milestone notices: only the highest newly crossed one, never repeated
    const crossed = milestonesFor(a).filter((m) => before < m && after >= m && !(r.announced[a.id] ?? []).includes(m));
    if (crossed.length) {
      r.announced[a.id] = [...(r.announced[a.id] ?? []), ...crossed];
      notices.push({ kind: 'progress', achievement: a, value: after, at: now });
    }
  }
  if (correction) {
    const o2 = processEvent(r, { id: `${e.id}:fix`, type: 'MISTAKE_CORRECTED', at: e.at, key: e.key, level: e.level, skill: e.skill, playthrough: e.playthrough }, env, now);
    return { record: o2.record, notices: [...notices, ...o2.notices], rewards: [...rewards, ...o2.rewards] };
  }
  return { record: r, notices, rewards };
}

export function processAll(rec: AchRecord, events: AchEvent[], env: AchEnv = NO_ENV): ProcessOut {
  let record = rec; const notices: Notice[] = []; const rewards: AchDef[] = [];
  for (const e of events) { const o = processEvent(record, e, env); record = o.record; notices.push(...o.notices); rewards.push(...o.rewards); }
  return { record, notices, rewards };
}

export function equipTitle(r: AchRecord, title: string | undefined): AchRecord {
  if (title === undefined) return { ...r, title: undefined };
  const t = TITLES.find((x) => x.title === title);
  if (!t || !r.unlocked[t.achievement]) return r;
  return { ...r, title };
}

export function availableTitles(r: AchRecord): string[] { return TITLES.filter((t) => r.unlocked[t.achievement]).map((t) => t.title); }

/** Closest public achievements to unlocking (for summaries and the Compendium). */
export function closest(r: AchRecord, n = 3, playthrough?: string): { a: AchDef; value: number }[] {
  return ACHIEVEMENTS.filter((a) => !a.secret && !r.unlocked[a.id] && !a.unavailable && a.target > 1)
    .map((a) => ({ a, value: progressOf(r, a, a.scope === 'adventure' ? playthrough : undefined) }))
    .filter((x) => x.value > 0)
    .sort((x, y) => y.value / y.a.target - x.value / x.a.target)
    .slice(0, n);
}

/** Repairs a stored record (older versions, hand-edited files). */
export function normalizeRecord(raw: unknown): AchRecord {
  const base = emptyRecord();
  if (!raw || typeof raw !== 'object') return base;
  const o = raw as Partial<AchRecord>;
  return {
    ...base, ...o,
    unlocked: { ...(o.unlocked ?? {}) }, keys: { ...(o.keys ?? {}) }, adv: { ...(o.adv ?? {}) }, gauge: { ...(o.gauge ?? {}) }, advGauge: { ...(o.advGauge ?? {}) },
    announced: { ...(o.announced ?? {}) }, rewards: { ...(o.rewards ?? {}) }, seen: Array.isArray(o.seen) ? o.seen.slice(-SEEN_MAX) : [],
    wrongItems: Array.isArray(o.wrongItems) ? o.wrongItems : [], solvedExercises: Array.isArray(o.solvedExercises) ? o.solvedExercises : [],
    byLevel: { ...(o.byLevel ?? {}) }, bySkill: { ...(o.bySkill ?? {}) }, rpg: { ...base.rpg, ...(o.rpg ?? {}) }, sessions: Array.isArray(o.sessions) ? o.sessions : [],
    streak: num(o.streak), bestStreak: num(o.bestStreak), title: typeof o.title === 'string' ? o.title : undefined,
    notifications: o.notifications !== false, sounds: o.sounds !== false,
  };
}
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
