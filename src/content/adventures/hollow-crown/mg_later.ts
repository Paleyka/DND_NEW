import type { ExerciseDef } from '../../../types';

/** Mini-games in Chapters II–V. Together with mg_ch1.ts every format recurs across the adventure. */
const X = (e: ExerciseDef) => e;

export const MG_LATER: ExerciseDef[] = [
  // Chapter II — woods: the waymarks (ladder)
  X({ id: 'mg_waymark', title: 'The Waymarks', setting: 'board', ability: 'VOC', skillTags: ['spelling', 'word knowledge'],
    narrativeFrame: 'The Uncounted mark their paths with carved words that change one letter at a time. A lost traveller follows the change. Start at LOST. End at HOME.',
    instructions: 'Change LOST into HOME, one letter at a time. Every step must be a real English word.',
    body: { type: 'ladder', start: 'lost', end: 'home', maxSteps: 4, clues: ['Someone who receives guests.', 'A long tube for water.'] } }),
  // Chapter II — pass: the observatory catalogue (word search)
  X({ id: 'mg_catalogue', title: 'The Observatory Catalogue', setting: 'book', ability: 'READ', skillTags: ['scanning', 'technical vocabulary'],
    narrativeFrame: 'Ilse’s catalogue of parts is engraved on a brass plate in a grid of letters — her apprentices’ idea of a joke.',
    instructions: 'Find each part from its description. Words run across, down or diagonally.',
    body: { type: 'wordsearch', size: 10, seed: 40, diagonal: true, targets: [
      { word: 'gear', clue: 'A wheel with teeth that turns another wheel.' },
      { word: 'spring', clue: 'A coil of metal that stores energy.' },
      { word: 'lever', clue: 'A bar you push or pull to move something.' },
      { word: 'valve', clue: 'It controls the flow of liquid or air.' },
      { word: 'axle', clue: 'The rod a wheel turns on.' },
      { word: 'chime', clue: 'A small bell, or the sound it makes.' },
    ], bonus: { word: 'many', clue: 'Hidden word: how many bells did the first design need?', flag: 'catalogue_secret' } } }),
  // Chapter III — Neris’s envelope (cryptogram, substitution by symbol)
  X({ id: 'mg_envelope', title: 'Neris’s Envelope Code', setting: 'parchment', ability: 'INF', skillTags: ['deduction', 'inference'],
    narrativeFrame: 'Couriers write the addressee of a secret envelope in a simple shifted alphabet. Neris has forgotten the shift. The envelope begins with a word you can guess.',
    instructions: 'Decode the address. Each letter has moved the same number of places. Hint: the first word is probably TO.',
    body: { type: 'cryptogram', cipher: 'caesar', shift: 7, given: ['T', 'O'],
      plaintext: 'TO THE CHANCELLOR ONLY ORDERS OF EXCLUSION FOR SIGNATURE',
      followUp: [
        { prompt: 'What does the address prove?', options: [
          'The orders were meant to be signed by the Chancellor, not the King',
          'The courier was supposed to deliver the orders to the King',
          'The orders had already been cancelled by the time of sending',
          'The orders were written by the Chancellor’s enemies'],
          answer: 0, explanation: '“To the Chancellor only… for signature.”' },
      ] } }),
  // Chapter IV — the archive index (crossword)
  X({ id: 'mg_index', title: 'The Archive Index', setting: 'parchment', ability: 'VOC', skillTags: ['definitions', 'records and government'],
    narrativeFrame: 'The Royal Archive’s index cabinet opens only for readers who can complete its crossword. The archivists say it keeps out tourists. It also keeps out soldiers.',
    instructions: 'Read each clue and fill in the word.',
    timed: 300, timedReward: { xp: 10 },
    body: { type: 'crossword', entries: [
      { answer: 'DECREE', clue: 'An official order from a ruler.' },
      { answer: 'TREATY', clue: 'A formal agreement between states.' },
      { answer: 'EXILE', clue: 'Being sent away from your country as a punishment.' },
      { answer: 'AMNESTY', clue: 'An official pardon for a group of people.' },
      { answer: 'CHARTER', clue: 'A document that grants rights to a town or group.' },
      { answer: 'ENVOY', clue: 'A messenger sent by a government to negotiate.' },
    ] } }),
  // Chapter IV — the Keepers’ test (odd one out)
  X({ id: 'mg_keepers', title: 'The Keepers’ Test', setting: 'stone', ability: 'INF', skillTags: ['categorisation', 'connotation', 'justifying a choice'],
    narrativeFrame: 'The Keepers of Names in the Grand Cathedral test every visitor who wants to speak to them: “Tell us which word does not belong — and why. We are interested in the why.”',
    instructions: 'In each set, choose the odd one out AND the reason.',
    body: { type: 'oddone', sets: [
      { options: ['record', 'register', 'archive', 'rumour'], reasons: ['It has not been written down or checked.', 'It is the only verb.', 'It has the fewest letters.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'A rumour is unrecorded talk.' },
      { options: ['consent', 'agreement', 'permission', 'pressure'], reasons: ['It means being pushed, not freely agreeing.', 'It is the only noun.', 'It starts with p.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'Pressure is the opposite of free consent. (“Permission” also starts with p, so that reason does not pick out one word.)' },
      { options: ['exclude', 'remove', 'erase', 'restore'], reasons: ['It means bringing back, not taking away.', 'It is the only one with a prefix.', 'It has two syllables.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'Restore is the opposite direction.' },
    ] } }),
  // Chapter IV — the Broken Bell tavern (listening)
  X({ id: 'mg_tavern', title: 'At the Broken Bell', setting: 'book', ability: 'LIST', skillTags: ['listening for gist', 'detail', 'attitude', 'implied meaning', 'fact vs opinion'],
    narrativeFrame: 'The Broken Bell is full of people who have just found out that their grandparents were not who the record said. Two clerks are drinking quickly.',
    instructions: 'Listen and answer. Each question tests a different listening skill.',
    audio: { title: 'Two clerks at the Broken Bell', lines: [
      { speaker: 'Clerk 1', text: 'Third day of copying. The Chancellor wants every restored record copied by hand before the ceremony. “In case the bells lose them again.”', voiceHint: 'high' },
      { speaker: 'Clerk 2', text: 'In case, or so that the copies are the only version left afterwards?', voiceHint: 'low' },
      { speaker: 'Clerk 1', text: 'Don’t. I need this job. Anyway, there’s a woman above the bindery on Tallow Street who says she has the originals. The Archive people go in and out all night.', voiceHint: 'high' },
      { speaker: 'Clerk 2', text: 'Mara Veyne. My mother knew her. Nobody else is allowed to remember her, but my mother does it anyway.', voiceHint: 'low' },
      { speaker: 'Clerk 1', text: 'Well, the doors of the Hall close at midnight before the ceremony. If anyone wants to speak, they’d better register before then.', voiceHint: 'high' },
    ] },
    body: { type: 'listening', questions: [
      { skill: 'detail', prompt: 'Where does Mara Veyne live?', options: ['Above a bindery on Tallow Street', 'In the Royal Archive', 'Behind the Broken Bell', 'At the Grand Cathedral'], answer: 0, explanation: '“…above the bindery on Tallow Street.”' },
      { skill: 'implied meaning', prompt: 'What does Clerk 2 suspect?', options: ['That the hand copies are meant to replace the originals', 'That the bells will never lose a record again', 'That the Chancellor will be dismissed after the ceremony', 'That Clerk 1 is spying for the Open Archive'], answer: 0, explanation: '“So that the copies are the only version left afterwards?”' },
    ] } }),
  // Chapter IV — the Artificers’ Guild (sentence builder)
  X({ id: 'mg_guild', title: 'The Guild’s Work Orders', setting: 'workbench', ability: 'GRM', skillTags: ['word order', 'passives', 'relative clauses'],
    narrativeFrame: 'Master Durn will only work from written orders. He tears up the badly written ones and leaves the pieces on the floor “as a lesson”.',
    instructions: 'Rebuild each work order in a correct order.',
    body: { type: 'builder', items: [
      { context: 'A passive instruction.', tokens: ['each', 'bell', 'must', 'be', 'tested', 'separately'], accepted: ['each bell must be tested separately'], explanation: 'Modal passive.' },
      { context: 'A defining relative clause.', tokens: ['the', 'bells', 'that', 'disagree', 'should', 'not', 'ring'], accepted: ['the bells that disagree should not ring'], explanation: '“that disagree” identifies which bells.' },
      { context: 'A condition with unless.', tokens: ['nothing', 'is', 'sealed', 'unless', 'three', 'bells', 'agree'], accepted: ['nothing is sealed unless three bells agree', 'unless three bells agree nothing is sealed'], explanation: '“Unless” = “if… not”.' },
      { context: 'A purpose clause.', tokens: ['we', 'need', 'the', 'blueprint', 'to', 'rebuild', 'the', 'links'], accepted: ['we need the blueprint to rebuild the links'], explanation: 'to-infinitive of purpose.' },
    ] } }),
  // Chapter V — the contradiction trial (mystery)
  X({ id: 'mg_trial', title: 'The Contradiction Trial', setting: 'book', ability: 'INF', skillTags: ['fact vs claim vs assumption', 'contradictions', 'weighing evidence'],
    narrativeFrame: 'In the Hall of Witnesses, the bells can hold two versions of the same night only if someone shows, in public, exactly where they disagree and why.',
    instructions: 'Sort each statement as fact, claim or assumption. Then pick the two pairs that contradict each other. Then answer the questions.',
    body: { type: 'mystery',
      statements: [
        { id: 't1', who: 'Royal Proclamation', text: '“Graven had been empty since the autumn.”', kind: 'claim' },
        { id: 't2', who: 'Grain register', text: 'Grain was delivered for 209 persons in the second week of Frost.', kind: 'fact' },
        { id: 't3', who: 'A courtier', text: '“The King would never have allowed an unauthorised attack.”', kind: 'assumption' },
        { id: 't4', who: 'Envoy’s letter', text: 'The commander attacked “without your order”.', kind: 'fact' },
        { id: 't5', who: 'Chancellor Vale', text: '“The excluded consented to their removal.”', kind: 'claim' },
        { id: 't6', who: 'Neris’s envelope', text: 'Some consent forms are signed in the same hand as the order.', kind: 'fact' },
      ],
      contradictions: [['t1', 't2'], ['t5', 't6']],
      questions: [
        { prompt: 'Which statement is weakest as evidence?', options: ['The courtier’s statement about what the King “would never” allow', 'The grain register', 'The envoy’s letter', 'The handwriting on the consent forms'], answer: 0, explanation: 'It is an assumption about character, not a record of events.' },
        { prompt: 'What does the handwriting evidence show about the Chancellor’s claim?', options: ['That it cannot be true of all the excluded', 'That nobody ever consented to exclusion', 'That the consent forms are all genuine', 'That the Chancellor wrote every order himself'], answer: 0, explanation: 'Some forms were forged — so “the excluded consented” is not true in general. Some genuine consents may still exist.' },
      ] } }),
  // Chapter V — the accord (connections)
  X({ id: 'mg_accord', title: 'The Accord', setting: 'board', ability: 'VOC', skillTags: ['word groups', 'abstract nouns', 'register'],
    narrativeFrame: 'Four factions, sixteen demands written on cards and thrown on the table of the Hall. Before anyone can agree, someone must sort out who is asking for what.',
    instructions: 'Find the four groups: what the Royal Concord wants, what the Open Archive wants, what the Uncounted want, what the Keepers want.',
    body: { type: 'connections', mistakes: 4, groups: [
      { name: 'The Royal Concord: order', words: ['stability', 'security', 'continuity', 'authority'], explanation: 'Keep the peace, keep the system.' },
      { name: 'The Open Archive: disclosure', words: ['transparency', 'accountability', 'restitution', 'publication'], explanation: 'Bring everything into the light and make someone answer for it.' },
      { name: 'The Uncounted: self-determination', words: ['privacy', 'consent', 'refuge', 'anonymity'], explanation: 'The right to decide whether to be recorded.' },
      { name: 'The Keepers: a working record', words: ['accuracy', 'verification', 'maintenance', 'procedure'], explanation: 'A record that is correct and can survive disagreement.' },
    ] } }),
  // Chapter V — the mechanism (logic)
  X({ id: 'mg_mechanism', title: 'Relinking the Bells', setting: 'mechanism', ability: 'UND', skillTags: ['deduction', 'negation'],
    narrativeFrame: 'Durn and Ilse have four bells to relink in the new design. Each needs a different neighbour-group and a different keeper. Ilse reads out the conditions while Durn holds the spanner.',
    instructions: 'Use the clues to work out each bell’s group and keeper. Each is used exactly once.',
    body: { type: 'logic',
      rowCategory: { name: 'Bell', items: ['Blackhollow', 'Hollowmere', 'North Bridge', 'Cathedral'] },
      columns: [{ name: 'Group', items: ['moor', 'forest', 'river', 'city'] }, { name: 'Keeper', items: ['Agnes', 'Wenna', 'Aldric', 'Iris'] }],
      clues: [
        'Each bell belongs to the group where it stands: Blackhollow is on the moor, Hollowmere in the forest.',
        'The North Bridge bell is in the river group.',
        'Wenna keeps the forest bell.',
        'Agnes does not keep the city bell.',
        'Aldric keeps the bell by his bridge.',
      ],
      constraints: [
        { is: ['Blackhollow', 'moor'] }, { is: ['Hollowmere', 'forest'] }, { is: ['North Bridge', 'river'] },
        { is: ['Wenna', 'forest'] }, { not: ['Agnes', 'city'] }, { is: ['Aldric', 'North Bridge'] },
      ],
      solution: { Blackhollow: ['moor', 'Agnes'], Hollowmere: ['forest', 'Wenna'], 'North Bridge': ['river', 'Aldric'], Cathedral: ['city', 'Iris'] },
      question: { prompt: 'Who keeps the Cathedral bell?', options: ['Agnes', 'Wenna', 'Aldric', 'Iris'], answer: 3, explanation: 'Everyone else is placed; Iris keeps the city bell.' } } }),
  // Chapter V — the King’s memory (memory)
  X({ id: 'mg_kingwords', title: 'The King’s Words', setting: 'stone', ability: 'VOC', skillTags: ['collocations', 'formal language'],
    narrativeFrame: 'While the Hall argues, the King sits with you and plays an old court game: match the beginning of a phrase with its ending. “My tutors used it,” he says. “It is the last thing I was any good at.”',
    instructions: 'Turn over two cards at a time and match each verb with the noun it goes with.',
    body: { type: 'memory', relation: 'verb + noun collocations', pairs: [
      { a: 'keep', b: 'a promise' }, { a: 'bear', b: 'witness' }, { a: 'reach', b: 'an agreement' },
      { a: 'pay', b: 'the price' }, { a: 'raise', b: 'an objection' }, { a: 'draw', b: 'a conclusion' },
    ] } }),
  // Chapter V — the release orders (error detective)
  X({ id: 'mg_release', title: 'The Release Orders', setting: 'parchment', ability: 'GRM', skillTags: ['error correction', 'formal writing', 'agreement'],
    narrativeFrame: 'If the Hall agrees, the witnesses held in “protective custody” will be released. Iris Penn will not stamp an order with a single error in it.',
    instructions: 'For each line, mark it correct or click the wrong word and type the correction.',
    body: { type: 'detective', sentences: [
      { text: 'The persons named below is to be released at once.', error: { wrong: 'is', corrections: ['are'] }, explanation: 'Plural subject: “The persons… are”.' },
      { text: 'None of them has been charged with any offence.', explanation: 'Correct — “none of them has” is standard in formal writing.' },
      { text: 'Their testimony will be heard before the Concordance are sealed.', error: { wrong: 'are', corrections: ['is'] }, explanation: '“The Concordance” is singular.' },
      { text: 'No one who gave evidence shall be punished for it.', explanation: 'Correct.' },
      { text: 'This order takes effect from the moment it is signing.', error: { wrong: 'signing', corrections: ['signed'] }, explanation: 'Passive: “it is signed”.' },
    ] } }),
];
