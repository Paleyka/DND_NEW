// ───────────────────────────────────────────────────────────────
// Core data model for the Hollow Crown engine.
// Content (adventures, characters, items…) is plain data typed by
// these interfaces; the engine in src/engine never imports content.
// ───────────────────────────────────────────────────────────────

export type AbilityKey = 'READ' | 'LIST' | 'INF' | 'VOC' | 'GRM' | 'UND' | 'WRT' | 'SPK';
export const ABILITY_KEYS: AbilityKey[] = ['READ', 'LIST', 'INF', 'VOC', 'GRM', 'UND', 'WRT', 'SPK'];

export type Cefr = 'A1-A2' | 'B1-B2' | 'C1';
export type RollMode = 'normal' | 'advantage' | 'disadvantage';
export type DieType = 4 | 6 | 8 | 10 | 12 | 20 | 100;
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type AbilityScores = Record<AbilityKey, number>;

// ── Characters ────────────────────────────────────────────────
export interface CharacterDef {
  id: string;
  name: string;
  placeholder?: boolean;          // true until the real roster is supplied
  portrait?: string;              // path or data URI; falls back to painted silhouette
  portraitTint?: string;          // colour used by the placeholder silhouette
  characterClass: string;
  biography: string;
  level?: number;
  hp: number;
  mp: number;
  ac: number;                     // armour class used in combat
  proficiencyBonus?: number;      // derived from level when omitted
  abilities: AbilityScores;
  proficiencies: AbilityKey[];    // skill proficiencies (proficiency bonus applies)
  specialAbilities: { name: string; description: string }[];
  startingItems: { id: string; qty: number }[];
  spells: string[];
  startingGold?: number;
  startingInspiration?: number;
  dialogueTags?: string[];        // unlocks character-specific dialogue options
  weaponDie?: DieType;
  portraitFocus?: string;         // CSS object-position for round crops, e.g. '50% 22%'
  race?: string;
  playstyle?: string;             // one line shown on character select
}

// ── Conditions / effects for branching ─────────────────────────
export interface Cond {
  flag?: string;
  notFlag?: string;
  item?: string;
  notItem?: string;
  condition?: string;
  trustAtLeast?: { npc: string; value: number };
  abilityAtLeast?: { key: AbilityKey; value: number };
  proficient?: AbilityKey;
  tag?: string;                   // character dialogue tag
  spell?: string;                 // character knows this spell
  mpAtLeast?: number;
  remembers?: string;             // npc memory key, e.g. 'caddoc:deceived'
  notRemembers?: string;
  reputationAtLeast?: { faction: string; value: number };
  reputationBelow?: { faction: string; value: number };
  timeBefore?: number;            // absolute world hour (see engine/time)
  timeAtLeast?: number;
  phase?: ('dawn' | 'day' | 'dusk' | 'night')[];
  goldAtLeast?: number;
  clue?: string;
  notClue?: string;
  varAtLeast?: { id: string; value: number };   // world variables (unrest, technical knowledge …)
  varBelow?: { id: string; value: number };
  promise?: string;               // a promise the player made and has not broken
  promiseBroken?: string;
  visited?: string;               // node id
  notVisited?: string;
  atLeast?: { n: number; of: Cond[] };            // e.g. three of five ending components
  allOf?: Cond[];
  anyOf?: Cond[];
}

export interface Effects {
  setFlags?: string[];
  clearFlags?: string[];
  addItems?: { id: string; qty?: number }[];
  removeItems?: { id: string; qty?: number }[];
  xp?: number;
  gold?: number;
  hp?: number | string;           // number or dice expression like "1d8" ("-1d4" damage)
  mp?: number;
  inspiration?: number;
  addConditions?: string[];
  removeConditions?: string[];
  trust?: { npc: string; delta: number }[];
  clues?: string[];
  documents?: string[];
  unlockLocations?: string[];
  discoverLocations?: string[];
  location?: string;
  meet?: string[];
  objectives?: { add?: string[]; complete?: string[] };
  journal?: string;
  remember?: string[];            // npc memory keys ('npc:fact')
  forget?: string[];
  reputation?: { faction: string; delta: number }[];
  hours?: number;                 // world time passes
  advanceTo?: number;             // world time jumps forward to this absolute hour (never backwards)
  loot?: { source: LootSource; tags?: string[]; count?: number };
  revelation?: string;            // marks a revelation as uncovered
  rumours?: string[];
  vars?: { id: string; delta: number }[];       // world variables, clamped to −10…10
  setVars?: { id: string; value: number }[];
  promise?: { id: string; text: string; to?: string };   // a promise / obligation, shown in the journal
  keepPromise?: string;
  breakPromise?: string;
}

export type LootSource = 'ordinary' | 'hidden' | 'elite' | 'perfect' | 'secret' | 'boss' | 'final';

// ── Checks ──────────────────────────────────────────────────────
export interface Modifier { label: string; value: number; when?: Cond }
export interface RollSource { label: string; when?: Cond }

export interface CheckSpec {
  ability: AbilityKey;
  dc: number;
  kind?: 'ability' | 'save';
  label?: string;                 // e.g. "Reading check — decipher the seal"
  hidden?: boolean;               // narrative-justified hidden check
  hiddenReason?: string;
  situational?: Modifier[];
  advantage?: RollSource[];
  disadvantage?: RollSource[];
  nat20?: Outcome;                // optional special narrative effect
  nat1?: Outcome;
}

/** Optional graded outcomes. Success is still decided only by total >= DC. */
export interface OutcomeTiers {
  critical?: Outcome;             // success AND (natural 20 OR total >= DC + 5)
  partial?: Outcome;              // failure by 1–3 (total >= DC − 3)
  complication?: Outcome;         // failure AND (natural 1 OR total <= DC − 8)
}

export interface Outcome {
  text: string[];
  effects?: Effects;
  next?: string;                  // node id; '$return' returns from a side trip
}

// ── Exercises ───────────────────────────────────────────────────
export interface McqQuestion {
  prompt: string;
  options: string[];
  answer: number | number[];      // number[] → multi-select (all must match); the AUTHORED index of the key
  explanation: string;
  fixedOrder?: boolean;           // options are never shuffled (e.g. a scale, True/False/Not given)
}
export interface GapItem {
  before: string;
  after: string;
  answers: string[];              // accepted answers (case-insensitive)
  options?: string[];             // optional dropdown
  hint?: string;
  explanation: string;
}
export interface ErrorItem {
  sentence: string;               // tokens separated by spaces
  errorIndex: number;             // index of the wrong token
  corrections: string[];          // accepted replacements
  explanation: string;
}
export interface MatchPair { left: string; right: string }
export interface AudioLine { speaker: string; text: string; pitch?: number; rate?: number; voiceHint?: 'low' | 'high' | 'old' | 'young' }
export interface RubricCriterion { name: string; descriptors: [string, string, string] } // 0,1,2 points

export interface DocumentDef {
  id: string;
  title: string;
  kind: 'letter' | 'scroll' | 'book' | 'diary' | 'notice' | 'inscription';
  from?: string;
  body: string[];                 // paragraphs; [[word]] marks a glossary term (the B1–B2 text)
  /** Level versions of the same document. Each level reveals the same facts. */
  levels?: Partial<Record<Cefr, { title?: string; body: string[] }>>;
}

export type ExerciseBody =
  | { type: 'mcq'; questions: McqQuestion[] }
  | { type: 'gapfill'; items: GapItem[] }
  | { type: 'ordering'; items: string[] }            // correct order
  | { type: 'matching'; pairs: MatchPair[]; distractors?: string[] }   // distractors: extra right-hand options that match nothing
  | { type: 'error'; items: ErrorItem[] }
  | { type: 'open'; mode: 'writing' | 'speaking'; minWords: number; requirements: string[]; rubric: RubricCriterion[]; outline?: string[]; model?: string }
  // ── the fifteen mini-game formats ──
  | { type: 'crossword'; entries: { answer: string; clue: string }[]; seed?: number; secret?: { word: string; clue: string; flag: string } }
  | { type: 'wordsearch'; size: number; seed: number; targets: { word: string; clue: string }[]; bonus?: { word: string; clue: string; flag: string }; diagonal?: boolean; reversed?: boolean }
  | { type: 'scramble'; items: { context: string; answers: string[]; explanation: string }[] }
  | { type: 'connections'; groups: { name: string; words: string[]; explanation: string }[]; mistakes?: number }
  | { type: 'ladder'; start: string; end: string; maxSteps: number; clues?: string[] }
  | { type: 'cryptogram'; cipher: 'caesar' | 'substitution' | 'symbol'; plaintext: string; shift?: number; key?: string; given?: string[]; followUp?: McqQuestion[]; signature?: { text: string; flag: string } }
  | { type: 'builder'; items: { context: string; tokens: string[]; accepted: string[]; explanation: string }[] }
  | { type: 'detective'; sentences: { text: string; error?: { wrong: string; corrections: string[] }; explanation: string }[] }
  | { type: 'oddone'; sets: { options: string[]; reasons: string[]; accepted: { odd: number; reason: number }[]; explanation: string }[] }
  | { type: 'memory'; pairs: { a: string; b: string }[]; relation: string }
  | { type: 'wordbuild'; items: { sentence: string; root: string; prefixes: string[]; suffixes: string[]; answers: string[]; explanation: string }[] }
  | { type: 'logic'; rowCategory: { name: string; items: string[] }; columns: { name: string; items: string[] }[]; clues: string[]; constraints: LogicConstraint[]; solution: Record<string, string[]>; question?: McqQuestion }
  | { type: 'story'; fragments: string[]; alsoAccept?: number[][]; cues: string[] }
  | { type: 'mystery'; statements: { id: string; who: string; text: string; kind: 'fact' | 'claim' | 'assumption' }[]; contradictions: [string, string][]; questions: McqQuestion[] }
  | { type: 'listening'; questions: (McqQuestion & { skill: string })[]; sequence?: { prompt: string; events: string[] } };

/** Machine-checkable version of a logic-grid clue (used to prove the puzzle has exactly one solution). */
export type LogicConstraint =
  | { is: [string, string] }                 // the two items belong to the same row
  | { not: [string, string] }
  | { oneOf: [string, string[]] }            // the first item shares a row with exactly one of these
  | { ifThen: [[string, string], [string, string]] };

export interface ExerciseDef {
  id: string;
  ability: AbilityKey;
  skillTags: string[];            // e.g. ['present perfect', 'conditionals']
  narrativeFrame: string;         // in-world reason for the task
  instructions: string;           // plain, conventional instructions (revealable)
  documents?: string[];           // documents shown alongside
  audio?: { src?: string; lines: AudioLine[]; title: string };
  body: ExerciseBody;
  /** Level versions. The base fields are the B1–B2 version; A1–A2 and C1 must each supply their own
   *  narrativeFrame, instructions and body (and documents/vocabulary where used). Rewards, ability,
   *  timers, flags and quest links stay shared, so changing level never changes what can be earned. */
  variants?: Partial<Record<Cefr, Partial<Omit<ExerciseDef, 'id' | 'variants' | 'ability' | 'timed' | 'timedReward'>>>>;
  vocabulary?: string[];          // glossary keys encountered
  title?: string;                 // short in-world title shown in the teacher gallery
  setting?: 'parchment' | 'stone' | 'mechanism' | 'workbench' | 'board' | 'book';
  timed?: number;                 // optional time limit (seconds) for a bonus reward
  timedReward?: Effects;
}

export interface ItemResult {
  prompt: string;
  given: string;
  correct: boolean;
  expected: string;
  explanation: string;
}
export interface ChallengeResult {
  exerciseId: string;
  level?: Cefr;                   // English level the challenge was answered at
  ability: AbilityKey;
  score: number;                  // points earned
  total: number;
  accuracy: number;               // 0..1
  bonus: number;                  // language performance bonus
  provisional?: boolean;          // open task, self-assessed
  assessment?: 'auto' | 'self' | 'teacher' | 'pending';
  items: ItemResult[];
  response?: string;              // open responses
  skillTags: string[];
  at: number;
  chapter: number;
  hintsUsed?: number;             // hints / aids used — assisted results are reported separately
  assisted?: boolean;
  secondsTaken?: number;
  beatTimer?: boolean;
  hiddenFound?: boolean;
  attempt?: number;               // 1 = first attempt; retries keep the original record
}

// ── Narrative graph ─────────────────────────────────────────────
export interface Choice {
  id: string;
  label: string;
  intent?: string;                // what this choice communicates
  when?: Cond;
  showLocked?: boolean;           // show greyed out when unavailable
  lockedHint?: string;
  effects?: Effects;
  next: string;
  ability?: AbilityKey;           // hint shown on the choice chip
  route?: RouteInfo;              // travel: time, risk and what the player knows
  cost?: { gold?: number; mp?: number; items?: { id: string; qty?: number }[] };
}

export interface RouteInfo {
  hours: number;
  risk: 'low' | 'moderate' | 'high';
  notes: string[];                // what the player has heard or seen about this way
  hiddenNotes?: { when: Cond; text: string }[];   // extra notes revealed by knowledge, maps or companions
  encounters?: string;            // encounter table id
}

export interface SaveSpec extends CheckSpec {
  recovery?: string;              // exercise id for the recovery challenge
  failCondition?: string;         // condition accepted instead of recovery
  success: Outcome;
  failure: Outcome;
}

export interface CombatSpec {
  enemy: string;
  win: Outcome;
  lose?: Outcome;
  escape?: Outcome;
  parley?: Outcome;               // persuaded the foe to stop
  // when the teacher disables combat, a narrative check replaces it
  alternative: { exercise?: string; check: CheckSpec; success: Outcome; failure: Outcome };
}

export interface SceneNode {
  id: string;
  chapter: number;
  location: string;
  scene: string;                  // painted scene key
  title: string;
  speaker?: string;               // npc id → dialogue presentation
  text: string[];
  onEnter?: Effects;
  exercise?: string;
  check?: CheckSpec;
  success?: Outcome;
  failure?: Outcome;
  save?: SaveSpec;
  combat?: CombatSpec;
  choices?: Choice[];
  next?: string;
  ending?: string;
  checkpoint?: boolean;
  rest?: 'short' | 'long';
  chapterEnd?: boolean;
  side?: boolean;                 // optional exploration node
  tiers?: OutcomeTiers;           // graded results for the node's check
  present?: string[];             // npc ids present (portraits shown)
  shop?: string;                  // merchant id available here
  craft?: boolean;                // a workbench: crafting is possible here
  when?: Cond;                    // entry condition (validated by content tests)
  spellOptions?: { spell: string; outcome: Outcome; exercise: string; check: CheckSpec; failure: Outcome }[];
  passMark?: number;              // exercise-only node: accuracy below this → `failure` outcome
  activity?: { kind: 'diceDuel'; opponent: string; rounds?: number };   // non-language mini activity; win → success, loss → failure
  hub?: { title: string; spots: { choice: string; x: number; y: number; icon?: string; image?: string }[] };   // village map for hub choices; `image` puts a picture in the spot's medallion
}

export interface NpcDef {
  id: string; name: string; title: string; tint: string; description: string; voice?: AudioLine['voiceHint'];
  portrait?: string;              // asset path
  portraitFocus?: string;
  role?: string; race?: string; faction?: string;
  personality?: string; goals?: string; fears?: string; secret?: string;
  relationships?: { npc: string; text: string }[];
  homeLocation?: string;
  revealWhen?: Cond;              // until true, the journal shows only `alias`
  alias?: string;
}

export interface FactionDef { id: string; name: string; description: string; goals: string; emblem?: string }
export interface RevelationDef { id: string; title: string; text: string; foreshadowing: string[] }
export interface EncounterTable { id: string; chance: number; entries: { id: string; node: string; weight: number; when?: Cond; cooldownHours?: number; once?: boolean }[] }
export interface ShopDef { id: string; npc: string; name: string; open?: Cond; stock: { item: string; price?: number; qty?: number; when?: Cond }[]; buysTags?: ('all' | 'consumable' | 'material' | 'equipment')[]; haggleExercise?: string; discounts?: { when: Cond; pct: number; label: string }[] }
export interface RecipeDef { id: string; output: { id: string; qty?: number }; inputs: { id: string; qty: number }[]; challenge: number; hint: string }

export interface LocationDef {
  id: string;
  name: string;
  x: number; y: number;           // map coordinates (0..1000, 0..700)
  description: string;
  sideNode?: string;              // optional exploration node
  sideWhen?: Cond;
  sideDone?: string;              // flag that marks the side trip complete
  sideChapter?: number;           // side trip only available in this chapter
  sideLabel?: string;
}

export interface QuestDef { id: string; title: string; text: string; main?: boolean }
export interface ClueDef { id: string; text: string; kind?: 'clue' | 'contradiction' | 'quote' | 'fact' | 'claim' | 'rumour'; source?: string }

export interface EndingDef {
  id: string;
  title: string;
  scene: string;
  text: string[];
  tone: 'hopeful' | 'bittersweet' | 'dark' | 'ambiguous' | 'tragic' | 'unexpected';
  variants?: { when: Cond; text: string[] }[];   // extra paragraphs when conditions hold
  secret?: boolean;
}

export interface EpilogueDef { id: string; subject: string; portrait?: string; entries: { when?: Cond; text: string }[] }

export interface ChapterDef { number: number; title: string; location: string; focus: AbilityKey[]; start: string; summary: string }

export interface Adventure {
  id: string;
  title: string;
  subtitle: string;
  defaultLevel: Cefr;
  start: string;
  chapters: ChapterDef[];
  nodes: Record<string, SceneNode>;
  exercises: Record<string, ExerciseDef>;
  documents: Record<string, DocumentDef>;
  npcs: Record<string, NpcDef>;
  locations: LocationDef[];
  quests: Record<string, QuestDef>;
  items?: Record<string, ItemDef>;   // item registry used to auto-equip starting gear
  clues: Record<string, ClueDef>;
  endings: Record<string, EndingDef>;
  glossary: Record<string, string>;
  glossaryExamples?: Record<string, string>;   // one example sentence per term (level-adapted)
  factions?: Record<string, FactionDef>;
  revelations?: Record<string, RevelationDef>;
  encounters?: Record<string, EncounterTable>;
  shops?: Record<string, ShopDef>;
  epilogues?: EpilogueDef[];
  rumours?: Record<string, ClueDef>;
  mysteries?: { id: string; question: string; resolvedBy: string }[];
  startTime?: number;
  deadline?: { hour: number; label: string };
  timedEvents?: { id: string; at: number; when?: Cond; effects: Effects; message?: string }[];   // delayed consequences of world time
}

// ── Items, spells, enemies ──────────────────────────────────────
export type ItemUse =
  | { kind: 'heal'; dice: string }
  | { kind: 'mana'; amount: number }
  | { kind: 'checkBonus'; ability: AbilityKey; value: number }      // consumed per use
  | { kind: 'checkAdvantage'; ability: AbilityKey; perChapter: true }
  | { kind: 'passiveBonus'; ability: AbilityKey; value: number }    // while equipped
  | { kind: 'rerollSave'; ability: AbilityKey }
  | { kind: 'writingHint' }
  | { kind: 'extraReplay' }
  | { kind: 'quest' }
  | { kind: 'acBonus'; value: number }
  | { kind: 'weapon'; die: DieType; damageBonus?: number; toHit?: number }
  | { kind: 'condition'; condition: string }          // drink/read: gain a (usually beneficial) condition
  | { kind: 'cure'; conditions: string[] | 'negative'; heal?: string }
  | { kind: 'revive' }                                 // consumed automatically at 0 HP
  | { kind: 'hint'; aid: 'hint' | 'eliminate' | 'reconstruct' | 'translate' | 'replay' }
  | { kind: 'rerollCheck' }                            // reroll the kept die of any failed check
  | { kind: 'inspiration' }
  | { kind: 'material' }
  | { kind: 'backpack'; slots: number }
  | { kind: 'relic' };                                 // effect described by `passives` / `perChapter`

export type EquipSlot = 'weapon' | 'armour' | 'accessory' | 'backpack';

export interface ItemPassive {
  ability?: AbilityKey; value?: number;     // +value to checks with this ability while equipped
  ac?: number; maxMp?: number; maxHp?: number;
  replays?: number;                          // extra listening replays
  timerBonus?: number;                       // extra seconds on timed challenges
  travelHours?: number;                      // hours saved on each journey (minimum 1)
  freeHintFor?: AbilityKey[];                // one free hint per challenge of these abilities
  routeInsight?: boolean;                    // reveals hidden route notes
  immune?: string[];                         // conditions that cannot affect the wearer
}

export interface ItemDef {
  id: string;
  name: string;
  rarity: Rarity;
  description: string;
  effectText: string;
  icon: string;                   // painted icon key
  consumable?: boolean;
  equippable?: boolean;
  use: ItemUse;
  restOnly?: boolean;
  value?: number;
  image?: string;                 // painted illustration (asset path)
  category?: 'weapon' | 'armour' | 'accessory' | 'legendary' | 'consumable' | 'scroll' | 'quest' | 'material' | 'backpack';
  slot?: EquipSlot;
  passives?: ItemPassive;
  perChapter?: { kind: 'advantage' | 'reroll' | 'insight'; ability?: AbilityKey | 'any' };
  tags?: string[];                // loot context tags, e.g. 'grammar', 'speech', 'forest'
  stack?: number;                 // max stack size (default 1, consumables 9)
  noLoot?: boolean;               // never appears in random loot tables
}

export interface SpellDef {
  id: string;
  name: string;
  ability: AbilityKey;
  mp: number;
  school: string;
  challenge: string;              // description of the language task
  effectText: string;
  combat?: { kind: 'damage'; dice: string; addMod?: boolean } | { kind: 'heal'; dice: string; addMod?: boolean }
    | { kind: 'ward'; ac: number; rounds: number } | { kind: 'veil' } | { kind: 'reveal' } | { kind: 'parley' };
  attackRoll?: boolean;           // damage spells roll against AC
  difficultyDc?: number;          // for non-attack spells
  cooldown?: number;
  pool: AbilityKey;               // question pool used for its challenge
}

export interface EnemyAttack { name: string; bonus: number; damage: string; text: string; telegraph?: string; heals?: boolean; condition?: string }
export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  ac: number;
  hp: number;
  tint: string;
  description: string;
  weakness: string;
  pattern: string[];              // attack names in order, looping
  attacks: Record<string, EnemyAttack>;
  parley?: { ability: AbilityKey; dc: number; afterRound: number; text: string };
  canEscape: boolean;
  xp: number;
}

export interface QuickQuestion { prompt: string; options: string[]; answer: number; explanation: string; audio?: string; fixedOrder?: boolean }

// ── Runtime state ───────────────────────────────────────────────
export interface DiceRoll {
  id: string;
  at: number;
  die: DieType;
  count: number;
  results: number[];
  kept?: number;                  // index of the kept die (adv/dis)
  total: number;
  purpose: string;
}

export interface CheckBreakdown {
  ability: AbilityKey;
  dc: number;
  kind: 'ability' | 'save' | 'attack';
  abilityMod: number;
  proficiency: number;
  performance: number;
  items: Modifier[];
  situational: Modifier[];
  total: number;                  // sum of non-dice modifiers
  mode: RollMode;
  advSources: string[];
  disSources: string[];
}

export interface CheckResult {
  breakdown: CheckBreakdown;
  dice: number[];
  keptIndex: number;
  natural: number;
  total: number;
  success: boolean;
  nat20: boolean;
  nat1: boolean;
  rerolled?: boolean;
  label: string;
  at: number;
}

export interface TeacherConfig {
  cefr: Cefr;
  dcOffset: number;
  bonusTable: [number, number, number, number]; // 0–49, 50–74, 75–99, 100
  hints: boolean;
  glossary: boolean;
  combatEnabled: boolean;
  transcript: 'after' | 'always' | 'never';
  replayLimit: number;            // 0 = unlimited
  openAssessment: 'self' | 'teacher';
  showAnswerKeys: boolean;
  pin?: string;
  timers?: boolean;               // optional timed bonus challenges (default on)
  encounterRate?: number;         // 0..2 multiplier for random encounters (default 1)
  hintCostMp?: number;            // MP cost of a hint (default 1)
  exerciseOverrides?: Record<string, unknown>;  // teacher-supplied replacement exercises (JSON)
  lexiconMode?: 'free' | 'assisted' | 'independent';   // Lexicon during assessed challenges
  learnedRequiresRevision?: boolean;                 // Lexicon: 'Learned' only through successful revision
}

export interface Settings {
  textSize: 'm' | 'l' | 'xl';
  reducedMotion: boolean;
  skipDice: boolean;
  music: number;
  ambience: number;
  sfx: number;
  voice: number;
  muted: boolean;
  unlimitedReplays: boolean;      // accessibility override, independent of items
  speechRate: number;
}

export interface LogEntry { at: number; kind: 'story' | 'check' | 'combat' | 'teacher' | 'item' | 'system'; text: string }

export interface PendingAssessment {
  id: string;
  exerciseId: string;
  ability: AbilityKey;
  response: string;
  selfScore?: number;
  teacherScore?: number;
  teacherNote?: string;
  rubric: RubricCriterion[];
  at: number;
  chapter: number;
}

export interface CombatState {
  enemyId: string;
  nodeId: string;
  enemyHp: number;
  round: number;
  patternIndex: number;
  log: string[];
  playerWard: { ac: number; rounds: number } | null;
  defending: boolean;
  enemyDisadvantage: boolean;
  revealed: boolean;
  acPenalty: number;
  acPenaltyRounds: number;
  nextAttackAdvantage: boolean;
  cooldowns: Record<string, number>;
}

export interface GameState {
  schema: number;
  adventureId: string;
  startedAt: number;
  updatedAt: number;
  characterId: string;
  character: CharacterDef;        // snapshot (teacher may edit)
  hp: number; maxHp: number;
  mp: number; maxMp: number;
  xp: number;
  gold: number;
  inspiration: number;
  conditions: string[];
  inventory: Record<string, number>;
  equipped: string[];
  itemUsage: Record<string, number>;   // e.g. lantern:chapter → used
  nodeId: string;
  returnTo?: string;
  checkpoint: string;
  chapter: number;
  flags: string[];
  trust: Record<string, number>;
  visitedNodes: string[];
  appliedEffects: string[];       // idempotency keys for rewards
  completedExercises: Record<string, ChallengeResult>;
  recoveryUsed: string[];
  clues: string[];
  documents: string[];
  npcsMet: string[];
  locationsUnlocked: string[];
  locationsDiscovered: string[];
  location: string;
  objectivesActive: string[];
  objectivesDone: string[];
  decisions: { at: number; chapter: number; text: string }[];
  notes: string;
  diceHistory: DiceRoll[];
  checks: CheckResult[];
  languageLog: ChallengeResult[];
  mastery: Record<AbilityKey, number>;
  pending: PendingAssessment[];
  log: LogEntry[];
  combat: CombatState | null;
  combatsWon: string[];
  ending?: string;
  completedAt?: number;
  shortRests: Record<string, boolean>;
  preparedBonus: number;
  chapterSummariesSeen: number[];
  stage?: Stage;
  // ── schema 2 ──
  clock: number;                  // absolute world hour (day 1 00:00 = 0)
  reputation: Record<string, number>;
  memory: string[];               // npc memory keys
  revelations: string[];
  rumours: string[];
  hypotheses: { id: string; text: string; at: number; status: 'open' | 'confirmed' | 'rejected' }[];
  vars: Record<string, number>;   // world variables: unrest, chancellor, tech, witnesses, identity …
  promises: { id: string; text: string; to?: string; at: number; status: 'open' | 'kept' | 'broken' }[];
  slots: Partial<Record<'weapon' | 'armour' | 'accessory1' | 'accessory2' | 'backpack', string>>;
  stash: Record<string, number>;  // overflow loot that did not fit in the pack
  lootLog: { at: number; item: string; rarity: Rarity; source: string }[];
  encounterSeen: Record<string, number>;   // encounter id → clock when last seen
  combo: number;
  hintTokens: number;
  attempts: Record<string, number>;
  seed?: number;                  // per-game seed for answer order (stable across reloads)
}

/** Where the player is inside the current scene (persisted so reloads cannot re-roll). */
export interface Stage {
  nodeId: string;
  step: 'text' | 'exercise' | 'feedback' | 'preview' | 'rolled' | 'saveFailed' | 'recovery' | 'recoveryDone' | 'outcome' | 'combat';
  kind?: 'check' | 'save' | 'alt';
  exerciseId?: string;
  result?: ChallengeResult;
  check?: CheckResult;
  usedItems: string[];
  outcomeKey?: 'success' | 'failure' | 'parley' | 'escape' | 'win' | 'lose' | 'critical' | 'partial' | 'complication';
  messages?: string[];
  rerolled?: boolean;
  recoveryResult?: ChallengeResult;
  tier?: 'critical' | 'success' | 'partial' | 'failure' | 'complication';
  level?: Cefr;                   // language level locked when the challenge began
  restarts?: number;              // bumped when the teacher restarts the challenge at a new level
  lexiconAssist?: boolean;        // the Lexicon translated something during this challenge
}

export interface SaveFile {
  format: 'hollow-crown-save';
  schema: number;
  savedAt: number;
  game: GameState;
  teacher?: TeacherConfig;
}
