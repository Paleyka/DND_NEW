import type { SceneNode } from '../../../../types';

export const CH2: SceneNode[] = [
  {
    id: 'c2_start', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'The Whispering Woods', checkpoint: true,
    text: [
      'The Whispering Woods do not whisper in the morning. They wait. The oaks are older than the kingdom, grey with moss, and someone has carved words into six of them along the edge of the path — deep, careful letters that have been cut again and again over many years.',
      'They are warnings. You are almost sure they are warnings.',
    ],
    onEnter: { location: 'whispering_woods' },
    exercise: 'c2_vocab',
    check: { ability: 'VOC', dc: 12, label: 'Vocabulary check — decode the carved warnings' },
    success: {
      text: ['The six warnings make sense together: do not follow the lanterns; the moon is waning and so is the voice; the abandoned road by the river is the honest one.', 'You now know how to read the forest’s signs.'],
      effects: { setFlags: ['read_signs'], xp: 25 },
      next: 'c2_warnings',
    },
    failure: {
      text: ['Some of the words are strange to you. You understand enough to feel uneasy, but not enough to feel sure.'],
      effects: { setFlags: ['misread_signs'], xp: 10 },
      next: 'c2_warnings',
    },
  },
  {
    id: 'c2_warnings', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'Two Warnings',
    text: ['Where the path splits in two, there are two more messages. One is new: red paint on a fresh board, nailed to a birch. The other is old: carved into an oak, almost lost under the moss.'],
    exercise: 'c2_warnings',
    check: { ability: 'READ', dc: 13, label: 'Reading check — weigh the two warnings' },
    success: {
      text: ['The painted sign is friendly, urgent and anonymous — everything a trap would be. The carving asks you for nothing. You trust the carving.'],
      effects: { clues: ['warning_true'], setFlags: ['trusts_carving'], xp: 25 },
      next: 'c2_voice',
    },
    failure: {
      text: ['Both messages sound reasonable. Both sound sure of themselves. You stand at the fork for a long time.'],
      effects: { xp: 10 },
      next: 'c2_voice',
    },
  },
  {
    id: 'c2_voice', chapter: 2, location: 'whispering_woods', scene: 'woods_voice', title: 'The Voice in the Leaves', speaker: 'voice',
    text: ['The wind drops. Every leaf in the forest goes still at once. Then the voice comes — from above, from behind, from inside your own ear — warm and kind and very, very patient.'],
    onEnter: { meet: ['voice'] },
    exercise: 'c2_voice',
    check: { ability: 'INF', dc: 12, label: 'Inferencing check — see through the voice' },
    success: {
      text: ['“You lit them,” you say aloud. The forest goes very quiet. Then, somewhere far off, something laughs — not kindly — and the warmth leaves the air.', 'It cannot simply lie to you now. It will have to try something else.'],
      effects: { clues: ['voice_lies'], setFlags: ['resisted_voice'], xp: 30 },
      next: 'c2_route',
    },
    failure: {
      text: ['The voice is so gentle. You find yourself nodding along — and when it stops, its words keep going round in your head, quietly, like a song you cannot forget.'],
      effects: { addConditions: ['whisper_touched'], xp: 10 },
      next: 'c2_route',
    },
  },
  {
    id: 'c2_route', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'The Fork in the Path',
    text: ['Two paths. To the right, the lantern path: wide, dry, lit every twenty steps by small lanterns hanging from low branches, though no one is there to light them. To the left, the forsaken road: overgrown, following the cold river, much longer.'],
    choices: [
      { id: 'lantern', label: 'Take the lantern path — it is shorter', intent: 'Speed. Trust the lights.', next: 'c2_trap', effects: { setFlags: ['took_lanterns'] },
        route: { hours: 3, risk: 'high', encounters: 'woods', notes: ['Short, dry and lit all the way.', 'The fresh painted sign recommends it.'],
          hiddenNotes: [{ when: { clue: 'warning_true' }, text: 'The carved warning: “those who follow the lanterns will find what they seek, but not what they need.”' }, { when: { item: 'forest_map' }, text: 'Your old map marks this path: “lights lie”.' }] } },
      { id: 'river', label: 'Take the forsaken road along the river', intent: 'Caution. Trust the carved warning.', next: 'c2_river', effects: { setFlags: ['took_river'] },
        route: { hours: 6, risk: 'moderate', encounters: 'woods', notes: ['Long and overgrown, but the river drowns out the voice.', 'Fallen trees; wet stones.'],
          hiddenNotes: [{ when: { item: 'forest_map' }, text: 'Your old map shows a ford halfway: the road is safer than it looks.' }] } },
      { id: 'oak', label: 'Look for the singing oak first', intent: 'Follow Tam’s footsteps exactly', when: { allOf: [{ flag: 'knows_oak' }, { notFlag: 'shrine_done' }] }, next: 'c2_shrine',
        route: { hours: 2, risk: 'low', encounters: 'woods', notes: ['Past the white stones, Tam wrote.'] } },
    ],
  },
  {
    id: 'c2_river', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'The Forsaken Road',
    text: ['The old road is hard going: fallen trees, wet stones, brambles that catch your cloak. But the river talks the whole way, a loud honest noise, and the voice in the leaves cannot be heard over it.', 'In the mud by the water you find a bare footprint — a young man’s, heading east. Then another. Then a lantern, burned out, lying on its side.'],
    onEnter: { xp: 15 },
    next: 'c2_trap',
  },
  {
    id: 'c2_trap', chapter: 2, location: 'whispering_woods', scene: 'glade', title: 'The Ring of Lanterns',
    text: ['The two paths meet again at a clearing ringed with lanterns, all burning, all hanging at exactly the height of your eyes. As you step between them, the moss under your feet begins to move.'],
    save: {
      ability: 'UND', dc: 12, kind: 'save', label: 'Understanding saving throw — remember the warning: “Do not linger where the lanterns gather.”',
      advantage: [{ label: 'You decoded the carved signs', when: { flag: 'read_signs' } }, { label: 'The honest road kept your head clear', when: { flag: 'took_river' } }],
      disadvantage: [{ label: 'You misread the signs', when: { flag: 'misread_signs' } }],
      recovery: 'c2_recovery', failCondition: 'rootbound',
      success: { text: ['You do not linger. You walk straight through the ring without looking at a single flame, and the roots close on nothing.'], effects: { xp: 20 }, next: 'c2_combat' },
      failure: { text: ['You hesitate, just for a breath — and roots burst from the moss and wrap around your ankle, dragging you down among the lanterns.'], effects: { hp: '-1d4' }, next: 'c2_combat' },
    },
  },
  {
    id: 'c2_combat', chapter: 2, location: 'whispering_woods', scene: 'glade', title: 'The Lantern Wisp',
    text: ['One lantern does not hang from a branch. It floats, swinging gently, a hand’s width above the ground. The flame inside it turns towards you, and the flame has a face, and the face is smiling.', 'Something iron glints inside the lantern’s cage: a heavy, bell-shaped tongue of metal.'],
    combat: {
      enemy: 'lantern_wisp',
      win: { text: ['The Wisp’s glass cracks, the flame gutters out, and the lantern falls into the moss. Inside its cage lies the tongue of the Blackhollow bell, still warm, with tiny words carved along its side.'], effects: { addItems: [{ id: 'bell_tongue' }], objectives: { complete: ['q_bell'] }, xp: 20, loot: { source: 'boss', tags: ['forest', 'listening'] } }, next: 'c2_glade' },
      parley: { text: ['“I was a traveller once,” says the flame, very small. “I followed the lights.” It opens its cage and lets the bell-tongue drop into your hands. Then it drifts away between the trees, and goes out.'], effects: { addItems: [{ id: 'bell_tongue' }], objectives: { complete: ['q_bell'] }, xp: 30, loot: { source: 'boss', tags: ['forest', 'speech'] } }, next: 'c2_glade' },
      escape: { text: ['You run. The Wisp does not follow — it does not need to. It swings away into the dark, taking the bell-tongue with it.'], effects: { setFlags: ['lost_tongue'] }, next: 'c2_glade' },
      alternative: {
        exercise: 'c2_alt', check: { ability: 'VOC', dc: 13, label: 'Vocabulary check — name the Wisp truly' },
        success: { text: ['Each true word makes the flame smaller, until it is only a glimmer. The cage opens. The bell-tongue drops into the moss.'], effects: { addItems: [{ id: 'bell_tongue' }], objectives: { complete: ['q_bell'] }, xp: 30 }, next: 'c2_glade' },
        failure: { text: ['The Wisp flares and burns your hands — but you hold on to the cage until the flame gives up. The bell-tongue is yours.'], effects: { hp: '-1d6', addItems: [{ id: 'bell_tongue' }], objectives: { complete: ['q_bell'] }, xp: 10 }, next: 'c2_glade' },
      },
    },
  },
  {
    id: 'c2_glade', chapter: 2, location: 'whispering_woods', scene: 'sleepers', title: 'The Sleepers', rest: 'short', checkpoint: true,
    text: [
      'Beyond the clearing the trees open onto a long slope, and down the slope walks a line of people: men and women in nightclothes, barefoot, each holding a lantern. They walk slowly, in step, eyes open and seeing nothing.',
      'The last of them is a boy of about seventeen. You say “Tam” and he turns his head — but only a little, as if he heard his name in a dream. Then he keeps walking east, towards the sound of a great river and the black towers of Ashenmoor beyond it.',
      'You build a small fire in the shelter of a rock. You can rest here a while before you follow.',
    ],
    onEnter: { meet: ['tam'], clues: ['sleepers_castle'], objectives: { complete: ['q_sleepers'], add: ['q_cross'] }, unlockLocations: ['bridge_of_oaths'] },
    choices: [
      { id: 'follow', label: 'Follow the sleepers towards the river', intent: 'Stay on their trail', next: 'c2_end' },
      { id: 'wake', label: 'Try to wake Tam', intent: 'Compassion — even if it does not work', when: { notFlag: 'tried_wake' }, next: 'c2_tam' },
      { id: 'cipher', label: 'Study the words carved on the bell tongue', intent: 'Tiny letters, in a code', when: { allOf: [{ item: 'bell_tongue' }, { notFlag: 'cipher_done' }] }, next: 'c2_cipher', ability: 'INF' },
      { id: 'lanterns', label: 'Gather the lanterns the sleepers dropped', intent: 'They flicker in pairs — as if they were waiting for something', when: { notFlag: 'memory_done' }, next: 'c2_memory', ability: 'VOC' },
    ],
  },
  {
    id: 'c2_tam', chapter: 2, location: 'whispering_woods', scene: 'sleepers', title: 'Tam', speaker: 'tam',
    text: ['You take Tam’s hand. It is cold, but the pulse is strong. His lips move. “Not yet,” he murmurs. “The hours are not going home yet. The king still needs them.” He pulls his hand free — gently — and walks on.', 'Whatever holds these people, it is not cruelty. It is need. Somehow that is more frightening.'],
    onEnter: { setFlags: ['tried_wake'], trust: [{ npc: 'maud', delta: 1 }], xp: 10 },
    choices: [
      { id: 'ask', label: '“Needs them? Tam — who asked you?”', intent: 'Ask the sleeping boy the right question', next: 'c2_tam_ask', ability: 'INF' },
      { id: 'back', label: 'Let him go', intent: 'Return to the fire', next: 'c2_glade' },
    ],
  },
  {
    id: 'c2_tam_ask', chapter: 2, location: 'whispering_woods', scene: 'sleepers', title: 'A Question in a Dream', speaker: 'tam', present: ['tam'],
    text: ['You walk beside him and ask, very quietly, the way you would ask a child who is talking in his sleep.'],
    check: { ability: 'INF', dc: 13, label: 'Inferencing check — ask the question behind the question' },
    success: { text: ['“She asked me,” Tam says. “She asked if I would give my hours to someone who needed them more. I said yes.” A pause. “We all said yes.”', 'Not stolen, then. Given — in a dream, by people who did not understand what they were agreeing to. An agreement made in the dark.'],
      effects: { clues: ['tam_yes'], revelation: 'willing', setFlags: ['rev_willing'], xp: 25 }, next: 'c2_glade' },
    failure: { text: ['Tam only smiles and walks on. Whatever he knows, he is keeping it in the dream.'], next: 'c2_glade' },
  },
  {
    id: 'c2_cipher', chapter: 2, location: 'whispering_woods', scene: 'glade', title: 'The Carved Tongue', side: true,
    text: ['By the firelight you turn the bell tongue over. The tiny carved letters are not words — or not yet.'],
    exercise: 'mg_cipher',
    check: { ability: 'INF', dc: 12, label: 'Inferencing check — understand the bell’s message' },
    success: { text: ['Decoded, the message is simple and strange: a promise that the bell, rung at dawn, will bring the sleepers home. Whoever carved it knew exactly what the crown does — two hundred years ago.'], effects: { setFlags: ['cipher_done', 'knows_dawn'], clues: ['tongue_words'], xp: 20 }, next: '$return' },
    failure: { text: ['Some letters stay stubbornly wrong. But you are sure of one word: HOME.'], effects: { setFlags: ['cipher_done'] }, next: '$return' },
  },
  {
    id: 'c2_memory', chapter: 2, location: 'whispering_woods', scene: 'sleepers', title: 'Lanterns of Opposites', side: true,
    text: ['The dropped lanterns are still burning. Each one shows a word in its glass, and each word seems to be looking for another.'],
    exercise: 'mg_memory',
    success: { text: ['One by one the lanterns go out, matched. Under the last pair lies something a sleeper dropped.'], effects: { setFlags: ['memory_done'], loot: { source: 'ordinary', tags: ['forest', 'healing'] }, xp: 15 }, next: '$return' },
  },
  {
    id: 'c2_end', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'End of Chapter II', chapterEnd: true,
    text: ['The trees thin. Ahead, the Grieving River roars through a gorge, crossed by a single broken bridge. On the bridge stands a figure in armour, perfectly still, letting the sleepers pass one by one.'],
    next: 'c3_start',
  },
  {
    id: 'c2_shrine', chapter: 2, location: 'hollow_oak', scene: 'oak', title: 'The Singing Oak', side: true,
    text: ['Past the white stones stands a dead oak with a hole in its trunk the shape of a door. From inside comes singing: a low, kind woman’s voice — not the voice in the leaves. This one sounds tired, and old, and honest. When you come close, the song turns into riddles.'],
    onEnter: { location: 'hollow_oak' },
    exercise: 'c2_shrine',
    check: { ability: 'VOC', dc: 12, label: 'Vocabulary check — answer the oak’s riddles' },
    success: {
      text: ['The singing stops. “You think like a bell-founder,” the voice says, sounding pleased. “Take what my last visitor was too frightened to take.” Inside the hollow lies a half-burned book and a small purse.', 'As you leave, the song begins again, very softly. It sounds a little like a lullaby — and a little like a warning about crowns.'],
      effects: { setFlags: ['shrine_done'], addItems: [{ id: 'lexicon_of_ashes' }], gold: 10, objectives: { complete: ['q_oak'] }, xp: 30 },
      next: '$return',
    },
    failure: {
      text: ['The voice sighs. “Close,” it says. “Close is not nothing.” A few coins and a loaf of bread roll out of the hollow towards your feet.'],
      effects: { setFlags: ['shrine_done'], gold: 5, addItems: [{ id: 'rations' }], objectives: { complete: ['q_oak'] }, xp: 10 },
      next: '$return',
    },
  },
];
