import type { GameState, SaveFile, TeacherConfig } from '../types';
import { SCHEMA_VERSION } from './state';
import { normalizeLevel } from './levels';

export function makeSave(game: GameState, teacher?: TeacherConfig): SaveFile {
  return { format: 'hollow-crown-save', schema: SCHEMA_VERSION, savedAt: Date.now(), game, teacher };
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isNum = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
const isStrArr = (x: unknown) => Array.isArray(x) && x.every((v) => typeof v === 'string');

/** Migrates older schema versions forward. Add a case per schema bump. */
export function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  const g = { ...raw };
  // schema 0 → 1: fields added in 1.0
  if (!isNum(g.schema) || (g.schema as number) < 1) {
    g.shortRests ??= {};
    g.preparedBonus ??= 0;
    g.chapterSummariesSeen ??= [];
    g.recoveryUsed ??= [];
    g.schema = 1;
  }
  // schema 1 → 2: world clock, memory, reputation, slots, stash, loot log …
  if ((g.schema as number) < 2) {
    g.clock ??= 18 + Math.max(0, ((g.chapter as number) ?? 1) - 1) * 24;
    g.reputation ??= {};
    g.memory ??= [];
    g.revelations ??= [];
    g.rumours ??= [];
    g.hypotheses ??= [];
    g.stash ??= {};
    g.lootLog ??= [];
    g.encounterSeen ??= {};
    g.combo ??= 0;
    g.hintTokens ??= 0;
    g.attempts ??= {};
    if (!isObj(g.slots)) {
      // v1 had a flat equipped list: place what we can into slots
      const slots: Record<string, string> = {};
      const v1Slot: Record<string, string> = { warden_mail: 'armour', silver_tongue_ring: 'accessory', echo_stone: 'accessory', quill_of_clarity: 'accessory' };
      for (const id of isStrArr(g.equipped) ? (g.equipped as string[]) : []) {
        const sl = v1Slot[id];
        if (sl === 'armour' && !slots.armour) slots.armour = id;
        else if (sl === 'accessory') { if (!slots.accessory1) slots.accessory1 = id; else if (!slots.accessory2) slots.accessory2 = id; }
      }
      g.slots = slots;
      g.equipped = Object.values(slots);
    }
    g.schema = 2;
  }
  // schema 2 → 3: the story was rewritten (v2.1). Story positions, clues and quest ids of the old
  // adventure no longer exist, so the save is moved to the start of the same chapter of the new
  // story. Character, level, XP, gold, items, stash and the whole language record are kept.
  if ((g.schema as number) < 3) {
    g.vars ??= {};
    g.promises ??= [];
    const ch = Math.min(5, Math.max(1, (g.chapter as number) ?? 1));
    const start = STORY_STARTS[ch];
    if (!g.ending) {   // every unfinished schema-2 save belongs to the old story; finished ones stay as archived reports
      g.nodeId = start;
      g.checkpoint = start;
      g.stage = undefined;
      g.returnTo = undefined;
      g.combat = null;
      g.objectivesActive = [];
      g.objectivesDone = [];
      g.clues = [];
      g.documents = [];
      g.rumours = [];
      g.revelations = [];
      g.flags = ['migrated_v3'];
      g.memory = [];
      g.reputation = {};
      g.trust = {};
      g.npcsMet = [];
      g.clock = Math.max(18, ((g.clock as number) ?? 18));
      const log = Array.isArray(g.log) ? (g.log as unknown[]) : [];
      g.log = [...log, { at: Date.now(), kind: 'system', text: `This save was made before the story was rewritten. Your character, items and learning record are kept; the story continues from the start of chapter ${ch} of the new version.` }];
    }
    g.schema = 3;
  }
  return g;
}

/** First scene of each chapter of the current story (used by the 2 → 3 migration). */
export const STORY_STARTS: Record<number, string> = { 1: 'bh_arrival', 2: 'c2_road_choice', 3: 'c3_bridge', 4: 'c4_gate', 5: 'c5_dawn' };

export interface ValidationResult { ok: boolean; errors: string[]; save?: SaveFile }

/**
 * Validates an imported save. Rejects anything structurally wrong and clamps
 * numbers into legal ranges so a hand-edited file can't break the game.
 */
export function validateSave(input: unknown, knownNodes?: Set<string>, knownItems?: Set<string>): ValidationResult {
  const errors: string[] = [];
  let parsed = input;
  if (typeof input === 'string') {
    try { parsed = JSON.parse(input); } catch { return { ok: false, errors: ['The file is not valid JSON.'] }; }
  }
  if (!isObj(parsed)) return { ok: false, errors: ['Save data must be an object.'] };
  if (parsed.format !== 'hollow-crown-save') errors.push('Not a Hollow Crown save file.');
  if (!isNum(parsed.schema) || (parsed.schema as number) > SCHEMA_VERSION) errors.push('Unsupported save version.');
  if (!isObj(parsed.game)) { errors.push('Missing game state.'); return { ok: false, errors }; }
  const g = migrate(parsed.game);

  for (const k of ['hp', 'maxHp', 'mp', 'maxMp', 'xp', 'gold', 'inspiration']) if (!isNum(g[k])) errors.push(`Field “${k}” must be a number.`);
  for (const k of ['flags', 'visitedNodes', 'appliedEffects', 'clues', 'documents', 'conditions', 'equipped']) if (!isStrArr(g[k])) errors.push(`Field “${k}” must be a list of text.`);
  if (typeof g.nodeId !== 'string') errors.push('Missing current scene.');
  else if (knownNodes && !knownNodes.has(g.nodeId)) errors.push(`Unknown scene “${g.nodeId}”.`);
  if (!isObj(g.character) || !isObj((g.character as Record<string, unknown>).abilities)) errors.push('Missing character.');
  if (!isObj(g.inventory)) errors.push('Missing inventory.');
  else {
    for (const [id, q] of Object.entries(g.inventory as Record<string, unknown>)) {
      if (!isNum(q) || (q as number) < 0) errors.push(`Bad quantity for item “${id}”.`);
      if (knownItems && !knownItems.has(id)) errors.push(`Unknown item “${id}”.`);
    }
  }
  if (errors.length) return { ok: false, errors };

  const game = g as unknown as GameState;
  game.maxHp = Math.max(1, Math.round(game.maxHp));
  game.hp = Math.min(game.maxHp, Math.max(0, Math.round(game.hp)));
  game.maxMp = Math.max(0, Math.round(game.maxMp));
  game.mp = Math.min(game.maxMp, Math.max(0, Math.round(game.mp)));
  game.inspiration = Math.min(3, Math.max(0, Math.round(game.inspiration)));
  game.gold = Math.max(0, Math.round(game.gold));
  game.xp = Math.max(0, Math.round(game.xp));
  // de-duplicate reward keys so restored saves cannot double-claim
  game.appliedEffects = [...new Set(game.appliedEffects)];
  return { ok: true, errors: [], save: { format: 'hollow-crown-save', schema: SCHEMA_VERSION, savedAt: isNum(parsed.savedAt) ? (parsed.savedAt as number) : Date.now(), game, teacher: isObj(parsed.teacher) ? ({ ...(parsed.teacher as unknown as TeacherConfig), cefr: normalizeLevel((parsed.teacher as Record<string, unknown>).cefr) }) : undefined } };
}

// ── localStorage helpers (may be unavailable — always guarded) ──
const KEY = 'hollow-crown:v1';
export interface Store { autosave?: SaveFile; manual?: SaveFile; completed: SaveFile[]; teacher?: TeacherConfig; settings?: unknown }

export function readStore(): Store {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return { completed: [] };
    const s = JSON.parse(raw) as Store;
    // saves in the browser are migrated on load too, not only imported files
    const up = (f?: SaveFile): SaveFile | undefined => (f?.game ? { ...f, schema: SCHEMA_VERSION, game: migrate(f.game as unknown as Record<string, unknown>) as unknown as GameState } : f);
    return { ...s, autosave: up(s.autosave), manual: up(s.manual), completed: (s.completed ?? []).map((c) => up(c)!) };
  } catch { return { completed: [] }; }
}

export function writeStore(s: Store): boolean {
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
