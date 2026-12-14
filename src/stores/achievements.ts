import { create } from 'zustand';
import { ACH_BY_ID, emptyRecord, equipTitle, normalizeRecord, processAll, type AchDef, type AchEvent, type AchRecord, type Notice } from '../engine/achievements';
import { deriveEvents, makeCtx, skillsPresent, type DeriveCtx } from '../engine/achievementEvents';
import { bus } from '../engine/bus';
import { DEFAULT_ADVENTURE, ITEMS } from '../content';
import { useGame } from './game';
import { useLexicon } from './lexicon';
import { LEX_DEFS } from '../engine/lexAchievements';
import { audio } from '../utils/audio';

/** Per-student achievement records, kept apart from adventure saves (they outlive campaigns). */
export const ACH_KEY = 'hollow-crown:achievements:v1';

function load(): Record<string, AchRecord> {
  try {
    const raw = globalThis.localStorage?.getItem(ACH_KEY);
    if (!raw) return {};
    const o = JSON.parse(raw) as { profiles?: Record<string, unknown> };
    return Object.fromEntries(Object.entries(o.profiles ?? {}).map(([k, v]) => [k, normalizeRecord(v)]));
  } catch { return {}; }
}
function save(profiles: Record<string, AchRecord>) {
  try { globalThis.localStorage?.setItem(ACH_KEY, JSON.stringify({ version: 1, profiles })); } catch { /* storage full: progress stays in memory this session */ }
}

export interface QueuedNotice extends Notice { qid: number; preview?: boolean }
let qid = 1;

interface AchState {
  profiles: Record<string, AchRecord>;
  queue: QueuedNotice[];
  current: QueuedNotice | null;
  record(): AchRecord;
  ingest(events: AchEvent[]): void;
  dismiss(): void;
  setTitle(t: string | undefined): void;
  setPrefs(p: Partial<Pick<AchRecord, 'notifications' | 'sounds'>>): void;
  preview(id: string, kind?: 'unlock' | 'progress'): void;
  notifyExternal(def: AchDef): void;
  resetProfile(id: string): void;
}

let ctx: DeriveCtx | null = null;
const env = () => ({ skills: skillsPresent(DEFAULT_ADVENTURE), totalLocations: DEFAULT_ADVENTURE.locations.length });
const DISPLAY_MS = 4600;
let timer: ReturnType<typeof setTimeout> | null = null;

export const useAchievements = create<AchState>((set, get) => {
  const pid = () => useLexicon.getState().activeId;
  const advance = () => {
    if (timer) { clearTimeout(timer); timer = null; }
    const [next, ...rest] = get().queue;
    set({ current: next ?? null, queue: rest });
    if (next) {
      const r = get().record();
      if (r.sounds && !next.preview) audio.play(next.kind === 'unlock' ? (next.achievement.rarity === 'legendary' ? 'coins' : 'pickup') : 'page', { gain: 0.6 });
      timer = setTimeout(() => get().dismiss(), next.achievement.rarity === 'legendary' && next.kind === 'unlock' ? DISPLAY_MS + 800 : DISPLAY_MS);
    }
  };
  const enqueue = (ns: QueuedNotice[]) => {
    if (!ns.length) return;
    set({ queue: [...get().queue, ...ns] });
    if (!get().current) advance();
  };
  return {
    profiles: load(), queue: [], current: null,
    record: () => get().profiles[pid()] ?? emptyRecord(),
    ingest: (events) => {
      if (!events.length) return;
      const id = pid();
      const { record, notices, rewards } = processAll(get().profiles[id] ?? emptyRecord(), events, env());
      const profiles = { ...get().profiles, [id]: record };
      set({ profiles });
      save(profiles);
      // rewards: granted once, recorded together with the unlock; the game key makes a reloaded save unable to repeat it
      for (const a of rewards) {
        if (a.reward?.inspiration) useGame.getState().mutate((g) => {
          const key = `ach:${a.id}`;
          if (g.appliedEffects.includes(key)) return g;
          g.appliedEffects.push(key);
          g.inspiration = Math.min(3, g.inspiration + a.reward!.inspiration!);
          g.log.push({ at: Date.now(), kind: 'system', text: `Achievement reward (${a.name}): +${a.reward!.inspiration} Inspiration.` });
          return g;
        });
      }
      if (record.notifications) enqueue(notices.map((n) => ({ ...n, qid: qid++ })));
    },
    dismiss: () => advance(),
    setTitle: (t) => { const id = pid(); const profiles = { ...get().profiles, [id]: equipTitle(get().record(), t) }; set({ profiles }); save(profiles); },
    setPrefs: (p) => { const id = pid(); const profiles = { ...get().profiles, [id]: { ...get().record(), ...p } }; set({ profiles }); save(profiles); },
    preview: (id, kind = 'unlock') => {
      const a = ACH_BY_ID[id] ?? LEX_DEFS.find((x) => x.id === id);
      if (a) enqueue([{ kind, achievement: a, value: kind === 'progress' ? Math.max(1, Math.round(a.target * 0.6)) : undefined, at: Date.now(), qid: qid++, preview: true }]);
    },
    notifyExternal: (def) => { if (get().record().notifications) enqueue([{ kind: 'unlock', achievement: def, at: Date.now(), qid: qid++ }]); },
    resetProfile: (id) => { const profiles = { ...get().profiles }; delete profiles[id]; set({ profiles }); save(profiles); },
  };
});

/** Wire the engine to gameplay. Called once from main.tsx. */
export function startAchievements() {
  ctx = makeCtx(DEFAULT_ADVENTURE, ITEMS);
  bus.onState((prev, next) => { if (ctx) useAchievements.getState().ingest(deriveEvents(prev, next, ctx)); });
  bus.onEvents((events) => useAchievements.getState().ingest(events));
  // Lexicon achievements unlock inside the Lexicon profile and share the notification queue
  useLexicon.setState({ notify: (a) => { const d = LEX_DEFS.find((x) => x.id === a.id); if (d) useAchievements.getState().notifyExternal(d); } });
}
