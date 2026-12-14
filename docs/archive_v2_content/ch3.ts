import type { SceneNode, Choice } from '../../../../types';

const bridgeOptions = (suffix: string): Choice[] => [
  { id: 'persuade' + suffix, label: 'Explain why you deserve to cross', intent: 'Persuasion — honest reasons, spoken plainly', when: { notFlag: 'tried_persuade' }, next: 'c3_persuade', ability: 'SPK' },
  { id: 'oath' + suffix, label: 'Offer to mend the broken oath on his shield', intent: 'Solve the knight’s own challenge', when: { notFlag: 'tried_oath' }, next: 'c3_oath', ability: 'GRM' },
  { id: 'negotiate' + suffix, label: 'Negotiate a toll for safe passage', intent: 'A fair deal — words chosen precisely', when: { notFlag: 'tried_negotiate' }, next: 'c3_negotiate', ability: 'VOC' },
  { id: 'riddles' + suffix, label: 'Ask the knight to test you', intent: 'Let him choose the question — and give a true reason for every answer', when: { notFlag: 'tried_riddles' }, next: 'c3_riddles', ability: 'INF' },
  { id: 'deceive' + suffix, label: 'Claim to be the king’s secret messenger', intent: 'Deception — risky, and he has heard every lie', when: { notFlag: 'tried_deceive' }, next: 'c3_deceive', ability: 'INF' },
  { id: 'pact' + suffix, label: 'Cast Inkbound Pact: write him an agreement (4 MP)', intent: 'Bind the bargain in ink', when: { allOf: [{ spell: 'inkbound_pact' }, { mpAtLeast: 4 }, { notFlag: 'tried_pact' }] }, showLocked: false, next: 'c3_pact', ability: 'WRT' },
  { id: 'fight' + suffix, label: 'Draw your weapon', intent: 'Hostility — force your way across', next: 'c3_fight' },
];

export const CH3: SceneNode[] = [
  {
    id: 'c3_start', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'The Bridge of Oaths', speaker: 'caddoc', checkpoint: true,
    text: [
      'The bridge was beautiful once. Now half its parapet has fallen into the gorge, and the river below is so loud that you feel it in your teeth.',
      'The knight stands in the very centre. His armour is the colour of old rain. The sleepers walk past him one by one and he does not stop them — but when you step onto the first stone, his sword comes up and stays there, pointing at your heart.',
      '“I am Caddoc, sworn to Edric the Second, King of Ashenmoor. I have not slept since the old queen died. No one crosses the Bridge of Oaths who cannot say why they deserve to.” A pause. “The sleepers deserve nothing. They are not here. You are.”',
    ],
    onEnter: { location: 'bridge_of_oaths', meet: ['caddoc'] },
    choices: bridgeOptions(''),
  },
  {
    id: 'c3_persuade', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'Speak, Traveller', speaker: 'caddoc',
    text: ['Ser Caddoc lowers his visor and waits. He does not move while you speak. He may not have moved for years.'],
    onEnter: { setFlags: ['tried_persuade'] },
    exercise: 'c3_persuade',
    check: { ability: 'SPK', dc: 14, label: 'Speaking check — convince the knight',
      advantage: [{ label: 'You carry the stolen bell-tongue as proof', when: { item: 'bell_tongue' } }] },
    success: {
      text: ['For a long time the knight says nothing. Then: “That is a reason.” He sounds surprised. “It has been a long time since anyone gave me a reason.”'],
      effects: { trust: [{ npc: 'caddoc', delta: 2 }], xp: 30 },
      next: 'c3_freed',
    },
    failure: {
      text: ['“Words,” says Ser Caddoc. “Many words. Light words. The river is louder than all of them.”'],
      effects: { trust: [{ npc: 'caddoc', delta: -1 }], xp: 10 },
      next: 'c3_second',
    },
  },
  {
    id: 'c3_oath', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'The Broken Oath', speaker: 'caddoc',
    text: ['Ser Caddoc turns his shield towards you. Five lines are engraved on it, and in every line one verb has rusted away. “Two hundred years,” he says, “and no one has been able to read me my own oath.”'],
    onEnter: { setFlags: ['tried_oath'] },
    exercise: 'c3_oath',
    check: { ability: 'GRM', dc: 14, label: 'Grammar check — restore the oath' },
    success: {
      text: ['You read the oath aloud, complete. As the last line ends, something in the knight’s armour goes slack, like a rope cut free. He lowers his sword. Then, very slowly, he yawns.'],
      effects: { trust: [{ npc: 'caddoc', delta: 3 }], xp: 35 },
      next: 'c3_freed',
    },
    failure: {
      text: ['The words you choose do not fit the rust. The knight shakes his helmet. “Close. Close is not an oath.”'],
      effects: { xp: 10 },
      next: 'c3_second',
    },
  },
  {
    id: 'c3_negotiate', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'A Fair Price', speaker: 'caddoc',
    text: ['“A toll?” The knight considers this. “Edric charged a toll. One silver for a cart, a copper for a goat.” He tilts his head. “What will you offer, and how will you say it?”'],
    onEnter: { setFlags: ['tried_negotiate'] },
    exercise: 'c3_negotiate',
    check: { ability: 'VOC', dc: 13, label: 'Vocabulary check — make a precise offer' },
    success: {
      text: ['You make your offer clearly and stop talking at the right moment. The knight takes five coins, bites one out of habit, and steps aside. “A fair price, fairly asked.”'],
      effects: { gold: -5, xp: 25, setFlags: ['paid_toll'] },
      next: 'c3_crossed',
    },
    failure: {
      text: ['Your offer comes out vague, then too eager. The knight hears weakness in it. “Not enough,” he says. “Not like that.”'],
      effects: { xp: 10 },
      next: 'c3_second',
    },
  },
  {
    id: 'c3_deceive', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'The King’s Messenger', speaker: 'caddoc',
    text: ['You straighten your back and lower your voice. A secret messenger of the king, on urgent business. Your story must hold together, detail by detail, because he will test every one.'],
    onEnter: { setFlags: ['tried_deceive'] },
    exercise: 'c3_deceive',
    check: { ability: 'SPK', dc: 17, label: 'Speaking check — deceive an ancient knight',
      advantage: [{ label: 'Practised liar (Envoy)', when: { tag: 'envoy' } }],
      disadvantage: [{ label: 'He has heard two centuries of lies on this bridge' }] },
    success: {
      text: ['The knight hesitates — and then steps aside with a stiff bow. “The king’s business,” he says. You cross quickly, and you do not look back, because you do not want to see his face if he ever works it out.'],
      effects: { setFlags: ['deceived_knight'], remember: ['caddoc:deceived'], xp: 25 },
      next: 'c3_crossed',
    },
    failure: {
      text: ['“Edric’s messengers,” says Ser Caddoc quietly, “wore his ring. Every one.” He draws his sword the rest of the way.'],
      effects: { trust: [{ npc: 'caddoc', delta: -2 }] },
      next: 'c3_fight',
    },
  },
  {
    id: 'c3_pact', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'Inkbound Pact',
    text: ['You open your book on the broken parapet. The ink runs silver as you spend your mana on it. Whatever you write now will bind both of you.'],
    onEnter: { setFlags: ['tried_pact'], mp: -4 },
    exercise: 'c3_pact',
    check: { ability: 'WRT', dc: 13, label: 'Writing check — bind the knight with a fair agreement' },
    success: {
      text: ['The knight reads your agreement slowly, his finger moving under each word. Then he signs it with the tip of his sword, and the ink glows, and the long tension goes out of his shoulders.'],
      effects: { trust: [{ npc: 'caddoc', delta: 3 }], xp: 35 },
      next: 'c3_freed',
    },
    failure: {
      text: ['The ink smudges where your meaning was unclear. The spell fizzles. “Close,” says the knight, not unkindly. “But a pact must be exact.”'],
      effects: { xp: 10 },
      next: 'c3_second',
    },
  },
  {
    id: 'c3_second', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'Words Without Weight', speaker: 'caddoc',
    text: ['“You have not answered me,” says the knight. The river roars. The last of the sleepers walks past you both and disappears into the mist on the far side. “Try again — or turn back — or face my blade.”'],
    choices: [
      ...bridgeOptions('2'),
      { id: 'endure', label: 'Walk forward and endure his judgement', intent: 'Stubborn courage — take the blow and keep walking', next: 'c3_endure' },
    ],
  },
  {
    id: 'c3_fight', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'Steel on the Bridge',
    text: ['Ser Caddoc moves slowly, like a man underwater — but every slow movement ends exactly where he meant it to.'],
    combat: {
      enemy: 'ser_caddoc',
      win: { text: ['The knight falls to one knee. He does not get up. “You have beaten me,” he says, “but you have not answered me.” He lets you pass.'], effects: { setFlags: ['knight_defeated'], trust: [{ npc: 'caddoc', delta: -1 }], loot: { source: 'elite', tags: ['combat', 'oath'] } }, next: 'c3_crossed' },
      parley: { text: ['The knight lowers his sword in the middle of a stroke. “Say that again,” he says. And you do.'], effects: { trust: [{ npc: 'caddoc', delta: 2 }], xp: 20 }, next: 'c3_freed' },
      alternative: {
        exercise: 'c3_alt', check: { ability: 'GRM', dc: 14, label: 'Grammar check — finish the oath mid-fight' },
        success: { text: ['You shout the last line of his oath, correctly, over the river. His sword stops a finger’s width from your neck.'], effects: { xp: 30 }, next: 'c3_freed' },
        failure: { text: ['The words come out wrong. He does not strike you — but the flat of his sword sends you sprawling.'], effects: { hp: '-1d6' }, next: 'c3_endure' },
      },
    },
  },
  {
    id: 'c3_riddles', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'The Knight’s Test', speaker: 'caddoc',
    text: ['“A test,” says Ser Caddoc. He sounds almost pleased. “Edric liked tests. He liked right answers. I prefer true reasons.”'],
    onEnter: { setFlags: ['tried_riddles'] },
    exercise: 'mg_oddone',
    check: { ability: 'INF', dc: 13, label: 'Inferencing check — give the knight true reasons' },
    success: { text: ['“Two answers to the third,” he says slowly. “And you found both. Edric only ever found one.” The sword goes down.'], effects: { trust: [{ npc: 'caddoc', delta: 2 }], xp: 30 }, next: 'c3_register' },
    failure: { text: ['“Right words,” says the knight, “wrong reasons.” He waits for you to try something else.'], next: 'c3_second' },
  },
  {
    id: 'c3_register', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'The Bridge Register', speaker: 'caddoc',
    text: ['Before he lets you go, the knight opens a battered register. “Everyone I let pass. The last page is smudged; my memory is better than the ink. Help me finish it, and I will tell you who else went to the castle this month.”'],
    exercise: 'mg_logic',
    check: { ability: 'UND', dc: 12, label: 'Understanding check — complete the register' },
    success: { text: ['Hale: a letter, to the castle. The same week the archive was opened. “A messenger,” says Caddoc. “Someone in the castle was writing to someone in the city.”'], effects: { clues: ['register_hale'], xp: 20 }, next: 'c3_freed' },
    failure: { text: ['The page stays smudged. Caddoc closes the book gently. “It does not matter. You gave me reasons.”'], next: 'c3_freed' },
  },
  {
    id: 'c3_endure', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'The Judgement of the Bridge',
    text: ['You walk towards him. He raises the sword in both hands and speaks the first words of his judgement.'],
    save: {
      ability: 'UND', dc: 12, kind: 'save', label: 'Understanding saving throw — read his stance and step inside the blow',
      success: { text: ['You understand the shape of the blow a moment before it comes, and step inside it. The sword strikes stone. The knight stares at you — then stands aside.'], effects: { xp: 15 }, next: 'c3_crossed' },
      failure: { text: ['The blow lands. It hurts more than anything has ever hurt. But you are still walking, and after a moment the knight lowers his sword. “Stubborn,” he says. “That is also a kind of answer.”'], effects: { hp: '-2d6' }, next: 'c3_crossed' },
    },
  },
  {
    id: 'c3_freed', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'An Oath Fulfilled', speaker: 'caddoc',
    text: [
      'Ser Caddoc takes off his helmet. Under it is a tired, ordinary face, younger than you expected. “Two hundred years,” he says. “Edric made me swear to guard this bridge until someone gave me a true reason to let them pass. He never thought anyone would.”',
      'He presses a copper disc into your hand, stamped with a closed eye. “The sleepers go in through the water-gate under the castle. Don’t follow them. Take the archivists’ stair instead — there is a door marked like this token. It will open for you.” He sits down on the bridge with his back against the parapet. “I think,” he says, “I am going to sleep now.”',
    ],
    onEnter: { setFlags: ['knight_ally'], addItems: [{ id: 'oath_token' }], clues: ['water_gate'], objectives: { complete: ['q_cross'] }, xp: 40 },
    next: 'c3_rest',
  },
  {
    id: 'c3_crossed', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'The Far Side',
    text: ['You cross the Bridge of Oaths. On the far side the mist parts, and you see the last sleeper disappear into a low stone arch at the foot of the castle rock: a water-gate, half flooded, leading underground.'],
    onEnter: { clues: ['water_gate'], objectives: { complete: ['q_cross'] }, xp: 15 },
    next: 'c3_rest',
  },
  {
    id: 'c3_rest', chapter: 3, location: 'bridge_of_oaths', scene: 'bridge', title: 'Beneath the Castle Rock', rest: 'short', checkpoint: true,
    text: ['Ashenmoor Castle rises above you, black against the evening. Only one window is lit, high in the tallest tower. One night until the new moon.', 'There is a dry hollow in the rocks where you can catch your breath.'],
    next: 'c3_end',
  },
  {
    id: 'c3_end', chapter: 3, location: 'ashenmoor_castle', scene: 'castle', title: 'End of Chapter III', chapterEnd: true,
    text: ['Below the castle, under the kitchens and the cellars and the dungeons, the kingdom keeps the things it wants to forget. You are going down.'],
    onEnter: { unlockLocations: ['lower_ashenmoor', 'ashenmoor_castle', 'forgotten_archive'] },
    next: 'lx_arrive',
  },
];
