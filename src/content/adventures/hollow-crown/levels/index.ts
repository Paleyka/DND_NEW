import type { ExerciseDef } from '../../../../types';
import type { LevelMap } from './ex_ch1';
import { LV_EX_CH1 } from './ex_ch1';
import { LV_EX_LATER } from './ex_later';
import { LV_MG_CH1 } from './mg_ch1';
import { LV_MG_LATER } from './mg_later';

export const LEVEL_MAPS: LevelMap[] = [LV_EX_CH1, LV_EX_LATER, LV_MG_CH1, LV_MG_LATER];

/** Attaches the A1–A2 and C1 versions to each challenge (same id, shared rewards). */
export function withLevels(list: ExerciseDef[]): ExerciseDef[] {
  const all: LevelMap = Object.assign({}, ...LEVEL_MAPS);
  const ids = new Set(list.map((e) => e.id));
  for (const id of Object.keys(all)) if (!ids.has(id)) throw new Error(`Level versions for unknown challenge ${id}`);
  return list.map((e) => (all[e.id] ? { ...e, variants: { ...(e.variants ?? {}), 'A1-A2': all[e.id]['A1-A2'], C1: all[e.id].C1 } } : e));
}
