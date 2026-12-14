import type { NarrativeOverlay } from '../../../../engine/narrative';
import { N_WORLD_PEOPLE } from './world_people';
import { N_WORLD_LORE } from './world_lore';
import { N_ITEMS } from './items';
import { N_NODES_1 } from './nodes_1';
import { N_NODES_2 } from './nodes_2';
import { N_NODES_3 } from './nodes_3';
import { N_NODES_4 } from './nodes_4';
import { N_NODES_5 } from './nodes_5';
import { N_NODES_6 } from './nodes_6';
import { N_NODES_7 } from './nodes_7';

/** A1–A2 and C1 versions of every narrative slot, keyed by stable path ID ([A1–A2, C1]). The authored text is B1–B2. */
export const NARRATIVE: NarrativeOverlay = {
  ...N_WORLD_PEOPLE, ...N_WORLD_LORE, ...N_ITEMS,
  ...N_NODES_1, ...N_NODES_2, ...N_NODES_3, ...N_NODES_4, ...N_NODES_5, ...N_NODES_6, ...N_NODES_7,
};
