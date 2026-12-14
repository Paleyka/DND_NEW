import { create } from 'zustand';
import type {
  Adventure, CharacterDef, ChallengeResult, CheckSpec, Choice, DiceRoll, Effects, GameState, Outcome,
  SceneNode, Settings, Stage, TeacherConfig, SaveFile, PendingAssessment, DieType, RollMode, Modifier,
} from '../types';
import { ADVENTURES, DEFAULT_ADVENTURE, DEFS, CHARACTERS, ITEMS } from '../content';
import { applyEffects, consumeItem, canUseItem, longRest, newGame, recordLanguage, rescue, MAX_INSPIRATION, type EffectReport } from '../engine/state';
import { buildBreakdown, conditionsConsumedBy, evalCond, resolveCheck, tierOf } from '../engine/checks';
import { equip as equipItem, unequip as unequipItem, toStash, fromStash, buy as buyItem, sell as sellItem, craft as craftItem, removeItem, type SlotKey } from '../engine/inventory';
import { rollEncounter, travelHours } from '../engine/world';
import { RECIPES } from '../content/items';
import { rerollKept, rollD20, rollDice, rollExpr, type D20Roll } from '../engine/dice';
import { makeSave, readStore, validateSave, writeStore, type Store } from '../engine/save';
import { levelForXp } from '../engine/abilities';
import { audio } from '../utils/audio';
import { LEVEL_LABEL, normalizeLevel } from '../engine/levels';
import { bus } from '../engine/bus';
import { craftEvent } from '../engine/achievementEvents';

export type Screen = 'title' | 'intro' | 'select' | 'game' | 'ending' | 'report' | 'compendium' | 'howto' | 'settings' | 'teacher' | 'dice' | 'archive' | 'achievements';
export type Panel = null | 'sheet' | 'map' | 'journal' | 'inventory' | 'spellbook' | 'dice' | 'shop' | 'craft' | 'people';

export const DEFAULT_TEACHER: TeacherConfig = {
  cefr: 'B1-B2', dcOffset: 0, bonusTable: [0, 2, 4, 5], hints: true, glossary: true, combatEnabled: true,
  transcript: 'after', replayLimit: 0, openAssessment: 'self', showAnswerKeys: false,
  timers: true, encounterRate: 1, hintCostMp: 1, lexiconMode: 'assisted', learnedRequiresRevision: false,
};
export const DEFAULT_SETTINGS: Settings = {
  textSize: 'm', reducedMotion: false, skipDice: false, music: 0.5, ambience: 0.6, sfx: 0.7, voice: 0.9,
  muted: false, unlimitedReplays: true, speechRate: 0.95,
};

interface Toast { id: number; text: string; tone?: 'good' | 'bad' | 'info' }

interface UIState {
  screen: Screen;
  panel: Panel;
  game: GameState | null;
  teacher: TeacherConfig;
  settings: Settings;
  toasts: Toast[];
  fallen: boolean;
  customCharacters: CharacterDef[];
  completed: SaveFile[];
  hasSave: boolean;
  teacherUnlocked: boolean;
  chapterCard: number | null;
  lootReveal: NonNullable<EffectReport['loot']> | null;
}

interface Actions {
  go(screen: Screen): void;
  openPanel(p: Panel): void;
  toast(text: string, tone?: Toast['tone']): void;
  dismissToast(id: number): void;
  setSettings(p: Partial<Settings>): void;
  setTeacher(p: Partial<TeacherConfig>): void;
  unlockTeacher(ok: boolean): void;
  startAdventure(c: CharacterDef): void;
  continueGame(): void;
  enterNode(id: string, opts?: { fromTeacher?: boolean; returnTo?: string }): void;
  choose(c: Choice): void;
  beginExercise(kind?: Stage['kind']): void;
  submitExercise(r: ChallengeResult): void;
  reusePrevious(): void;
  restartChallengeAtLevel(): void;
  afterFeedback(): void;
  toggleUseItem(id: string): void;
  rollCheck(): void;
  reroll(source: 'inspiration' | 'ward' | 'scroll' | 'dice'): void;
  acceptRoll(): void;
  takeRecovery(): void;
  acceptCondition(): void;
  continueOutcome(): void;
  startCombatOrAlt(): void;
  finishCombat(result: 'win' | 'lose' | 'escape' | 'parley'): void;
  mutate(fn: (g: GameState) => GameState): void;
  addRoll(r: Omit<DiceRoll, 'id' | 'at'>): DiceRoll;
  logEvent(kind: GameState['log'][number]['kind'], text: string): void;
  useItem(id: string): void;
  equip(id: string, slot?: SlotKey): void;
  unequip(slot: SlotKey): void;
  stashItem(id: string, qty?: number): void;
  unstashItem(id: string, qty?: number): void;
  buy(id: string, price: number): void;
  buyFrom(shop: string, id: string, price: number): void;
  sell(id: string): void;
  craft(recipeId: string): void;
  markLexiconAssist(): void;
  dropItem(id: string): void;
  dismissLoot(): void;
  finishActivity(won: boolean, summary: string): void;
  spendHint(kind: 'mp' | 'item' | 'companion', itemId?: string): boolean;
  addHypothesis(text: string): void;
  setHypothesis(id: string, status: 'open' | 'confirmed' | 'rejected'): void;
  shortRest(review: boolean): void;
  doLongRest(): void;
  travel(locationId: string): void;
  dismissChapterCard(): void;
  acknowledgeFall(): void;
  saveManual(): void;
  loadManual(): void;
  exportSave(): string;
  importSave(text: string): string[];
  abandon(): void;
  // teacher
  gmApply(effects: Effects, note: string): void;
  gmCheck(spec: CheckSpec, mode: RollMode, extra: number, note: string): void;
  gmResolve(success: boolean): void;
  gmResetEncounter(): void;
  assess(pendingId: string, points: number[], note: string): void;
  addCustomCharacter(c: CharacterDef): void;
  removeCustomCharacter(id: string): void;
  updateCharacter(p: Partial<CharacterDef>): void;
  rollFree(die: DieType, count: number): DiceRoll;
}

export type GameStore = UIState & Actions;

export const adventureOf = (g: GameState | null): Adventure => (g && ADVENTURES[g.adventureId]) || DEFAULT_ADVENTURE;
export const nodeOf = (g: GameState): SceneNode => adventureOf(g).nodes[g.nodeId];

/** The check spec for the current stage kind. */
export function specFor(node: SceneNode, kind: Stage['kind']): CheckSpec | undefined {
  if (kind === 'save') return node.save;
  if (kind === 'alt') return node.combat?.alternative.check;
  return node.check;
}
export function outcomesFor(node: SceneNode, kind: Stage['kind']): { success?: Outcome; failure?: Outcome } {
  if (kind === 'save') return { success: node.save?.success, failure: node.save?.failure };
  if (kind === 'alt') return { success: node.combat?.alternative.success, failure: node.combat?.alternative.failure };
  return { success: node.success, failure: node.failure };
}
export function exerciseFor(node: SceneNode, kind: Stage['kind']): string | undefined {
  if (kind === 'alt') return node.combat?.alternative.exercise;
  return node.exercise;
}

export function breakdownFor(g: GameState, teacher: TeacherConfig, node: SceneNode, stage: Stage) {
  const spec = specFor(node, stage.kind);
  if (!spec) return null;
  return buildBreakdown({
    state: g, spec, defs: DEFS, performance: stage.result?.bonus ?? 0, dcOffset: teacher.dcOffset,
    usedItems: stage.usedItems, kind: stage.kind === 'save' ? 'save' : 'ability',
  });
}

const persisted = readStore();
let toastId = 1;

function loadSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...((persisted.settings as Partial<Settings>) ?? {}) };
}

/** Fail forward: the first defeat by a foe sends you back to retry; a second
 * defeat against the same foe moves the story on along its "lose" path. */
function markDefeat(g: GameState, nodeId: string): GameState {
  const mark = `defeated:${nodeId}`;
  const log = [...g.log, { at: Date.now(), kind: 'combat' as const, text: 'Defeated in combat.' }];
  return g.flags.includes(mark) ? { ...g, log, flags: [...g.flags, `failforward:${nodeId}`] } : { ...g, log, flags: [...g.flags, mark] };
}

export const useGame = create<GameStore>((set, get) => {
  const persist = (patch: Partial<Store> = {}) => {
    const s = get();
    const cur = readStore();
    writeStore({
      ...cur,
      autosave: s.game ? makeSave(s.game, s.teacher) : cur.autosave,
      teacher: s.teacher,
      settings: s.settings,
      completed: s.completed,
      ...(patch as object),
      ...({ customCharacters: s.customCharacters } as object),
    } as Store);
  };

  const setGame = (g: GameState) => {
    g.updatedAt = Date.now();
    // Phoenix Essence: consumed automatically when you would fall
    if (g.hp <= 0 && !g.ending && (g.inventory.phoenix_essence ?? 0) > 0) {
      removeItem(g, 'phoenix_essence', 1);
      g.hp = g.maxHp;
      g.log = [...g.log, { at: Date.now(), kind: 'item', text: 'Phoenix Essence shattered: you rise at full strength.' }];
      setTimeout(() => get().toast('Phoenix Essence shatters — you rise at full HP!', 'good'), 0);
    }
    const prev = get().game;
    set({ game: g });
    if (g.hp <= 0 && !g.ending) set({ fallen: true });
    persist();
    bus.state(prev, g);                    // achievements read the real change, never a UI click
  };

  const notify = (msgs: string[] | undefined, levelUp?: number) => {
    for (const m of msgs ?? []) get().toast(m, m.startsWith('-') || m.startsWith('Lost') || m.startsWith('Condition') ? 'bad' : 'good');
    if (msgs?.some((m) => /^(\+\d+ gold|Found \d+ gold)/.test(m))) audio.play('coins');
    if (msgs?.some((m) => /^(Gained|Found) (?!\d+ gold)/.test(m))) audio.play('pickup', { delay: 0.15 });
    if (levelUp) get().toast(`Level ${levelUp}! Max HP +4, MP +2.`, 'good');
  };

  const apply = (g: GameState, eff: Effects | undefined, key?: string) => {
    const r = applyEffects(g, eff, DEFS, key);
    notify(r.report.messages.filter((m) => !(r.report.loot?.length && m.startsWith('Found'))), r.report.levelUp);
    if (r.report.loot?.length) set({ lootReveal: [...(get().lootReveal ?? []), ...r.report.loot] });
    return r.state;
  };

  const applyOutcome = (g: GameState, node: SceneNode, outcomeKey: string, o: Outcome | undefined, extra: string[] = []): GameState => {
    let s = g;
    if (o?.effects) s = apply(s, o.effects, `${node.id}:${outcomeKey}`);
    s = { ...s, stage: { ...(s.stage as Stage), step: 'outcome', outcomeKey: outcomeKey as Stage['outcomeKey'], messages: [...(o?.text ?? []), ...extra] } };
    return s;
  };

  return {
    screen: 'title', panel: null, game: persisted.autosave?.game ?? null,
    teacher: (() => { const t = { ...DEFAULT_TEACHER, ...(persisted.teacher ?? {}) }; return { ...t, cefr: normalizeLevel(t.cefr) }; })(),
    settings: loadSettings(), toasts: [], fallen: false,
    customCharacters: ((persisted as unknown as { customCharacters?: CharacterDef[] }).customCharacters) ?? [],
    completed: persisted.completed ?? [], hasSave: !!persisted.autosave && !persisted.autosave.game.ending,
    teacherUnlocked: false, chapterCard: null, lootReveal: null,

    go: (screen) => set({ screen, panel: null }),
    openPanel: (panel) => {
      const was = get().panel;
      if (panel === 'journal' || panel === 'spellbook' || panel === 'people') audio.play('bookOpen');
      else if (panel === 'inventory' || panel === 'shop' || panel === 'craft') audio.play('pickup');
      else if (panel === 'map') audio.play('rustle');
      else if (!panel && (was === 'journal' || was === 'spellbook' || was === 'people')) audio.play('bookClose');
      set({ panel });
    },
    toast: (text, tone = 'info') => {
      if (get().toasts.some((t) => t.text === text)) return;   // identical message already showing
      const id = toastId++;
      set({ toasts: [...get().toasts.slice(-3), { id, text, tone }] });
      setTimeout(() => get().dismissToast(id), 3800);
    },
    dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    setSettings: (p) => { set({ settings: { ...get().settings, ...p } }); persist(); },
    setTeacher: (p) => {
      const before = get().teacher.cefr;
      if (p.cefr) p = { ...p, cefr: normalizeLevel(p.cefr) };
      set({ teacher: { ...get().teacher, ...p } });
      const g = get().game;
      if (g && p.cefr && p.cefr !== before) {
        get().logEvent('teacher', `English level changed from ${LEVEL_LABEL[before]} to ${LEVEL_LABEL[p.cefr]}. Progress, items, quests and rewards are unchanged; story text switches now, challenges from the next one.`);
        if (g.stage?.step === 'exercise' || g.stage?.step === 'recovery') get().toast(`Level set to ${LEVEL_LABEL[p.cefr]}. Story text has switched; the current challenge stays at ${LEVEL_LABEL[g.stage.level ?? before]} unless you restart it.`, 'info');
        else get().toast(`English level: ${LEVEL_LABEL[p.cefr]} — story text switched; challenges change from the next one.`, 'info');
      } else if (g && !p.cefr) get().logEvent('teacher', `Teacher changed settings: ${Object.keys(p).join(', ')}`);
      persist();
    },
    unlockTeacher: (ok) => set({ teacherUnlocked: ok }),

    startAdventure: (c) => {
      const adv = DEFAULT_ADVENTURE;
      let g = newGame(c, adv);
      if ((c.dialogueTags ?? []).includes('envoy')) for (const n of ['elara', 'lysa', 'beatrice']) g.trust[n] = 1;
      set({ game: g, screen: 'game', panel: null, hasSave: true, chapterCard: 1 });
      get().enterNode(adv.start);
    },
    continueGame: () => {
      const g = get().game;
      if (!g) return;
      set({ screen: g.ending ? 'ending' : 'game', panel: null });
    },

    enterNode: (rawId, opts?: { fromTeacher?: boolean; returnTo?: string }) => {
      let g = get().game;
      if (!g) return;
      const adv = adventureOf(g);
      let id = rawId;
      let returnTo = g.returnTo;
      if (id === '$return') { id = g.returnTo ?? g.checkpoint; returnTo = undefined; }
      const node = adv.nodes[id];
      if (!node) { get().toast(`Missing scene ${id}`, 'bad'); return; }
      if (node.side && !adv.nodes[g.nodeId]?.side && rawId !== '$return') returnTo = opts?.returnTo ?? g.nodeId;
      const prevChapter = g.chapter;
      g = { ...g, nodeId: id, returnTo, chapter: Math.max(g.chapter, node.chapter), visitedNodes: g.visitedNodes.includes(id) ? g.visitedNodes : [...g.visitedNodes, id] };
      if (node.checkpoint) g.checkpoint = id;
      g = apply(g, { location: node.location }, undefined);
      g = apply(g, node.onEnter, `${id}:enter`);
      // delayed consequences: world-time events fire once, when their hour has passed
      for (const ev of adv.timedEvents ?? []) {
        const k = `time:${ev.id}`;
        if (g.clock >= ev.at && !g.appliedEffects.includes(k) && evalCond(ev.when, g)) {
          g = apply(g, ev.effects, k);
          if (ev.message) { g.log = [...g.log, { at: Date.now(), kind: 'story', text: ev.message }]; get().toast(ev.message, 'info'); }
        }
      }
      g.stage = { nodeId: id, step: 'text', usedItems: [] };
      if (opts?.fromTeacher) g.log.push({ at: Date.now(), kind: 'teacher', text: `Teacher moved the story to “${node.title}”.` });
      if (node.ending) {
        g.ending = node.ending;
        g.completedAt = Date.now();
        const save = makeSave(g, get().teacher);
        set({ completed: [...get().completed.filter((c) => c.game.startedAt !== g!.startedAt), save], screen: 'ending', hasSave: false });
      }
      if (g.chapter > prevChapter) set({ chapterCard: g.chapter });
      setGame(g);
    },

    choose: (c) => {
      let g = get().game;
      if (!g) return;
      const node = nodeOf(g);
      if (!evalCond(c.when, g)) return;
      if (c.cost) {
        if ((c.cost.gold ?? 0) > g.gold) { get().toast('You cannot afford that.', 'bad'); return; }
        if ((c.cost.mp ?? 0) > g.mp) { get().toast('Not enough MP.', 'bad'); return; }
        if (c.cost.items?.some((i) => (g!.inventory[i.id] ?? 0) < (i.qty ?? 1))) { get().toast('You do not have what that needs.', 'bad'); return; }
        g = apply(g, { gold: c.cost.gold ? -c.cost.gold : undefined, mp: c.cost.mp ? -c.cost.mp : undefined, removeItems: c.cost.items });
        if (c.cost.gold) audio.play('coins');
      }
      g = apply(g, c.effects, `${node.id}:choice:${c.id}`);
      g = { ...g, decisions: [...g.decisions, { at: Date.now(), chapter: g.chapter, text: `${node.title}: ${c.label}` }] };
      if (c.route) {
        const h = travelHours(g, c.route.hours, DEFS);
        audio.steps(3);
        g = { ...g, clock: g.clock + h, log: [...g.log, { at: Date.now(), kind: 'story', text: `Travelled for ${h} hour${h === 1 ? '' : 's'}.` }] };
        const table = c.route.encounters ? adventureOf(g).encounters?.[c.route.encounters] : undefined;
        const enc = table ? rollEncounter(g, table, get().teacher.encounterRate ?? 1) : undefined;
        if (enc) {
          const entry = table!.entries.find((e) => e.id === enc)!;
          g = { ...g, encounterSeen: { ...g.encounterSeen, [enc]: g.clock } };
          set({ game: g });
          get().enterNode(entry.node, { returnTo: c.next });
          return;
        }
      }
      set({ game: g });
      get().enterNode(c.next);
    },

    beginExercise: (kind = 'check') => {
      const g = get().game;
      if (!g || !g.stage) return;
      const node = nodeOf(g);
      const exId = exerciseFor(node, kind);
      if (!exId) { setGame({ ...g, stage: { ...g.stage, kind, step: 'preview' } }); return; }
      setGame({ ...g, stage: { ...g.stage, kind, step: 'exercise', exerciseId: exId, level: get().teacher.cefr } });
    },

    restartChallengeAtLevel: () => {
      const g = get().game;
      if (!g || !g.stage || (g.stage.step !== 'exercise' && g.stage.step !== 'recovery')) return;
      const level = get().teacher.cefr;
      setGame({ ...g, stage: { ...g.stage, level, restarts: (g.stage.restarts ?? 0) + 1 },
        log: [...g.log, { at: Date.now(), kind: 'teacher', text: `Teacher restarted “${g.stage.exerciseId}” at ${LEVEL_LABEL[level]}. Nothing was submitted, so no reward was given or lost.` }] });
    },

    submitExercise: (r) => {
      let g = get().game;
      if (!g || !g.stage) return;
      // the Lexicon was used during this challenge (Assisted Challenge mode): reported as assisted, never as independent
      if (g.stage.lexiconAssist) r = { ...r, assisted: true, hintsUsed: (r.hintsUsed ?? 0) + 1 };
      g = recordLanguage(g, r);
      if (r.provisional || r.assessment === 'pending' || (r.assessment === 'self')) {
        const ex = adventureOf(g).exercises[r.exerciseId];
        const pend: PendingAssessment = {
          id: `${r.exerciseId}:${r.at}`, exerciseId: r.exerciseId, ability: r.ability, response: r.response ?? '',
          selfScore: r.score, rubric: (ex.body as { rubric: PendingAssessment['rubric'] }).rubric ?? [], at: r.at, chapter: r.chapter,
        };
        g.pending = [...g.pending, pend];
      }
      const ex = adventureOf(g).exercises[r.exerciseId];
      const firstTry = (g.attempts[r.exerciseId] ?? 0) === 0;
      g = { ...g, attempts: { ...g.attempts, [r.exerciseId]: (g.attempts[r.exerciseId] ?? 0) + 1 } };
      if (r.accuracy >= 1 && !g.appliedEffects.includes(`${r.exerciseId}:perfect`)) {
        // independent perfect clears on the first attempt roll on the Perfect Challenge loot table
        const loot = firstTry && !r.assisted && ex?.body.type !== 'open' && ex?.body.type !== 'mcq' ? { source: 'perfect' as const, tags: ex?.skillTags } : undefined;
        g = apply(g, { inspiration: 1, loot }, `${r.exerciseId}:perfect`);
        get().toast('Perfect answers — Inspiration earned!', 'good');
      }
      // combo: consecutive strong results (≥ 80 %); every third grants XP once per challenge
      const combo = r.accuracy >= 0.8 ? g.combo + 1 : 0;
      g = { ...g, combo };
      if (combo > 0 && combo % 3 === 0) { g = apply(g, { xp: 10 }, `${r.exerciseId}:combo`); get().toast(`Combo ×${combo}! +10 XP`, 'good'); }
      if (r.beatTimer && ex?.timedReward && get().teacher.timers !== false) g = apply(g, ex.timedReward, `${r.exerciseId}:timed`);
      if (r.hiddenFound) {
        const b = ex?.body as { secret?: { flag: string }; bonus?: { flag: string }; signature?: { flag: string } };
        const flag = b?.secret?.flag ?? b?.bonus?.flag ?? b?.signature?.flag;
        g = apply(g, { setFlags: flag ? [flag] : [], xp: 10, loot: { source: 'secret', tags: ex?.skillTags } }, `${r.exerciseId}:hidden`);
        get().toast('Hidden objective found!', 'good');
      }
      const isRecovery = g.stage!.step === 'recovery';
      g.stage = isRecovery ? { ...g.stage!, step: 'recoveryDone', recoveryResult: r } : { ...g.stage!, step: 'feedback', result: r };
      setGame(g);
    },

    reusePrevious: () => {
      const g = get().game;
      if (!g || !g.stage) return;
      const exId = exerciseFor(nodeOf(g), g.stage.kind ?? 'check');
      const prev = exId ? g.completedExercises[exId] : undefined;
      if (!prev) return;
      setGame({ ...g, stage: { ...g.stage, step: 'feedback', result: prev, exerciseId: exId } });
    },

    afterFeedback: () => {
      let g = get().game;
      if (!g || !g.stage) return;
      const node = nodeOf(g);
      if (g.stage.step === 'recoveryDone') {
        const ok = (g.stage.recoveryResult?.accuracy ?? 0) >= 0.5;
        const fail = node.save?.failure;
        const effects = fail?.effects ? { ...fail.effects, addConditions: [] } : undefined;
        g = { ...g, recoveryUsed: [...g.recoveryUsed, node.id] };
        if (!ok && node.save?.failCondition) g = apply(g, { addConditions: [node.save.failCondition] });
        g = applyOutcome(g, node, 'failure', { text: [ok ? 'Recovery complete — you shake off the worst of it.' : 'You struggle through it. The effect lingers.', ...(fail?.text ?? [])], effects, next: fail?.next });
        setGame(g);
        return;
      }
      if (specFor(node, g.stage.kind)) { setGame({ ...g, stage: { ...g.stage, step: 'preview' } }); return; }
      // exercise with no check: completion outcome. With a pass mark, a weaker result takes the
      // node's failure branch (a different route, never a dead end).
      const acc = g.stage.result?.accuracy ?? 1;
      if (node.passMark !== undefined && acc < node.passMark && node.failure) g = applyOutcome(g, node, 'failure', node.failure);
      else g = applyOutcome(g, node, 'success', node.success ?? { text: ['Done.'], next: node.next });
      setGame(g);
    },

    toggleUseItem: (id) => {
      const g = get().game;
      if (!g || !g.stage) return;
      const used = g.stage.usedItems.includes(id) ? g.stage.usedItems.filter((x) => x !== id) : [...g.stage.usedItems, id];
      setGame({ ...g, stage: { ...g.stage, usedItems: used } });
    },

    rollCheck: () => {
      let g = get().game;
      if (!g || !g.stage || g.stage.step !== 'preview') return; // prevents duplicate rolls
      const node = nodeOf(g);
      const spec = specFor(node, g.stage.kind);
      if (!spec) return;
      const b = breakdownFor(g, get().teacher, node, g.stage)!;
      const roll = rollD20(b.mode);
      const res = resolveCheck(b, roll, spec.label ?? `${spec.ability} check`);
      for (const id of g.stage.usedItems) { const it = ITEMS[id]; if (it && canUseItem(g, it).ok) g = consumeItem(g, it); }
      const consumed = conditionsConsumedBy(g, spec.ability, DEFS, g.stage!.kind === 'save' ? 'save' : 'ability');
      g = { ...g, conditions: g.conditions.filter((c) => !consumed.includes(c)), preparedBonus: 0 };
      g = { ...g, checks: [...g.checks, res] };
      const dr = get().addRoll({ die: 20, count: roll.dice.length, results: roll.dice, kept: roll.keptIndex, total: res.total, purpose: res.label });
      void dr;
      g = get().game ? { ...g, diceHistory: get().game!.diceHistory } : g;
      g.log.push({ at: Date.now(), kind: 'check', text: `${res.label}: rolled ${roll.dice.join(' & ')}${b.mode !== 'normal' ? ` (${b.mode})` : ''} → ${res.total} vs DC ${b.dc} — ${res.success ? 'success' : 'failure'}.` });
      setGame({ ...g, stage: { ...g.stage!, step: 'rolled', check: res } });
    },

    reroll: (source) => {
      let g = get().game;
      if (!g || !g.stage?.check || g.stage.rerolled || g.stage.check.success) return;
      if (source === 'inspiration' && g.inspiration <= 0) return;
      if (source === 'ward' && (!(g.inventory.syntax_ward > 0) || g.stage.kind !== 'save')) return;
      if (source === 'scroll' && (!(g.inventory.scroll_of_second_chances > 0) || g.stage.kind === 'save')) return;
      if (source === 'dice' && (!(g.slots.accessory1 === 'dice_of_the_trickster' || g.slots.accessory2 === 'dice_of_the_trickster') || g.itemUsage[`dice_of_the_trickster:ch${g.chapter}`])) return;
      const old = g.stage.check;
      const d20: D20Roll = { dice: old.dice, keptIndex: old.keptIndex, natural: old.natural, mode: old.breakdown.mode };
      const nr = rerollKept(d20);
      const res = { ...resolveCheck(old.breakdown, nr, old.label), rerolled: true };
      const label = { inspiration: 'Inspiration', ward: ITEMS.syntax_ward.name, scroll: ITEMS.scroll_of_second_chances.name, dice: ITEMS.dice_of_the_trickster.name }[source];
      if (source === 'inspiration') g = { ...g, inspiration: g.inspiration - 1 };
      else if (source === 'ward') g = consumeItem(g, ITEMS.syntax_ward);
      else if (source === 'scroll') g = consumeItem(g, ITEMS.scroll_of_second_chances);
      else g = consumeItem(g, ITEMS.dice_of_the_trickster);
      get().addRoll({ die: 20, count: 1, results: [nr.dice[nr.keptIndex]], total: res.total, purpose: `Reroll (${label}): ${old.label}` });
      g = { ...g, diceHistory: get().game!.diceHistory, checks: [...g.checks.slice(0, -1), res] };
      g.log.push({ at: Date.now(), kind: 'check', text: `Rerolled the kept die (${old.natural} → ${res.natural}) → ${res.total} vs DC ${old.breakdown.dc} — ${res.success ? 'success' : 'failure'}.` });
      setGame({ ...g, stage: { ...g.stage!, check: res, rerolled: true } });
    },

    acceptRoll: () => {
      let g = get().game;
      if (!g || !g.stage?.check || g.stage.step !== 'rolled') return;
      const node = nodeOf(g);
      const res = g.stage.check;
      const kind = g.stage.kind;
      const spec = specFor(node, kind)!;
      const extra: string[] = [];
      if (res.nat20) {
        const o = spec.nat20 ?? { text: ['Natural 20! A flash of brilliance — you gain Inspiration and extra experience.'], effects: { inspiration: 1, xp: 10 } };
        g = apply(g, o.effects, `${node.id}:nat20`);
        extra.push(...o.text);
      } else if (res.nat1) {
        const o = spec.nat1 ?? { text: ['Natural 1 — an unexpected complication. You stumble and are shaken. (Your English answers still count in full.)'], effects: { hp: -1, addConditions: ['shaken'] } };
        g = apply(g, o.effects, `${node.id}:nat1`);
        extra.push(...o.text);
      }
      if (kind === 'save' && !res.success && node.save && (node.save.recovery || node.save.failCondition) && !g.recoveryUsed.includes(node.id)) {
        setGame({ ...g, stage: { ...g.stage!, step: 'saveFailed', messages: extra } });
        return;
      }
      const o = outcomesFor(node, kind);
      const tier = tierOf(res);
      const t = kind !== 'save' && kind !== 'alt' ? node.tiers : undefined;
      if (t && ((tier === 'critical' && t.critical) || (tier === 'partial' && t.partial) || (tier === 'complication' && t.complication))) {
        const to = t[tier as 'critical' | 'partial' | 'complication']!;
        g = { ...g, stage: { ...g.stage!, tier } };
        g = applyOutcome(g, node, tier, to, extra);
      } else {
        g = { ...g, stage: { ...g.stage!, tier } };
        g = applyOutcome(g, node, res.success ? 'success' : 'failure', res.success ? o.success : o.failure, extra);
      }
      setGame(g);
    },

    takeRecovery: () => {
      const g = get().game;
      if (!g?.stage) return;
      const node = nodeOf(g);
      if (!node.save?.recovery) return;
      setGame({ ...g, stage: { ...g.stage, step: 'recovery', exerciseId: node.save.recovery, level: get().teacher.cefr } });
    },
    acceptCondition: () => {
      let g = get().game;
      if (!g?.stage) return;
      const node = nodeOf(g);
      g = { ...g, recoveryUsed: [...g.recoveryUsed, node.id] };
      if (node.save?.failCondition) g = apply(g, { addConditions: [node.save.failCondition] });
      g = applyOutcome(g, node, 'failure', node.save?.failure, g.stage?.messages ?? []);
      setGame(g);
    },

    continueOutcome: () => {
      const g = get().game;
      if (!g?.stage) return;
      const node = nodeOf(g);
      const k = g.stage.kind;
      let next: string | undefined;
      const key = g.stage.outcomeKey;
      if (node.combat && (key === 'win' || key === 'parley' || key === 'escape' || key === 'lose') ) {
        const c = node.combat;
        next = key === 'win' ? c.win.next : key === 'parley' ? (c.parley ?? c.win).next : key === 'escape' ? (c.escape ?? c.win).next : (c.lose?.next ?? c.alternative.failure.next ?? g.checkpoint);
      } else {
        const o = outcomesFor(node, k);
        if (key === 'critical' || key === 'partial' || key === 'complication') next = node.tiers?.[key]?.next ?? (key === 'critical' ? o.success?.next : o.failure?.next) ?? node.next;
        else next = (key === 'success' ? o.success?.next : o.failure?.next) ?? node.next;
      }
      if (!next) { get().toast('This scene has no exit — ask your teacher to move the story on.', 'bad'); return; }
      if (g.hp <= 0) { set({ fallen: true }); return; }
      get().enterNode(next);
    },

    startCombatOrAlt: () => {
      const g = get().game;
      if (!g?.stage) return;
      const node = nodeOf(g);
      if (!node.combat) return;
      if (!get().teacher.combatEnabled) { get().beginExercise('alt'); return; }
      setGame({ ...g, stage: { ...g.stage, step: 'combat' } });
    },

    finishCombat: (result) => {
      let g = get().game;
      if (!g?.stage) return;
      const node = nodeOf(g);
      const c = node.combat!;
      const enemyXp = 0;
      void enemyXp;
      g = { ...g, combat: null };
      if (result === 'lose') {
        if (!get().game?.combat) return;   // already handled by acknowledgeFall
        g = markDefeat(g, node.id);
        setGame(g);
        set({ fallen: true });
        return;
      }
      if (result === 'win') g = { ...g, combatsWon: [...g.combatsWon, c.enemy] };
      g = { ...g, conditions: g.conditions.filter((x) => x !== 'protected'), clock: g.clock + 1 };
      const o = result === 'win' ? c.win : result === 'parley' ? (c.parley ?? c.win) : (c.escape ?? c.win);
      g = applyOutcome(g, node, result, o);
      setGame(g);
    },

    mutate: (fn) => { const g = get().game; if (g) setGame(fn(JSON.parse(JSON.stringify(g)))); },
    addRoll: (r) => {
      const roll: DiceRoll = { ...r, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: Date.now() };
      const g = get().game;
      if (g) set({ game: { ...g, diceHistory: [...g.diceHistory.slice(-79), roll] } });
      return roll;
    },
    logEvent: (kind, text) => { const g = get().game; if (g) setGame({ ...g, log: [...g.log, { at: Date.now(), kind, text }] }); },

    useItem: (id) => {
      let g = get().game;
      const it = ITEMS[id];
      if (!g || !it) return;
      const can = canUseItem(g, it);
      if (!can.ok) { get().toast(can.reason!, 'bad'); return; }
      const node = nodeOf(g);
      if (it.restOnly && !node.rest) { get().toast(`${it.name} can only be eaten during a rest.`, 'bad'); return; }
      if (it.use.kind === 'heal') {
        const r = rollExpr(it.use.dice);
        get().addRoll({ die: r.sides as DieType, count: r.dice.length, results: r.dice, total: r.total, purpose: it.name });
        g = get().game!;
        const before = g.hp;
        g = consumeItem({ ...g, hp: Math.min(g.maxHp, g.hp + r.total) }, it);
        get().toast(`${it.name}: rolled ${r.dice.join('+')} → +${g.hp - before} HP`, 'good');
      } else if (it.use.kind === 'mana') {
        g = consumeItem({ ...g, mp: Math.min(g.maxMp, g.mp + it.use.amount) }, it);
        get().toast(`${it.name}: +${it.use.amount} MP`, 'good');
      } else if (it.use.kind === 'cure') {
        const list = it.use.conditions;
        const removed = g.conditions.filter((c) => list === 'negative' ? !DEFS.conditions[c]?.beneficial : list.includes(c));
        g = consumeItem({ ...g, conditions: g.conditions.filter((c) => !removed.includes(c)), hp: Math.min(g.maxHp, g.hp + (it.use.heal ? Number(it.use.heal) : 0)) }, it);
        get().toast(`${it.name}: ${removed.length ? `removed ${removed.map((c) => DEFS.conditions[c]?.name ?? c).join(', ')}` : 'you feel better'}`, 'good');
      } else if (it.use.kind === 'condition') {
        const cond = it.use.condition;
        g = consumeItem({ ...g, conditions: [...g.conditions, cond], mp: it.id === 'scroll_of_wisdom' ? Math.min(g.maxMp, g.mp + 1) : g.mp }, it);
        get().toast(`${it.name}: ${DEFS.conditions[cond]?.name ?? cond}`, 'good');
      } else if (it.use.kind === 'inspiration') {
        g = consumeItem({ ...g, inspiration: Math.min(MAX_INSPIRATION, g.inspiration + 1) }, it);
        get().toast(`${it.name}: Inspiration +1`, 'good');
      } else if (it.use.kind === 'hint') { get().toast('Scrolls of learning are used from inside a challenge (Aids button).', 'info'); return;
      } else if (it.use.kind === 'rerollCheck') { get().toast('Use this after a failed check: the reroll button appears on the result.', 'info'); return;
      } else if (it.use.kind === 'revive') { get().toast('Phoenix Essence works on its own if you fall to 0 HP.', 'info'); return;
      } else if (it.slot) { get().equip(id); return;
      } else { get().toast('This item is used during checks, not on its own.', 'info'); return; }
      g.log.push({ at: Date.now(), kind: 'item', text: `Used ${it.name}.` });
      setGame(g);
    },
    equip: (id, slot) => {
      const g = get().game; if (!g) return;
      if (g.combat) { get().toast('You cannot change gear mid-fight.', 'bad'); return; }
      const r = equipItem(g, id, DEFS, slot);
      get().toast(r.message, r.ok ? 'good' : 'bad');
      if (r.ok) { audio.play('equip'); setGame(r.state); }
    },
    unequip: (slot) => {
      const g = get().game; if (!g) return;
      if (g.combat) { get().toast('You cannot change gear mid-fight.', 'bad'); return; }
      const r = unequipItem(g, slot, DEFS);
      get().toast(r.message, r.ok ? 'info' : 'bad');
      if (r.ok) { audio.play('unequip'); setGame(r.state); }
    },
    stashItem: (id, qty = 1) => { const g = get().game; if (!g) return; const r = toStash(g, id, qty, DEFS); get().toast(r.message, r.ok ? 'info' : 'bad'); if (r.ok) setGame(r.state); },
    unstashItem: (id, qty = 1) => { const g = get().game; if (!g) return; const r = fromStash(g, id, qty, DEFS); get().toast(r.message, r.ok ? 'info' : 'bad'); if (r.ok) setGame(r.state); },
    buy: (id, price) => { const g = get().game; if (!g) return; const r = buyItem(g, id, price, DEFS); get().toast(r.message, r.ok ? 'good' : 'bad'); if (r.ok) audio.play('coins'); if (r.ok) setGame({ ...r.state, log: [...r.state.log, { at: Date.now(), kind: 'item', text: r.message }] }); },
    buyFrom: (shop, id, price) => { const g = get().game; if (!g) return; const r = buyItem(g, id, price, DEFS); get().toast(r.message, r.ok ? 'good' : 'bad'); if (r.ok) audio.play('coins'); if (r.ok) setGame({ ...r.state, appliedEffects: [...r.state.appliedEffects, `sold:${shop}:${id}:${r.state.appliedEffects.length}`], log: [...r.state.log, { at: Date.now(), kind: 'item', text: r.message }] }); },
    sell: (id) => { const g = get().game; if (!g) return; const r = sellItem(g, id, DEFS); get().toast(r.message, r.ok ? 'good' : 'bad'); if (r.ok) audio.play('coins'); if (r.ok) setGame({ ...r.state, log: [...r.state.log, { at: Date.now(), kind: 'item', text: r.message }] }); },
    craft: (rid) => {
      const g = get().game; const rec = RECIPES.find((x) => x.id === rid); if (!g || !rec) return;
      const r = craftItem(g, rec, DEFS);
      get().toast(r.message, r.ok ? 'good' : 'bad');
      if (r.ok) audio.play('brew');
      if (r.ok) {
        const serial = (r.state.vars?._crafts ?? 0) + 1;
        const ns = { ...r.state, clock: r.state.clock + 1, vars: { ...r.state.vars, _crafts: serial }, log: [...r.state.log, { at: Date.now(), kind: 'item' as const, text: r.message }] };
        setGame(ns);
        const out = (rec as unknown as { output?: { id: string } | string; result?: string }).output;
        bus.emit([craftEvent(ns, rid, typeof out === 'string' ? out : out?.id ?? (rec as unknown as { result?: string }).result, ITEMS, serial)]);
      }
    },
    markLexiconAssist: () => {
      const g = get().game;
      if (!g?.stage || (g.stage.step !== 'exercise' && g.stage.step !== 'recovery') || g.stage.lexiconAssist) return;
      setGame({ ...g, stage: { ...g.stage, lexiconAssist: true } });
    },
    dropItem: (id) => {
      // never silently delete: dropping moves the item to the stash
      get().stashItem(id, 1);
    },
    dismissLoot: () => set({ lootReveal: null }),
    finishActivity: (won, summary) => {
      let g = get().game;
      if (!g?.stage) return;
      const node = nodeOf(g);
      if (!node.activity) return;
      g = { ...g, log: [...g.log, { at: Date.now(), kind: 'story', text: summary }] };
      g = applyOutcome(g, node, won ? 'success' : 'failure', won ? node.success : node.failure, [summary]);
      setGame(g);
    },
    spendHint: (kind, itemId) => {
      const g = get().game; if (!g) return false;
      if (kind === 'mp') {
        const cost = get().teacher.hintCostMp ?? 1;
        if (g.mp < cost) { get().toast(`A hint costs ${cost} MP.`, 'bad'); return false; }
        setGame({ ...g, mp: g.mp - cost }); return true;
      }
      if (kind === 'item' && itemId) {
        const it = ITEMS[itemId];
        if (!it || !(g.inventory[itemId] > 0)) return false;
        setGame({ ...consumeItem(g, it), log: [...g.log, { at: Date.now(), kind: 'item', text: `Used ${it.name}.` }] }); return true;
      }
      if (kind === 'companion') {
        const k = `companion:${g.nodeId}`;
        if (g.appliedEffects.includes(k)) { get().toast('Your companion has already helped here.', 'info'); return false; }
        setGame({ ...g, appliedEffects: [...g.appliedEffects, k] }); return true;
      }
      return false;
    },
    addHypothesis: (text) => { const g = get().game; if (!g || !text.trim()) return; setGame({ ...g, hypotheses: [...g.hypotheses, { id: `h${Date.now()}`, text: text.trim().slice(0, 300), at: g.clock, status: 'open' }] }); },
    setHypothesis: (id, status) => { const g = get().game; if (!g) return; setGame({ ...g, hypotheses: g.hypotheses.map((h) => (h.id === id ? { ...h, status } : h)) }); },

    shortRest: (review) => {
      let g = get().game;
      if (!g) return;
      const node = nodeOf(g);
      if (node.rest !== 'short' && node.rest !== 'long') return;
      if (g.shortRests[node.id]) { get().toast('You have already rested here.', 'info'); return; }
      const r = rollDice(1, 6);
      const lvl = levelForXp(g.xp);
      const heal = r[0] + lvl;
      get().addRoll({ die: 6, count: 1, results: r, total: heal, purpose: 'Short rest healing (1d6 + level)' });
      g = get().game!;
      g = { ...g, hp: Math.min(g.maxHp, g.hp + heal), mp: Math.min(g.maxMp, g.mp + 2), shortRests: { ...g.shortRests, [node.id]: true }, preparedBonus: review ? 1 : 0 };
      g.log.push({ at: Date.now(), kind: 'story', text: `Short rest: +${heal} HP, +2 MP${review ? '; vocabulary review grants +1 on your next check' : ''}.` });
      get().toast(`Short rest: +${heal} HP, +2 MP${review ? ', Prepared +1' : ''}`, 'good');
      setGame(g);
    },
    doLongRest: () => {
      const g = get().game;
      if (!g) return;
      const node = nodeOf(g);
      if (node.rest !== 'long' || g.shortRests[`${node.id}:long`]) return;
      const r = longRest(g, DEFS);
      r.shortRests = { ...r.shortRests, [`${node.id}:long`]: true };
      setGame(r);
      get().saveManual();
      get().toast('Long rest: HP and MP fully restored. Progress saved.', 'good');
    },

    travel: (locationId) => {
      const g = get().game;
      if (!g) return;
      const loc = adventureOf(g).locations.find((l) => l.id === locationId);
      if (!loc?.sideNode) return;
      if (loc.sideChapter && loc.sideChapter !== g.chapter) { get().toast('That place is behind you now.', 'info'); return; }
      if (!evalCond(loc.sideWhen, g) || (loc.sideDone && g.flags.includes(loc.sideDone))) return;
      const st = g.stage?.step;
      if (st && st !== 'text' && st !== 'outcome') { get().toast('Finish what you are doing first.', 'info'); return; }
      audio.steps(3);
      set({ panel: null, game: { ...g, clock: g.clock + 1 } });
      get().enterNode(loc.sideNode);
    },

    dismissChapterCard: () => set({ chapterCard: null }),
    acknowledgeFall: () => {
      const g = get().game;
      if (!g) return;
      let g2 = g;
      if (g.combat && nodeOf(g).combat) g2 = markDefeat({ ...g, combat: null }, g.nodeId);
      let r = rescue(g2);
      set({ fallen: false });
      const ff = g2.flags.find((f) => f.startsWith('failforward:'));
      const node = ff ? adventureOf(g2).nodes[ff.slice('failforward:'.length)] : undefined;
      if (node?.combat) {
        const c = node.combat;
        const base = c.lose ?? c.alternative.failure;
        const o = { ...base, effects: base.effects ? { ...base.effects, hp: undefined } : undefined };
        r = { ...r, nodeId: node.id, flags: r.flags.filter((f) => f !== ff), stage: { nodeId: node.id, step: 'text', usedItems: [] } };
        r = applyOutcome(r, node, 'lose', o, ['You are not strong enough to win this fight today — but the story does not end here.']);
        setGame(r);
        return;
      }
      setGame(r);
      get().enterNode(r.checkpoint);
    },

    saveManual: () => {
      const g = get().game;
      if (!g) return;
      const cur = readStore();
      writeStore({ ...cur, manual: makeSave(g, get().teacher) });
      persist({ manual: makeSave(g, get().teacher) });
      get().toast('Game saved.', 'good');
    },
    loadManual: () => {
      const cur = readStore();
      if (!cur.manual) { get().toast('No manual save found.', 'bad'); return; }
      set({ game: cur.manual.game, screen: cur.manual.game.ending ? 'ending' : 'game', fallen: false });
      get().toast('Manual save loaded.', 'good');
      persist();
    },
    exportSave: () => {
      const g = get().game;
      return g ? JSON.stringify(makeSave(g, get().teacher), null, 1) : '';
    },
    importSave: (text) => {
      const adv = DEFAULT_ADVENTURE;
      const v = validateSave(text, new Set(Object.keys(adv.nodes)), new Set(Object.keys(ITEMS)));
      if (!v.ok || !v.save) return v.errors;
      set({ game: v.save.game, screen: v.save.game.ending ? 'ending' : 'game', fallen: false, hasSave: true });
      persist();
      get().toast('Save imported.', 'good');
      return [];
    },
    abandon: () => { set({ game: null, hasSave: false, screen: 'title' }); const cur = readStore(); delete cur.autosave; writeStore(cur); },

    gmApply: (effects, note) => {
      let g = get().game;
      if (!g) return;
      g = apply(g, effects);
      g.log.push({ at: Date.now(), kind: 'teacher', text: `Teacher: ${note}` });
      setGame(g);
    },
    gmCheck: (spec, mode, extra, note) => {
      let g = get().game;
      if (!g) return;
      const extraMods: Modifier[] = extra ? [{ label: 'GM situational modifier', value: extra }] : [];
      const b = buildBreakdown({ state: g, spec, defs: DEFS, performance: 0, extraModifiers: extraMods, dcOffset: 0, kind: spec.kind === 'save' ? 'save' : 'ability',
        extraAdvantage: mode === 'advantage' ? ['Granted by the Game Master'] : [], extraDisadvantage: mode === 'disadvantage' ? ['Imposed by the Game Master'] : [] });
      const roll = rollD20(b.mode);
      const res = resolveCheck(b, roll, spec.label ?? 'GM check');
      get().addRoll({ die: 20, count: roll.dice.length, results: roll.dice, kept: roll.keptIndex, total: res.total, purpose: `GM: ${res.label}` });
      g = get().game!;
      g = { ...g, checks: [...g.checks, res], log: [...g.log, { at: Date.now(), kind: 'teacher', text: `GM ${spec.kind === 'save' ? 'saving throw' : 'check'} (${note}): ${roll.dice.join(' & ')} ${b.total >= 0 ? '+' : ''}${b.total} = ${res.total} vs DC ${b.dc} — ${res.success ? 'success' : 'failure'}.` }] };
      setGame(g);
      get().toast(`GM check: ${res.total} vs DC ${b.dc} — ${res.success ? 'success' : 'failure'}`, res.success ? 'good' : 'bad');
    },
    gmResolve: (success) => {
      let g = get().game;
      if (!g?.stage) return;
      const node = nodeOf(g);
      const kind = g.stage.kind ?? (node.save ? 'save' : node.check ? 'check' : node.combat ? 'alt' : 'check');
      const o = outcomesFor(node, kind);
      if (!o.success && !o.failure) { get().toast('Nothing to resolve in this scene.', 'info'); return; }
      g = { ...g, combat: null, stage: { ...g.stage, kind } };
      g.log.push({ at: Date.now(), kind: 'teacher', text: `Teacher resolved “${node.title}” as ${success ? 'success' : 'failure'}.` });
      g = applyOutcome(g, node, success ? 'success' : 'failure', success ? o.success : o.failure, ['(Resolved by the Game Master.)']);
      setGame(g);
    },
    gmResetEncounter: () => {
      const g = get().game;
      if (!g) return;
      const id = g.nodeId;
      setGame({ ...g, combat: null, log: [...g.log, { at: Date.now(), kind: 'teacher', text: 'Teacher reset the current encounter. (Rewards already claimed cannot be claimed twice.)' }] });
      get().enterNode(id);
    },
    assess: (pendingId, points, note) => {
      const g = get().game;
      if (!g) return;
      const p = g.pending.find((x) => x.id === pendingId);
      if (!p) return;
      const score = points.reduce((a, b) => a + b, 0);
      const ng = JSON.parse(JSON.stringify(g)) as GameState;
      const pp = ng.pending.find((x) => x.id === pendingId)!;
      pp.teacherScore = score; pp.teacherNote = note;
      const lr = ng.languageLog.find((r) => `${r.exerciseId}:${r.at}` === pendingId);
      if (lr) {
        lr.assessment = 'teacher'; lr.provisional = false; lr.score = score; lr.accuracy = score / lr.total;
        if (!ng.appliedEffects.includes(`assess:${pendingId}`)) { ng.mastery[lr.ability] += score; ng.appliedEffects.push(`assess:${pendingId}`); }
      }
      ng.log.push({ at: Date.now(), kind: 'teacher', text: `Teacher assessed ${p.exerciseId}: ${score}/${p.rubric.length * 2}${note ? ` — “${note}”` : ''}.` });
      setGame(ng);
    },
    addCustomCharacter: (c) => { set({ customCharacters: [...get().customCharacters.filter((x) => x.id !== c.id), c] }); persist(); },
    removeCustomCharacter: (id) => { set({ customCharacters: get().customCharacters.filter((x) => x.id !== id) }); persist(); },
    updateCharacter: (p) => {
      const g = get().game;
      if (!g) return;
      setGame({ ...g, character: { ...g.character, ...p }, log: [...g.log, { at: Date.now(), kind: 'teacher', text: 'Teacher edited the character sheet.' }] });
    },
    rollFree: (die, count) => {
      const results = rollDice(count, die);
      const total = results.reduce((a, b) => a + b, 0);
      const r: DiceRoll = { id: `${Date.now()}`, at: Date.now(), die, count, results, total, purpose: 'Free roll' };
      const g = get().game;
      if (g) setGame({ ...g, diceHistory: [...g.diceHistory.slice(-79), r] });
      return r;
    },
  };
});

export const allCharacters = (custom: CharacterDef[]) => [...CHARACTERS, ...custom];
export { MAX_INSPIRATION };
