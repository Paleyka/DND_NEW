import type { SceneNode } from '../../../../types';

/**
 * TEMPORARY (work in progress): Chapters II–V are being rewritten to the narrative bible.
 * These nodes keep the save-migration start ids (engine/save.ts STORY_STARTS) valid and let a
 * Chapter I playthrough end cleanly. They will be replaced by chapters/ch2.ts … ch5.ts.
 */
export const LATER_STUB: SceneNode[] = [
  { id: 'c2_road_choice', chapter: 2, location: 'crossroads', scene: 'woods', title: 'The North Crossroads', checkpoint: true,
    text: [
      'Three roads leave the crossroads: the King’s Road, the Whispering Woods and the Forgotten Pass. Which of them you can take depends on how you left Blackhollow.',
      '(Work in progress: Chapters II–V are being rewritten. This preview ends with Chapter I.)',
    ],
    choices: [
      { id: 'kings', label: 'The King’s Road', intent: 'Patrols, papers and a family about to be separated', when: { anyOf: [{ flag: 'route_kings' }, { flag: 'migrated_v3' }] }, next: 'c2_preview_end' },
      { id: 'woods', label: 'The Whispering Woods', intent: 'The Uncounted settlement of Hollowmere', when: { allOf: [{ notFlag: 'escorted' }, { anyOf: [{ flag: 'route_woods' }, { flag: 'elara_route' }, { flag: 'refuge_route_known' }, { flag: 'knows_refuge_sign' }, { flag: 'migrated_v3' }] }] }, next: 'c2_preview_end' },
      { id: 'pass', label: 'The Forgotten Pass', intent: 'An observatory and the original crown blueprints', when: { allOf: [{ notFlag: 'escorted' }, { anyOf: [{ flag: 'route_pass' }, { flag: 'well_tunnel' }, { flag: 'mara_contact_known' }, { flag: 'migrated_v3' }] }] }, next: 'c2_preview_end' },
    ] },
  { id: 'c2_preview_end', chapter: 2, location: 'crossroads', scene: 'dawn', title: 'To Be Continued', ending: 'preview_end', text: ['The road goes on. Chapters II–V are being rewritten.'] },
  { id: 'c3_bridge', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'The North Bridge', checkpoint: true, text: ['(Work in progress.)'], next: 'c2_preview_end' },
  { id: 'c4_gate', chapter: 4, location: 'ashenmoor', scene: 'castle', title: 'The Capital Gate', checkpoint: true, text: ['(Work in progress.)'], next: 'c2_preview_end' },
  { id: 'c5_dawn', chapter: 5, location: 'hall_of_witnesses', scene: 'dawn', title: 'Dawn of the Fifth Day', checkpoint: true, text: ['(Work in progress.)'], next: 'c2_preview_end' },
];
