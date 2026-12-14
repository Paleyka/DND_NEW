import type { GameState } from '../types';
import type { AchEvent } from './achievements';

/**
 * The one channel between gameplay and the achievement system. The game store reports every
 * state change (and a few explicit actions); listeners turn them into progress. Keeps the stores
 * free of import cycles.
 */
type StateListener = (prev: GameState | null, next: GameState) => void;
type EventListener = (events: AchEvent[]) => void;

const stateListeners: StateListener[] = [];
const eventListeners: EventListener[] = [];

export const bus = {
  onState(l: StateListener) { stateListeners.push(l); return () => { const i = stateListeners.indexOf(l); if (i >= 0) stateListeners.splice(i, 1); }; },
  onEvents(l: EventListener) { eventListeners.push(l); return () => { const i = eventListeners.indexOf(l); if (i >= 0) eventListeners.splice(i, 1); }; },
  state(prev: GameState | null, next: GameState) { for (const l of stateListeners) { try { l(prev, next); } catch (e) { console.error('achievement listener', e); } } },
  emit(events: AchEvent[]) { if (!events.length) return; for (const l of eventListeners) { try { l(events); } catch (e) { console.error('achievement listener', e); } } },
};
