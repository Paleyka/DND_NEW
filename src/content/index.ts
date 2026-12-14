import { HOLLOW_CROWN } from './adventures/hollow-crown';
import { CHARACTERS } from './characters';
import { ITEMS } from './items';
import { SPELLS } from './spells';
import { ENEMIES } from './enemies';
import { CONDITIONS } from './conditions';
import type { Adventure } from '../types';
import { RECIPES } from './items';
import { registerNarrative } from '../engine/narrative';
import { NARRATIVE } from './adventures/hollow-crown/narrative';
import type { Defs } from '../engine/checks';

/** Registry of every adventure the app offers. Add new adventures here. */
export const ADVENTURES: Record<string, Adventure> = { [HOLLOW_CROWN.id]: HOLLOW_CROWN };
export const DEFAULT_ADVENTURE = HOLLOW_CROWN;

export const DEFS: Defs = { items: ITEMS, conditions: CONDITIONS };
export { CHARACTERS, ITEMS, SPELLS, ENEMIES, CONDITIONS };

/** Narrative slots for the level layer (engine/narrative.ts). Exercises and documents are levelled separately. */
registerNarrative({ adventure: HOLLOW_CROWN, characters: CHARACTERS, spells: SPELLS, enemies: ENEMIES, conditions: CONDITIONS, recipes: RECIPES }, NARRATIVE);
