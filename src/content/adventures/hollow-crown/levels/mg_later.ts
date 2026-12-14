import type { LevelMap } from './ex_ch1';

/** A1–A2 and C1 versions of the Chapter II–V mini-games. Same flags and rewards at every level. */
export const LV_MG_LATER: LevelMap = {
  mg_waymark: {
    'A1-A2': {
      narrativeFrame: 'The Uncounted carve words on trees to mark their paths. Each word changes one letter. Follow the change from BELL to TALL.',
      instructions: 'Change BELL into TALL. Change one letter each time. Every step must be a real English word.',
      body: { type: 'ladder', start: 'bell', end: 'tall', maxSteps: 2, clues: ['A round thing you kick or throw in a game.'] },
    },
    C1: {
      narrativeFrame: 'The Uncounted mark their paths with carved words that shift a letter at a time — a trail legible only to those who already know how to read it. From WILD, the carvings lead to TAME.',
      instructions: 'Transform WILD into TAME, one letter per step, in no more than four steps. Every intermediate form must be a genuine English word.',
      body: { type: 'ladder', start: 'wild', end: 'tame', maxSteps: 4, clues: ['A cunning trick or stratagem (usually plural).', 'A flat piece of baked clay used to cover roofs or floors.', 'A story, often one that is not entirely true.'] },
    },
  },

  mg_catalogue: {
    'A1-A2': {
      narrativeFrame: 'Ilse’s list of machine parts is on a brass plate, hidden in a grid of letters. Her students think it is funny.',
      instructions: 'Find each part. Click the first and the last letter. Words go across, down or diagonally.',
      body: { type: 'wordsearch', size: 10, seed: 77, diagonal: true, targets: [
        { word: 'wheel', clue: 'A round part that turns. A cart has four.' },
        { word: 'bell', clue: 'It rings when you hit it.' },
        { word: 'rope', clue: 'A long, thick string. You pull it.' },
        { word: 'nail', clue: 'A small, sharp piece of metal. You hit it with a hammer.' },
        { word: 'box', clue: 'You keep things in it. It has a lid.' },
        { word: 'pipe', clue: 'A tube. Water or air goes through it.' },
      ], bonus: { word: 'many', clue: 'Hidden word: how many bells did the first design need?', flag: 'catalogue_secret' } },
    },
    C1: {
      narrativeFrame: 'Ilse’s inventory of components is engraved on a brass plate as a letter grid — a joke her apprentices considered hilarious and she considered a test of patience.',
      instructions: 'Locate each component from its definition. Words run across, down or diagonally.',
      body: { type: 'wordsearch', size: 12, seed: 913, diagonal: true, targets: [
        { word: 'pendulum', clue: 'A weight suspended so that it swings freely, regulating a clock.' },
        { word: 'ratchet', clue: 'A device permitting motion in one direction only.' },
        { word: 'flywheel', clue: 'A heavy wheel that stores rotational energy and smooths motion.' },
        { word: 'escapement', clue: 'The mechanism that releases a clock’s wheels one tooth at a time.' },
        { word: 'sprocket', clue: 'A toothed wheel that engages with a chain.' },
        { word: 'bearing', clue: 'A part that reduces friction between moving surfaces.' },
      ], bonus: { word: 'many', clue: 'Hidden word: how many bells did the first design need?', flag: 'catalogue_secret' } },
    },
  },

  mg_envelope: {
    'A1-A2': {
      narrativeFrame: 'Couriers write the name on a secret envelope in a simple code. Every letter moves the same number of places. Neris forgot how many. The first word is easy to guess.',
      instructions: 'Decode the address. Each letter has moved seven places (A→H). The first word is probably TO.',
      body: { type: 'cryptogram', cipher: 'caesar', shift: 7, given: ['T', 'O', 'S'],
        plaintext: 'TO THE CHANCELLOR SIGN THESE ORDERS',
        followUp: [
          { prompt: 'Who must sign the orders?', options: ['The Chancellor', 'The King', 'The courier', 'Neris'], answer: 0, explanation: '“To the Chancellor: sign these orders.”' },
        ] },
    },
    C1: {
      narrativeFrame: 'Royal couriers encipher the addressee of a confidential envelope in a shifted alphabet. Neris has forgotten the shift, but the opening word of such addresses is rarely a surprise.',
      instructions: 'Decode the address (two letters are given). Each letter has been moved the same number of places.',
      body: { type: 'cryptogram', cipher: 'caesar', shift: 11, given: ['F', 'O'],
        plaintext: 'FOR THE CHANCELLOR ALONE INSTRUMENTS OF EXCLUSION AWAITING SIGNATURE NOT TO BE SHOWN TO HIS MAJESTY',
        followUp: [
          { prompt: 'What does the final clause of the address most strongly imply?', options: [
            'The King was deliberately kept unaware of the exclusion orders',
            'The King had already approved the orders in a previous session',
            'The orders were too sensitive for the courier himself to read',
            'The Chancellor intended to show the orders to the King later'],
            answer: 0, explanation: '“Not to be shown to His Majesty” — concealment from the King was intended.' },
        ] },
    },
  },

  mg_index: {
    'A1-A2': {
      narrativeFrame: 'The Royal Archive’s index cabinet opens only when you finish its crossword. The archivists say it keeps out visitors. It also keeps out soldiers.',
      instructions: 'Read each clue and write the word.',
      body: { type: 'crossword', entries: [
        { answer: 'CASTLE', clue: 'A big, strong building with walls and towers.' },
        { answer: 'QUEEN', clue: 'A woman who rules a country, or the king’s wife.' },
        { answer: 'TOWER', clue: 'A tall, narrow building, or the tall part of a castle.' },
        { answer: 'SOLDIER', clue: 'A person in an army.' },
        { answer: 'WALL', clue: 'The side of a room or a building. Castles have very thick ones.' },
        { answer: 'RIVER', clue: 'Water that moves across the land to the sea.' },
      ] },
    },
    C1: {
      narrativeFrame: 'The Royal Archive’s index cabinet opens only for readers who can complete its crossword — a precaution the archivists claim deters tourists, and which has proved equally effective against soldiers.',
      instructions: 'Solve each clue. Letters are shared where entries intersect.',
      body: { type: 'crossword', entries: [
        { answer: 'SUCCESSION', clue: 'The process by which a throne passes from one holder to the next.' },
        { answer: 'ABDICATION', clue: 'A monarch’s formal renunciation of the throne.' },
        { answer: 'REGENCY', clue: 'Government on behalf of a monarch who is a minor or incapacitated.' },
        { answer: 'ARMISTICE', clue: 'An agreement to stop fighting, pending a peace settlement.' },
        { answer: 'CONSTITUTION', clue: 'The fundamental principles by which a state is governed.' },
        { answer: 'SOVEREIGNTY', clue: 'Supreme authority within a territory.' },
      ] },
    },
  },

  mg_keepers: {
    'A1-A2': {
      narrativeFrame: 'The Keepers of Names in the Grand Cathedral test every visitor: “Tell us which word is different — and why. The why is important.”',
      instructions: 'In each line, choose the word that is different AND the reason.',
      body: { type: 'oddone', sets: [
        { options: ['book', 'paper', 'letter', 'song'], reasons: ['You hear it; you do not read it on paper.', 'It is the shortest word.', 'It is a colour.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'You sing and hear a song. The others are written things. (“Book” is also four letters.)' },
        { options: ['yes', 'agree', 'okay', 'never'], reasons: ['It says no; the others say yes.', 'It has five letters.', 'It is a name.'], accepted: [{ odd: 3, reason: 0 }], explanation: '“Never” is a strong no. (“Agree” also has five letters.)' },
        { options: ['take', 'steal', 'cut', 'give'], reasons: ['It means giving to someone, not taking away.', 'It has four letters.', 'It is a noun.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'Give is the opposite direction. (“Take” also has four letters.)' },
      ] },
    },
    C1: {
      narrativeFrame: 'The Keepers of Names test every petitioner before granting an audience: “Identify the word that does not belong, and justify it. A right answer for the wrong reason is still the wrong answer.”',
      instructions: 'In each set identify the odd one out AND the most defensible reason.',
      body: { type: 'oddone', sets: [
        { options: ['chronicle', 'annals', 'ledger', 'gossip'], reasons: ['It is unverified and unrecorded.', 'It is the only one with a double consonant.', 'It is the only plural.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'Gossip is idle, unrecorded talk. (“Annals” also has a double consonant and is plural.)' },
        { options: ['acquiescence', 'assent', 'endorsement', 'coercion'], reasons: ['It denotes compulsion rather than agreement.', 'It is the only one that begins with a vowel.', 'It is the longest word.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'Coercion is agreement extracted by force — the opposite of consent.' },
        { options: ['excise', 'expunge', 'purge', 'reinstate'], reasons: ['It restores rather than removes.', 'It is the only one with a prefix.', 'It is the only one of Latin origin.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'Reinstate means to restore. (“Excise” and “expunge” also have prefixes.)' },
      ] },
    },
  },

  mg_tavern: {
    'A1-A2': {
      narrativeFrame: 'The Broken Bell is full of people. Today they learned that their grandparents were not who the record said. Two clerks are drinking fast.',
      instructions: 'Read what they say. Each question tests a different skill.',
      audio: { title: 'Two clerks at the Broken Bell', lines: [
        { speaker: 'Clerk 1', text: 'This is my third day of copying. The Chancellor wants a hand copy of every old record before the ceremony. He says, “The bells may lose them again.”', voiceHint: 'high' },
        { speaker: 'Clerk 2', text: 'Or maybe he wants the copies to be the only records after the ceremony.', voiceHint: 'low' },
        { speaker: 'Clerk 1', text: 'Stop. I need this job. There is a woman on Tallow Street. She lives over the book shop. She says she has the old papers. Archive people visit her all night.', voiceHint: 'high' },
        { speaker: 'Clerk 2', text: 'Mara Veyne. My mother knew her. Nobody can remember her now — but my mother remembers.', voiceHint: 'low' },
        { speaker: 'Clerk 1', text: 'The doors of the Hall close at midnight before the ceremony. If you want to speak, write your name before then.', voiceHint: 'high' },
      ] },
      body: { type: 'listening', questions: [
        { skill: 'detail', prompt: 'When do the doors of the Hall close?', options: ['At midnight before the ceremony', 'At dawn on the day of the ceremony', 'On the clerk’s third day of copying', 'When the copies are finished'], answer: 0, explanation: '“The doors of the Hall close at midnight before the ceremony.”' },
        { skill: 'speaker attitude', prompt: 'How does Clerk 1 feel when Clerk 2 talks about the Chancellor?', options: ['Afraid — she does not want trouble', 'Happy — she agrees with him', 'Bored — she is not listening', 'Angry — she wants to fight him'], answer: 0, explanation: '“Stop. I need this job.”' },
      ] },
    },
    C1: {
      narrativeFrame: 'The Broken Bell is crowded with people who have just discovered that their grandparents were not who the record claimed. Two clerks are drinking with the urgency of people who would rather not think.',
      instructions: 'Read the exchange. Each question targets a different interpretive skill.',
      audio: { title: 'Two clerks at the Broken Bell', lines: [
        { speaker: 'Clerk 1', text: 'Third day running. The Chancellor wants every restored record copied out by hand before the ceremony — “lest the bells mislay them again”, as the memorandum so delicately puts it.', voiceHint: 'high' },
        { speaker: 'Clerk 2', text: 'Lest they mislay them, or so that ours are the only versions still standing once the ink’s dry?', voiceHint: 'low' },
        { speaker: 'Clerk 1', text: 'Don’t start. I can’t afford opinions. Anyway — there’s a woman lodging above the bindery on Tallow Street who claims to hold the originals. Archive people in and out at all hours.', voiceHint: 'high' },
        { speaker: 'Clerk 2', text: 'Mara Veyne. My mother knew her. Nobody else is permitted to remember her, but my mother has never been much good at doing as she’s told.', voiceHint: 'low' },
        { speaker: 'Clerk 1', text: 'Well, the Hall’s doors close at midnight on the eve. Anyone who means to speak had better be on the register by then.', voiceHint: 'high' },
      ] },
      body: { type: 'listening', questions: [
        { skill: 'implied meaning', prompt: 'What is suggested by Clerk 1’s phrase “as the memorandum so delicately puts it”?', options: ['She suspects the official reason conceals a less innocent purpose', 'She admires the elegance of the Chancellor’s writing style', 'She believes the bells genuinely lost records in the past', 'She has not read the memorandum carefully herself'], answer: 0, explanation: 'The ironic “delicately” signals doubt about the stated motive.' },
        { skill: 'speaker attitude', prompt: 'What does Clerk 2’s description of her mother convey?', options: ['Affectionate pride in a quiet act of defiance', 'Embarrassment at her mother’s disobedience', 'Fear that her mother will be arrested', 'Indifference to whether Mara is remembered'], answer: 0, explanation: '“Never been much good at doing as she’s told” is wry and admiring.' },
      ] },
    },
  },

  mg_guild: {
    'A1-A2': {
      narrativeFrame: 'Master Durn only works from written orders. When an order is badly written, he tears it up and leaves the pieces on the floor “as a lesson”.',
      instructions: 'Tap the words in the right order to make each work order.',
      body: { type: 'builder', items: [
        { context: 'An instruction with “one by one”.', tokens: ['test', 'each', 'bell', 'one', 'by', 'one'], accepted: ['test each bell one by one'], explanation: 'Verb first; “one by one” at the end.' },
        { context: '“must not” — it is not allowed.', tokens: ['the', 'bells', 'must', 'not', 'ring', 'tonight'], accepted: ['the bells must not ring tonight'], explanation: 'must not + verb.' },
        { context: 'A sentence with “if”.', tokens: ['if', 'three', 'bells', 'agree', 'we', 'can', 'write', 'it'], accepted: ['if three bells agree we can write it', 'we can write it if three bells agree'], explanation: '“If…” can come first or second.' },
        { context: 'Why we need something: “to + verb”.', tokens: ['we', 'need', 'the', 'drawing', 'to', 'fix', 'the', 'crown'], accepted: ['we need the drawing to fix the crown'], explanation: '“to fix” tells us why.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Master Durn works only from written orders, and tears up the ill-formed ones, leaving the pieces on the floor “as a lesson” to whoever drafted them.',
      instructions: 'Rebuild each work order. Some use inversion or formal structures; some admit more than one order.',
      body: { type: 'builder', items: [
        { context: 'Inversion after a negative adverbial.', tokens: ['under', 'no', 'circumstances', 'is', 'a', 'bell', 'to', 'be', 'sealed', 'alone'], accepted: ['under no circumstances is a bell to be sealed alone'], explanation: '“Under no circumstances” + inversion; “be to” for official instructions.' },
        { context: 'A possessive relative clause.', tokens: ['bells', 'whose', 'records', 'conflict', 'shall', 'remain', 'silent'], accepted: ['bells whose records conflict shall remain silent'], explanation: '“whose” = of which.' },
        { context: 'A hypothetical with inverted “were”.', tokens: ['were', 'the', 'links', 'to', 'fail', 'the', 'record', 'would', 'fracture'], accepted: ['were the links to fail the record would fracture', 'the record would fracture were the links to fail'], explanation: '“Were… to” = if… were to.' },
        { context: 'A passive perfect participle clause.', tokens: ['having', 'been', 'relinked', 'each', 'bell', 'must', 'be', 'retuned'], accepted: ['having been relinked each bell must be retuned'], explanation: '“Having been relinked” = after it has been relinked.' },
      ] },
    },
  },

  mg_trial: {
    'A1-A2': {
      narrativeFrame: 'In the Hall of Witnesses, the bells can keep two stories of the same night. But someone must show everyone exactly where the stories disagree, and why.',
      instructions: 'For each sentence choose: fact, claim or assumption. Then find the two pairs that disagree. Then answer the questions.',
      body: { type: 'mystery',
        statements: [
          { id: 't1', who: 'The King’s announcement', text: '“Nobody lived in Graven after the autumn.”', kind: 'claim' },
          { id: 't2', who: 'Grain book', text: 'Grain for 209 people went to Graven in the second week of Frost.', kind: 'fact' },
          { id: 't3', who: 'A man from the palace', text: '“The King never allowed attacks without orders.”', kind: 'assumption' },
          { id: 't4', who: 'The envoy’s letter', text: 'The commander attacked “without your order”.', kind: 'fact' },
          { id: 't5', who: 'Chancellor Vale', text: '“The removed people agreed to it.”', kind: 'claim' },
          { id: 't6', who: 'Neris’s envelope', text: 'Some agreement papers have the same handwriting as the order.', kind: 'fact' },
        ],
        contradictions: [['t1', 't2'], ['t5', 't6']],
        questions: [
          { prompt: 'Which sentence is the weakest proof?', options: ['The palace man’s idea about what the King “never” allowed', 'The grain book', 'The envoy’s letter', 'The handwriting on the papers'], answer: 0, explanation: 'It is only an idea about the King. It is not a record.' },
          { prompt: 'What does the handwriting show about the Chancellor’s words?', options: ['They are not true for all the removed people', 'Nobody ever agreed to be removed', 'All the agreement papers are real', 'The Chancellor wrote every order himself'], answer: 0, explanation: 'Some papers were false, so not everyone agreed. Some real ones may still exist.' },
        ] },
    },
    C1: {
      narrativeFrame: 'In the Hall of Witnesses, the bells can sustain two versions of the same night only if someone demonstrates, publicly and precisely, where they diverge and why.',
      instructions: 'Classify each statement as fact, claim or assumption. Identify the two contradictory pairs. Then answer the questions.',
      body: { type: 'mystery',
        statements: [
          { id: 't1', who: 'Royal Proclamation', text: '“The settlement of Graven had stood deserted since the preceding autumn.”', kind: 'claim' },
          { id: 't2', who: 'Grain register', text: 'Provisions for 209 persons were dispatched to Graven in the second week of Frost.', kind: 'fact' },
          { id: 't3', who: 'A courtier', text: '“His Majesty would never have countenanced an unsanctioned assault.”', kind: 'assumption' },
          { id: 't4', who: 'Envoy’s letter', text: 'The commander proceeded “without your order”.', kind: 'fact' },
          { id: 't5', who: 'Chancellor Vale', text: '“Those excluded gave their informed consent to removal.”', kind: 'claim' },
          { id: 't6', who: 'Neris’s envelope', text: 'Several consent forms are in the same hand as the exclusion order itself.', kind: 'fact' },
        ],
        contradictions: [['t1', 't2'], ['t5', 't6']],
        questions: [
          { prompt: 'Why is the courtier’s statement the weakest piece of evidence?', options: ['It infers conduct from presumed character rather than recording events', 'It contradicts the envoy’s letter on the date of the attack', 'It was made under oath and later withdrawn', 'It relies on a document that has since been redacted'], answer: 0, explanation: '“Would never have countenanced” is an assumption about character.' },
          { prompt: 'What, precisely, does the handwriting evidence establish about the Chancellor’s claim?', options: ['That it cannot hold as a general statement about all the excluded', 'That no genuine consent was ever given by anyone', 'That every consent form in the archive is a forgery', 'That the Chancellor personally forged each order'], answer: 0, explanation: 'Some forms are forged; that defeats the universal claim without proving no one consented.' },
        ] },
    },
  },

  mg_accord: {
    'A1-A2': {
      narrativeFrame: 'Four groups. Sixteen wishes on cards, all over the table of the Hall. Before anyone can agree, someone must sort out who wants what.',
      instructions: 'Find four groups: what the Royal Concord wants, what the Open Archive wants, what the Uncounted want and what the Keepers want.',
      body: { type: 'connections', mistakes: 4, groups: [
        { name: 'The Royal Concord: order', words: ['order', 'peace', 'rules', 'safety'], explanation: 'Keep the country calm and the system working.' },
        { name: 'The Open Archive: the truth out', words: ['truth', 'answers', 'justice', 'names'], explanation: 'Show everything and make someone answer for it.' },
        { name: 'The Uncounted: their own choice', words: ['freedom', 'choice', 'quiet', 'home'], explanation: 'To decide for themselves if they are remembered.' },
        { name: 'The Keepers: a record that works', words: ['checks', 'care', 'repair', 'tools'], explanation: 'A correct record that can survive disagreement.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Four factions; sixteen demands inked on cards and flung across the table of the Hall. Before anyone can reach an accord, someone must establish who is asking for what.',
      instructions: 'Find four groups: the demands of the Royal Concord, the Open Archive, the Uncounted and the Keepers. Several words could plausibly belong to two factions.',
      body: { type: 'connections', mistakes: 4, groups: [
        { name: 'The Royal Concord: order', words: ['cohesion', 'sovereignty', 'deterrence', 'hierarchy'], explanation: 'A unified realm held together from the top.' },
        { name: 'The Open Archive: disclosure', words: ['disclosure', 'redress', 'scrutiny', 'candour'], explanation: 'Everything brought to light and wrongs put right.' },
        { name: 'The Uncounted: self-determination', words: ['autonomy', 'discretion', 'sanctuary', 'non-interference'], explanation: 'The right to be left alone — or left out.' },
        { name: 'The Keepers: a working record', words: ['rigour', 'provenance', 'stewardship', 'impartiality'], explanation: 'A record that is accurate, traceable and fairly kept.' },
      ] },
    },
  },

  mg_mechanism: {
    'A1-A2': {
      narrativeFrame: 'Durn and Ilse must connect three bells in the new design. Each bell needs a different group and a different keeper. Ilse reads the rules. Durn holds the tools.',
      instructions: 'Use the rules to find each bell’s group and keeper. Use each one once.',
      body: { type: 'logic',
        rowCategory: { name: 'Bell', items: ['Blackhollow', 'Hollowmere', 'Cathedral'] },
        columns: [{ name: 'Group', items: ['moor', 'forest', 'city'] }, { name: 'Keeper', items: ['Agnes', 'Wenna', 'Iris'] }],
        clues: [
          'The Blackhollow bell is in the moor group.',
          'Wenna keeps the forest bell.',
          'Iris does not keep the moor bell.',
          'The Hollowmere bell is not in the city group.',
        ],
        constraints: [{ is: ['Blackhollow', 'moor'] }, { is: ['Wenna', 'forest'] }, { not: ['Iris', 'moor'] }, { not: ['Hollowmere', 'city'] }],
        solution: { Blackhollow: ['moor', 'Agnes'], Hollowmere: ['forest', 'Wenna'], Cathedral: ['city', 'Iris'] },
        question: { prompt: 'Who keeps the Blackhollow bell?', options: ['Agnes', 'Wenna', 'Iris', 'Nobody'], answer: 0, explanation: 'Wenna has the forest bell and Iris cannot have the moor bell, so Agnes keeps Blackhollow.' } },
    },
    C1: {
      narrativeFrame: 'Durn and Ilse must relink four bells in the new design, each to a different group of neighbours and a different keeper. Ilse reads out the conditions; Durn, spanner in hand, objects to most of them.',
      instructions: 'Deduce each bell’s group and keeper. Each is used exactly once. Note that no clue tells you directly where Blackhollow belongs.',
      body: { type: 'logic',
        rowCategory: { name: 'Bell', items: ['Blackhollow', 'Hollowmere', 'North Bridge', 'Cathedral'] },
        columns: [{ name: 'Group', items: ['moor', 'forest', 'river', 'city'] }, { name: 'Keeper', items: ['Agnes', 'Wenna', 'Aldric', 'Iris'] }],
        clues: [
          'The North Bridge bell belongs to the river group.',
          'The Blackhollow bell belongs neither to the forest group nor to the city group.',
          'The Hollowmere bell is not in the city group.',
          'Aldric keeps the river bell.',
          'Agnes keeps neither the forest bell nor the city bell.',
          'The forest bell is kept by Wenna or by Agnes.',
        ],
        constraints: [
          { is: ['North Bridge', 'river'] }, { not: ['Blackhollow', 'forest'] }, { not: ['Blackhollow', 'city'] }, { not: ['Hollowmere', 'city'] },
          { is: ['Aldric', 'river'] }, { not: ['Agnes', 'forest'] }, { not: ['Agnes', 'city'] }, { oneOf: ['forest', ['Wenna', 'Agnes']] },
        ],
        solution: { Blackhollow: ['moor', 'Agnes'], Hollowmere: ['forest', 'Wenna'], 'North Bridge': ['river', 'Aldric'], Cathedral: ['city', 'Iris'] },
        question: { prompt: 'Who keeps the Cathedral bell?', options: ['Iris', 'Agnes', 'Wenna', 'Aldric'], answer: 0, explanation: 'Blackhollow must be moor, so Hollowmere is forest (Wenna) and Cathedral is city; Agnes cannot keep the city bell, so Iris does.' } },
    },
  },

  mg_kingwords: {
    'A1-A2': {
      narrativeFrame: 'The Hall is arguing. The King sits with you and plays an old court game: match the start of a phrase with its end. “My teachers used it,” he says. “It is the last thing I was good at.”',
      instructions: 'Turn over two cards at a time. Match each verb with the words that go with it.',
      body: { type: 'memory', relation: 'verb + noun', pairs: [
        { a: 'make', b: 'a mistake' }, { a: 'tell', b: 'a story' }, { a: 'take', b: 'a seat' },
        { a: 'ask', b: 'a question' }, { a: 'write', b: 'a letter' }, { a: 'play', b: 'a game' },
      ] },
    },
    C1: {
      narrativeFrame: 'While the Hall argues, the King sits with you and plays an old court game of matching phrases. “My tutors swore by it,” he says. “It may be the last thing I was ever any good at.”',
      instructions: 'Turn over two cards at a time and match each verb with its formal collocate.',
      body: { type: 'memory', relation: 'formal verb + noun collocations', pairs: [
        { a: 'lodge', b: 'a complaint' }, { a: 'exercise', b: 'discretion' }, { a: 'harbour', b: 'a grudge' },
        { a: 'set', b: 'a precedent' }, { a: 'wield', b: 'influence' }, { a: 'forge', b: 'an alliance' },
      ] },
    },
  },

  mg_release: {
    'A1-A2': {
      narrativeFrame: 'If the Hall agrees, the witnesses in “protective custody” — kept by soldiers “for their safety” — can go home. Iris Penn will not stamp an order with even one mistake.',
      instructions: 'Read each line. If it is correct, mark it “correct”. If not, click the wrong word and write the correct word.',
      body: { type: 'detective', sentences: [
        { text: 'The people on this list is free to go home.', error: { wrong: 'is', corrections: ['are'] }, explanation: 'The people (plural) are.' },
        { text: 'They did nothing wrong.', explanation: 'Correct.' },
        { text: 'The soldiers must open the doors today.', explanation: 'Correct.' },
        { text: 'The King sign this order yesterday.', error: { wrong: 'sign', corrections: ['signed'] }, explanation: '“Yesterday” — past simple: signed.' },
        { text: 'Nobody can punish them for speaking.', explanation: 'Correct.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Should the Hall reach agreement, the witnesses held in “protective custody” will be released. Iris Penn has made it clear that she will not stamp an order containing a single error.',
      instructions: 'Each clause is either correct or contains one error. Mark correct clauses, or click the faulty word and supply the correction.',
      body: { type: 'detective', sentences: [
        { text: 'Neither the Crown nor its officers is entitled to detain the persons named below.', error: { wrong: 'is', corrections: ['are'] }, explanation: 'With neither… nor, the verb agrees with the nearer subject: officers are.' },
        { text: 'Irregardless of any prior instruction, they shall be released forthwith.', error: { wrong: 'Irregardless', corrections: ['regardless', 'Regardless'] }, explanation: '“Irregardless” is non-standard; use “regardless”.' },
        { text: 'No witness who has given evidence shall suffer any penalty on that account.', explanation: 'Correct.' },
        { text: 'The Hall requests that this order is read aloud at every gate.', error: { wrong: 'is', corrections: ['be'] }, explanation: 'Mandative subjunctive after “requests that”: be read.' },
        { text: 'Seldom has an order of this kind been issued in the kingdom’s history.', explanation: 'Correct — inversion after “seldom”.' },
      ] },
    },
  },
};
