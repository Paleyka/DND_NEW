import { create } from 'zustand';
import {
  addEntry, checkAchievements, completeRevisionSession, countLookup, createProfile, fromBackup, removeEntry, review, setStatus, toBackup, touch, updateEntry,
  type AddInput, type AddResult, type LexAchievement, type LexEntry, type LexPrefs, type LexProfile, type LexStatus,
} from '../engine/lexicon';
import { audio } from '../utils/audio';
import { bus } from '../engine/bus';

/**
 * Student vocabulary lives apart from the adventure save: it survives new campaigns, character
 * changes, level changes and finished adventures, and each student profile has its own book.
 */
export const LEX_KEY = 'hollow-crown:lexicon:v1';

export type LexTab = 'translate' | 'vocab' | 'learned' | 'revision';
export interface LexOrigin { text: string; context?: string; chapter?: number; location?: string }

interface Persisted { activeId: string; profiles: Record<string, LexProfile> }

function load(): Persisted {
  try {
    const raw = globalThis.localStorage?.getItem(LEX_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Persisted;
      const profiles: Record<string, LexProfile> = {};
      for (const [id, v] of Object.entries(p.profiles ?? {})) { const r = fromBackup({ format: 'hollow-crown-lexicon', version: 1, exportedAt: 0, profile: v }); if (r.ok) profiles[id] = { ...r.profile, id }; }
      const ids = Object.keys(profiles);
      if (ids.length) return { activeId: profiles[p.activeId] ? p.activeId : ids[0], profiles };
    }
  } catch { /* unreadable storage: start a fresh book */ }
  const first = createProfile('Student');
  return { activeId: first.id, profiles: { [first.id]: first } };
}

function save(s: Persisted) {
  try { globalThis.localStorage?.setItem(LEX_KEY, JSON.stringify({ activeId: s.activeId, profiles: s.profiles })); } catch { /* storage full or blocked: the book stays in memory */ }
}

interface LexState extends Persisted {
  open: boolean;
  tab: LexTab;
  origin: LexOrigin | null;        // text sent from the game (selection → "View in Dictionary")
  highlight: string | null;        // entry id just written (ink animation)
  sessionUsed: boolean;
  notify: ((a: LexAchievement) => void) | null;
  active(): LexProfile;
  openBook(tab?: LexTab, origin?: LexOrigin | null): void;
  closeBook(): void;
  setTab(t: LexTab): void;
  setPrefs(p: Partial<LexPrefs>): void;
  add(inp: AddInput): AddResult;
  lookedUp(term: string): void;
  edit(id: string, patch: Parameters<typeof updateEntry>[2]): void;
  remove(id: string): void;
  status(id: string, s: LexStatus, by: 'student' | 'teacher', learnedRequiresRevision: boolean): boolean;
  answer(id: string, correct: boolean): void;
  finishSession(distinct: number): void;
  newProfile(name: string): void;
  switchProfile(id: string): void;
  renameProfile(id: string, name: string): void;
  deleteProfile(id: string): void;
  importBackup(raw: unknown, mode: 'new' | 'replace'): { ok: boolean; message: string };
  backup(): string;
}

export const useLexicon = create<LexState>((set, get) => {
  const init = load();
  /** Replace the active profile, unlock achievements, persist. */
  const commit = (p: LexProfile) => {
    const { profile, unlocked } = checkAchievements(p);
    const profiles = { ...get().profiles, [profile.id]: profile };
    set({ profiles });
    save({ activeId: get().activeId, profiles });
    for (const a of unlocked) get().notify?.(a);
  };
  const sfx = (kind: 'page' | 'write' | 'seal') => {
    const pr = get().active().prefs;
    if (!pr.sounds) return;
    if (kind === 'page') audio.page();
    else audio.play(kind === 'seal' ? 'pickup' : 'rustle', { gain: 0.6 });
  };
  return {
    ...init, open: false, tab: 'translate', origin: null, highlight: null, sessionUsed: false, notify: null,
    active: () => get().profiles[get().activeId],
    openBook: (tab, origin) => {
      if (!get().open) { sfx('page'); audio.play('bookOpen'); }
      // opening the book is study time: count separate study sessions (a 2-hour break starts a new one)
      if (!get().sessionUsed) { set({ sessionUsed: true }); commit(touch(get().active())); }
      set({ open: true, tab: tab ?? get().tab, origin: origin === undefined ? get().origin : origin });
    },
    closeBook: () => { if (get().open) audio.play('bookClose'); set({ open: false, origin: null }); },
    setTab: (t) => { if (t !== get().tab) sfx('page'); set({ tab: t }); },
    setPrefs: (p) => commit({ ...get().active(), prefs: { ...get().active().prefs, ...p } }),
    add: (inp) => {
      const r = addEntry(get().active(), inp);
      commit(r.profile);
      if (r.created) { set({ highlight: r.entry.id }); sfx('write'); setTimeout(() => { if (get().highlight === r.entry.id) set({ highlight: null }); }, 2400); }
      return r;
    },
    lookedUp: (term) => commit(countLookup(get().active(), term)),
    edit: (id, patch) => commit(updateEntry(get().active(), id, patch)),
    remove: (id) => commit(removeEntry(get().active(), id)),
    status: (id, s, by, learnedRequiresRevision) => {
      const p = setStatus(get().active(), id, s, by, { learnedRequiresRevision });
      if (!p) return false;
      commit(p);
      if (s === 'learned') sfx('seal');
      return true;
    },
    answer: (id, correct) => {
      const before = get().active().entries.find((e) => e.id === id);
      const now = Date.now();
      commit(review(get().active(), id, correct, now));
      // a word once got wrong, now recalled at its spaced-repetition time = a corrected mistake (counted once per word)
      if (before && correct && before.srs.wrong > 0 && before.srs.due <= now) {
        bus.emit([{ id: `lexfix:${get().activeId}:${before.termKey}`, type: 'MISTAKE_CORRECTED', at: now, key: `lex:${before.termKey}`, skill: 'VOC' }]);
      }
    },
    finishSession: (distinct) => commit(completeRevisionSession(get().active(), distinct)),
    newProfile: (name) => {
      const p = createProfile(name);
      const profiles = { ...get().profiles, [p.id]: p };
      set({ profiles, activeId: p.id, sessionUsed: false });
      save({ activeId: p.id, profiles });
    },
    switchProfile: (id) => { if (!get().profiles[id]) return; set({ activeId: id, sessionUsed: false }); save({ activeId: id, profiles: get().profiles }); },
    renameProfile: (id, name) => { const p = get().profiles[id]; if (p && name.trim()) { const profiles = { ...get().profiles, [id]: { ...p, name: name.trim().slice(0, 60) } }; set({ profiles }); save({ activeId: get().activeId, profiles }); } },
    deleteProfile: (id) => {
      const rest = { ...get().profiles }; delete rest[id];
      if (!Object.keys(rest).length) { const p = createProfile('Student'); rest[p.id] = p; }
      const activeId = rest[get().activeId] ? get().activeId : Object.keys(rest)[0];
      set({ profiles: rest, activeId }); save({ activeId, profiles: rest });
    },
    importBackup: (raw, mode) => {
      const r = fromBackup(raw);
      if (!r.ok) return { ok: false, message: r.error };
      let p = r.profile;
      if (mode === 'new' || !get().profiles[get().activeId]) p = { ...p, id: get().profiles[p.id] ? `${p.id}_${Date.now().toString(36)}` : p.id };
      else p = { ...p, id: get().activeId, name: get().active().name };
      const profiles = { ...get().profiles, [p.id]: p };
      set({ profiles, activeId: p.id }); save({ activeId: p.id, profiles });
      return { ok: true, message: `${p.entries.length} entries imported for ${p.name}.` };
    },
    backup: () => JSON.stringify(toBackup(get().active()), null, 1),
  };
});

export type { LexEntry };
