import type { ExerciseDef } from '../../../types';
import { MG_CH1 } from './mg_ch1';
import { MG_LATER } from './mg_later';

/** Word list for the Word Ladder (every step must be one of these). */
export const LADDER_WORDS = new Set(('lost host hose home most mist list last lose love live hope rope rose hole hold cold cord card ward warm word wore more mare care core bore bone cone done dome come came game gate hate have hive five fine line lane land hand band bend bead read road load lord lore sore sort soft loft left lift gift hint mint mind wind wand want went west best bust must mast past post port part pass mass moss loss less lens lent tent test rest nest next text lest hoe host lore bell ball tall tale tile tide time tame dark dart cart care bark lark lurk dusk husk tusk dust gust oust ' +
  'dawn down town torn worn horn corn born barn darn yarn warn ward wars bars bats bits bite kite site sire fire hire here hare harm farm form fort foot soot shot shut shun sun mine wild wile').split(/\s+/).filter(Boolean));


export const MINIGAMES: ExerciseDef[] = [...MG_CH1, ...MG_LATER];
