import type { CharacterDef } from '../../types';

/**
 * Playable roster (v2). Portraits were supplied by the project owner
 * (public/assets/characters). Names and backgrounds are original.
 * Each character has a dialogue tag that opens their own approaches:
 *   ranger · envoy · warden · rogue · scholar · cartographer
 * More characters can be added here or from the Teacher panel (JSON).
 */
const P = (id: string) => `assets/characters/${id}.webp`;

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'wren-halloway', name: 'Wren Halloway', race: 'Elf', portrait: P('elf-ranger'), portraitFocus: '50% 18%', portraitTint: '#3d6b5a',
    characterClass: 'Pathfinder (ranger)', playstyle: 'Notices what others miss: tracks, sounds, lies in the landscape.',
    biography: 'Wren grew up on the edge of the Whispering Woods and has spent a century learning which paths are honest. She hears the forest voice more clearly than anyone — which is exactly why she does not trust it.',
    hp: 30, mp: 10, ac: 14,
    abilities: { READ: 11, LIST: 16, INF: 15, VOC: 11, GRM: 10, UND: 14, WRT: 10, SPK: 11 },
    proficiencies: ['LIST', 'INF', 'UND'],
    specialAbilities: [
      { name: 'Trackless Step', description: 'Unique approaches: reading tracks in Blackhollow, climbing the castle rock.' },
      { name: 'Keen Ears', description: 'Proficient in Listening — the best start for audio challenges.' },
    ],
    startingItems: [{ id: 'travellers_leather', qty: 1 }, { id: 'potion_restoration', qty: 2 }, { id: 'rations', qty: 2 }, { id: 'antidote', qty: 1 }],
    spells: ['echo_of_the_past', 'eye_of_the_seeker', 'rune_of_restoration', 'word_of_embers'],
    startingGold: 15, startingInspiration: 1, dialogueTags: ['ranger'], weaponDie: 8,
  },
  {
    id: 'rowan-merriweather', name: 'Lucan Merriweather', race: 'Human', portrait: P('bard'), portraitFocus: '50% 20%', portraitTint: '#A83224',
    characterClass: 'Silvertongue (bard-envoy)', playstyle: 'Talks first, fights last. Strong in Speaking and Inference.',
    biography: 'A travelling singer who has talked his way out of three prisons and into two royal courts. Lucan hears every lie in a room, tells a few of his own, and has never once been on time.',
    hp: 28, mp: 12, ac: 13,
    abilities: { READ: 11, LIST: 15, INF: 14, VOC: 12, GRM: 10, UND: 12, WRT: 10, SPK: 16 },
    proficiencies: ['SPK', 'LIST', 'INF'],
    specialAbilities: [
      { name: 'Read the Room', description: 'Unique dialogue options, such as charming the grey-cloaked spy at the inn.' },
      { name: 'Friendly Face', description: 'Starts with +1 trust with every villager in Blackhollow.' },
    ],
    startingItems: [{ id: 'silver_tongue_ring', qty: 1 }, { id: 'potion_restoration', qty: 2 }, { id: 'rations', qty: 2 }, { id: 'potion_of_fluency', qty: 1 }],
    spells: ['veil_of_meaning', 'echo_of_the_past', 'voice_of_silver', 'word_of_embers', 'rune_of_restoration'],
    startingGold: 30, startingInspiration: 1, dialogueTags: ['envoy'], weaponDie: 6,
  },
  {
    id: 'garrick-thorne', name: 'Ser Brannoc Thorne', race: 'Human', portrait: P('knight'), portraitFocus: '50% 16%', portraitTint: '#77766F',
    characterClass: 'Oathwarden (knight-scribe)', playstyle: 'Hard to hurt, hard to fool. Strong in Understanding, Writing and Grammar.',
    biography: 'A knight of a minor house who keeps a careful written record of every promise made to him. Slow to speak, hard to move, impossible to fool twice. He has heard of a knight who never sleeps on a bridge, and would like a word.',
    hp: 36, mp: 8, ac: 15,
    abilities: { READ: 12, LIST: 12, INF: 10, VOC: 11, GRM: 13, UND: 15, WRT: 14, SPK: 12 },
    proficiencies: ['UND', 'WRT', 'GRM'],
    specialAbilities: [
      { name: 'Steadfast', description: 'A sturdier body: highest HP and armour class.' },
      { name: 'Word of Record', description: 'Unique options when oaths, contracts and records are at stake.' },
    ],
    startingItems: [{ id: 'warden_mail', qty: 1 }, { id: 'iron_longsword', qty: 1 }, { id: 'potion_restoration', qty: 3 }, { id: 'rations', qty: 2 }],
    spells: ['shield_of_syntax', 'rune_of_restoration', 'inkbound_pact', 'flame_of_syntax'],
    startingGold: 20, startingInspiration: 1, dialogueTags: ['warden'], weaponDie: 8,
  },
  {
    id: 'kit-marrow', name: 'Kit Marrow', race: 'Human', portrait: P('moon-rogue'), portraitFocus: '50% 20%', portraitTint: '#3a3048',
    characterClass: 'Moonblade (rogue)', playstyle: 'Locks, rooftops and second chances. Strong in Inference and Vocabulary.',
    biography: 'Kit was raised by a guild of honest thieves — they stole only lies, they said. Quick-handed and quicker-tongued, Kit carries a moon-silver knife and a list of people who owe favours.',
    hp: 27, mp: 10, ac: 14,
    abilities: { READ: 12, LIST: 13, INF: 16, VOC: 14, GRM: 10, UND: 11, WRT: 10, SPK: 13 },
    proficiencies: ['INF', 'VOC', 'SPK'],
    specialAbilities: [
      { name: 'Light Fingers', description: 'Unique approaches: the inn cellar, climbing the castle rock.' },
      { name: 'Second Chances', description: 'Starts with a Scroll of Second Chances and a spare satchel.' },
    ],
    startingItems: [{ id: 'worn_satchel', qty: 1 }, { id: 'scroll_of_second_chances', qty: 1 }, { id: 'potion_restoration', qty: 2 }, { id: 'rations', qty: 1 }],
    spells: ['veil_of_meaning', 'eye_of_the_seeker', 'word_of_embers'],
    startingGold: 25, startingInspiration: 2, dialogueTags: ['rogue'], weaponDie: 6,
  },
  {
    id: 'isolde-penmarrow', name: 'Isolde Penmarrow', race: 'Human', portrait: P('star-scholar'), portraitFocus: '50% 18%', portraitTint: '#23454A',
    characterClass: 'Lorekeeper (scholar-mage)', playstyle: 'Reads everything. Strong in Reading, Vocabulary and Grammar; most mana.',
    biography: 'A former archive clerk who left the capital with a satchel of half-translated star charts. Reads faster than she speaks, and trusts ink more than people — which, in Ashenmoor, may be exactly backwards.',
    hp: 26, mp: 16, ac: 12,
    abilities: { READ: 16, LIST: 10, INF: 13, VOC: 15, GRM: 14, UND: 12, WRT: 12, SPK: 8 },
    proficiencies: ['READ', 'VOC', 'GRM'],
    specialAbilities: [
      { name: 'Margin Notes', description: 'Glossary hints are always available to you, even when a teacher hides them.' },
      { name: 'Archivist’s Eye', description: 'Unique approaches when old documents and archives are involved.' },
    ],
    startingItems: [{ id: 'scholars_lantern', qty: 1 }, { id: 'quill_of_clarity', qty: 1 }, { id: 'scholars_robe', qty: 1 }, { id: 'potion_restoration', qty: 2 }, { id: 'rations', qty: 2 }],
    spells: ['word_of_embers', 'flame_of_syntax', 'shield_of_syntax', 'eye_of_the_seeker', 'rune_of_restoration', 'inkbound_pact'],
    startingGold: 15, startingInspiration: 1, dialogueTags: ['scholar'], weaponDie: 6,
  },
  {
    id: 'ada-fairweather', name: 'Ada Fairweather', race: 'Human', portrait: P('cartographer'), portraitFocus: '50% 18%', portraitTint: '#8a6b4a',
    characterClass: 'Cartographer (explorer)', playstyle: 'Plans routes, saves time, sees hidden paths. Balanced and careful.',
    biography: 'Ada maps places that do not want to be mapped. Her brass compass brooch was her mother’s; it points, she swears, at whoever most wants to be understood. She came to Blackhollow because the woods on her map moved.',
    hp: 29, mp: 12, ac: 13,
    abilities: { READ: 14, LIST: 12, INF: 13, VOC: 12, GRM: 11, UND: 15, WRT: 13, SPK: 11 },
    proficiencies: ['UND', 'READ', 'WRT'],
    specialAbilities: [
      { name: 'Surveyor', description: 'Unique approaches: copying old maps, reading the archive index.' },
      { name: 'Compass of Understanding', description: 'Journeys take an hour less; +1 to Understanding.' },
    ],
    startingItems: [{ id: 'compass_of_understanding', qty: 1 }, { id: 'travellers_leather', qty: 1 }, { id: 'potion_restoration', qty: 2 }, { id: 'rations', qty: 2 }, { id: 'blank_parchment', qty: 2 }],
    spells: ['eye_of_the_seeker', 'echo_of_the_past', 'rune_of_restoration', 'inkbound_pact'],
    startingGold: 20, startingInspiration: 1, dialogueTags: ['cartographer'], weaponDie: 6,
  },
];
