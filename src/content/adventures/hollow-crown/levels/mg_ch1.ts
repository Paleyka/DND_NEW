import type { LevelMap } from './ex_ch1';

/**
 * A1–A2 and C1 versions of the Chapter I mini-games. Each level has its own word bank: no target word
 * is shared with another level of the same game. Hidden objectives keep the same flag at every level.
 */
export const LV_MG_CH1: LevelMap = {
  mg_duel: {
    'A1-A2': {
      narrativeFrame: 'Sorrel puts a slate on the table. “Dark to dawn. Change one letter at a time. Every step is a real word. Be fast and the money is yours.”',
      instructions: 'Change DARK into DAWN. Change one letter each time. Every step must be a real English word.',
      body: { type: 'ladder', start: 'dark', end: 'dawn', maxSteps: 2, clues: ['To repair a hole in a sock with a needle and wool.'] },
    },
    C1: {
      narrativeFrame: 'Sorrel Vane slaps a slate on the table. “Fire to mist, four moves, one letter at a time — every rung a real word. Beat my time and the pot is yours.”',
      instructions: 'Transform FIRE into MIST, one letter per step, in no more than four steps. Every intermediate form must be a genuine English word.',
      body: { type: 'ladder', start: 'fire', end: 'mist', maxSteps: 4, clues: ['Of high quality; also, a sum imposed as a penalty.', 'An excavation from which ore is extracted; also, a possessive pronoun.', 'An establishment where coins are struck — or an aromatic herb.'] },
    },
  },

  mg_beneath: {
    'A1-A2': {
      narrativeFrame: 'Under the writing box there is a second letter in a simple code. Every letter has moved three places.',
      instructions: 'Each letter in the code is three letters later in the alphabet (A→D, B→E…). Write the real letter under each code letter. Then answer the questions.',
      body: { type: 'cryptogram', cipher: 'caesar', shift: 3, given: ['T', 'E', 'H'],
        plaintext: 'TELL THEM I WENT AWAY HAPPY DO NOT TELL THEM WHY',
        followUp: [
          { prompt: 'What does the writer want people to say?', options: ['That she went away happy', 'That she is coming home soon', 'That the soldiers took her', 'That she is angry with them'], answer: 0, explanation: '“Tell them I went away happy.”' },
          { prompt: 'Why does she write “do not tell them why”, probably?', options: ['The real reason is secret and may be dangerous.', 'She forgot the reason for leaving.', 'The reason is boring and not important.', 'She wants people to ask her family.'], answer: 0, explanation: 'Compare letter B: the family were in danger. Silence protects people.' },
        ],
        signature: { text: 'M V', flag: 'beneath_signed' } },
    },
    C1: {
      narrativeFrame: 'Beneath the lining of the writing box lies a second letter, enciphered in a shifted alphabet any archivist’s child would master before her letters.',
      instructions: 'Decode the message (each letter has been moved the same number of places; two letters are given). Then answer the questions on what the writer means.',
      body: { type: 'cryptogram', cipher: 'caesar', shift: 9, given: ['S', 'A'],
        plaintext: 'SHOULD ANYONE ASK WHETHER I WENT OF MY OWN ACCORD SAY YES SHOULD THEY ASK WHAT ACCORD MEANT THAT WINTER SAY NOTHING',
        followUp: [
          { prompt: 'What is the force of the writer’s play on the word “accord”?', options: [
            'She left “willingly” only in the narrow sense that winter permitted',
            'She left because of a formal agreement she had signed freely',
            'She left in harmony with her family’s wishes and blessing',
            'She left because the village had reached a public consensus'],
            answer: 0, explanation: '“Of my own accord” = voluntarily; the winter’s “accord” was the Silence. Her consent existed only within its pressure.' },
          { prompt: 'Why might silence serve the writer better than an explanation?', options: [
            'An explanation would expose those who gave it to reprisal',
            'An explanation would contradict the deed to the house',
            'An explanation would reveal where she is now living',
            'An explanation would be impossible for the village to verify'],
            answer: 0, explanation: 'Compare letter B: the aunt signed because of what “would become of the others”.' },
        ],
        signature: { text: 'M V', flag: 'beneath_signed' } },
    },
  },

  mg_chest: {
    'A1-A2': {
      narrativeFrame: 'The old chest has no lock. There is a crossword on the lid. When all the words are right, the lid opens.',
      instructions: 'Read each clue and write the word. Words share letters where they cross.',
      body: { type: 'crossword', entries: [
        { answer: 'LETTER', clue: 'You write it and send it to a friend.' },
        { answer: 'NAME', clue: 'What people call you: Thomas, Lysa, Elara…' },
        { answer: 'PAPER', clue: 'You write on it.' },
        { answer: 'CANDLE', clue: 'It gives light. It is made of wax.' },
        { answer: 'TABLE', clue: 'You put your plate on it when you eat.' },
        { answer: 'HOUSE', clue: 'A building where a family lives.' },
      ], secret: { word: 'trace', clue: 'Hidden objective: the shaded letters spell what every record leaves behind.', flag: 'chest_secret' } },
    },
    C1: {
      narrativeFrame: 'The chest has no lock — only a crossword incised into the lid. Complete it and the lid rises of its own accord.',
      instructions: 'Solve each clue. Letters are shared where entries intersect.',
      body: { type: 'crossword', entries: [
        { answer: 'PROVENANCE', clue: 'The documented history of an object’s origin and ownership.' },
        { answer: 'AFFIDAVIT', clue: 'A written statement confirmed on oath, for use as evidence.' },
        { answer: 'PALIMPSEST', clue: 'A manuscript written over an earlier text that has been partly erased.' },
        { answer: 'REDACT', clue: 'To obscure sensitive passages before a document is released.' },
        { answer: 'CUSTODIAN', clue: 'A person entrusted with safeguarding something, such as an archive.' },
        { answer: 'ANNOTATION', clue: 'A note added to a text by way of comment or explanation.' },
      ], secret: { word: 'trace', clue: 'Hidden objective: the shaded letters spell what every record leaves behind.', flag: 'chest_secret' } },
    },
  },

  mg_memorykinds: {
    'A1-A2': {
      narrativeFrame: 'Sister Agnes teaches the children with sixteen word tiles. “Four kinds of memory,” she says: “what we owe, what we can prove, what we hide, and what we honour.”',
      instructions: 'Find four groups of four words: things we owe, things that prove something, ways to hide, and ways to honour the dead. Some words look like they fit two groups — think carefully.',
      body: { type: 'connections', mistakes: 4, groups: [
        { name: 'What we owe', words: ['loan', 'rent', 'promise', 'bill'], explanation: 'Each one means you must pay or do something later.' },
        { name: 'What we can prove', words: ['paper', 'stamp', 'witness', 'signature'], explanation: 'You can show each one to prove a fact.' },
        { name: 'What we hide', words: ['mask', 'secret', 'lie', 'hood'], explanation: 'Each one hides the truth, or a face.' },
        { name: 'What we honour', words: ['grave', 'flowers', 'candle', 'song'], explanation: 'We use them to remember people who died. They do not prove anything.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Sister Agnes sets out sixteen tiles. “Four kinds of memory,” she says: “what binds us, what substantiates, what conceals, and what commemorates.”',
      instructions: 'Find four groups of four: obligation, evidence, concealment and remembrance. Several words have a second meaning that points to another group.',
      body: { type: 'connections', mistakes: 4, groups: [
        { name: 'Obligation — what binds us', words: ['liability', 'covenant', 'onus', 'undertaking'], explanation: '“Undertaking” is also an old word for arranging funerals — a trap pointing to remembrance.' },
        { name: 'Evidence — what substantiates', words: ['corroboration', 'attestation', 'exhibit', 'deposition'], explanation: 'An “exhibit” is also a display — but in court it is an item of evidence.' },
        { name: 'Concealment — what hides', words: ['obfuscation', 'subterfuge', 'pseudonym', 'whitewash'], explanation: 'To whitewash is to cover up wrongdoing.' },
        { name: 'Remembrance — what commemorates', words: ['commemoration', 'elegy', 'relic', 'cenotaph'], explanation: 'A cenotaph honours those whose remains lie elsewhere — like the dead of Graven.' },
      ] },
    },
  },

  mg_schools: {
    'A1-A2': {
      narrativeFrame: 'Fenn puts every job in his workshop into one of four “schools”: mix, heat, separate, contain. He has lost the key, and sixteen labels are mixed up in a box.',
      instructions: 'Find four groups of four: ways to mix, ways to heat, ways to separate, and containers.',
      body: { type: 'connections', mistakes: 4, groups: [
        { name: 'Ways to mix', words: ['shake', 'beat', 'add', 'join'], explanation: 'All put things together. (“Beat” also means to hit — a trap.)' },
        { name: 'Ways to heat', words: ['cook', 'warm', 'burn', 'fry'], explanation: 'All use fire or heat — “burn” is too much!' },
        { name: 'Ways to separate', words: ['sort', 'peel', 'drain', 'pick'], explanation: 'All take one thing away from another.' },
        { name: 'Containers', words: ['cup', 'jar', 'bottle', 'jug'], explanation: 'You keep or pour liquids from them.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Fenn classifies every operation into four “schools” and has, characteristically, mislaid the key. Sixteen labels lie in a heap.',
      instructions: 'Find four groups: ways to combine, ways to apply heat, ways to separate, and vessels. Watch for words with a second, unrelated meaning.',
      body: { type: 'connections', mistakes: 4, groups: [
        { name: 'Ways to combine', words: ['amalgamate', 'emulsify', 'homogenise', 'incorporate'], explanation: 'Each brings substances into one mixture.' },
        { name: 'Ways to apply heat', words: ['sear', 'anneal', 'caramelise', 'scald'], explanation: 'Annealing heats metal and lets it cool slowly — Fenn’s bell fragments.' },
        { name: 'Ways to separate', words: ['decant', 'winnow', 'leach', 'skim'], explanation: 'To winnow is to separate grain from chaff — figuratively, truth from noise.' },
        { name: 'Vessels', words: ['alembic', 'retort', 'beaker', 'ampoule'], explanation: '“Retort” is also a sharp reply — a trap.' },
      ] },
    },
  },

  mg_labels: {
    'A1-A2': {
      narrativeFrame: 'Somebody mixed up all the labels on Beatrice’s boxes in the night.',
      instructions: 'Put the letters in the right order. The sentence tells you what is in the box.',
      body: { type: 'scramble', items: [
        { context: 'You wear it on your head: ______.', answers: ['hat'], explanation: 'HAT.' },
        { context: 'You wash your hands with it: ______.', answers: ['soap'], explanation: 'SOAP.' },
        { context: 'You wear them on your feet: ______.', answers: ['boots'], explanation: 'BOOTS.' },
        { context: 'A warm thing you wear over your clothes in winter: ______.', answers: ['coat'], explanation: 'COAT.' },
        { context: 'You carry things in it: ______.', answers: ['bag'], explanation: 'BAG.' },
        { context: 'You sleep under it at night: ______.', answers: ['blanket'], explanation: 'BLANKET.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Overnight every label on Beatrice’s crates was scrambled. Osric claims it proves she cannot run a stall; Beatrice suspects it proves someone wants him to say so.',
      instructions: 'Unscramble each label using the definition.',
      body: { type: 'scramble', items: [
        { context: 'Rich fabric woven with raised patterns, often in gold or silver thread: ______.', answers: ['brocade'], explanation: 'BROCADE.' },
        { context: 'A reversible patterned fabric, typically of linen or silk: ______.', answers: ['damask'], explanation: 'DAMASK — named after Damascus.' },
        { context: 'Small sewing goods such as buttons, hooks and tape — or the shop that sells them: ______.', answers: ['haberdashery'], explanation: 'HABERDASHERY.' },
        { context: 'An earthy pigment ranging from pale yellow to brownish red: ______.', answers: ['ochre', 'ocher'], explanation: 'OCHRE.' },
        { context: 'Delicate ornamental work of fine twisted metal wire: ______.', answers: ['filigree'], explanation: 'FILIGREE.' },
        { context: 'Cloth so fine and light it resembles a spider’s web: ______.', answers: ['gossamer'], explanation: 'GOSSAMER.' },
      ] },
    },
  },

  mg_chalk: {
    'A1-A2': {
      narrativeFrame: 'The wall in Tanner’s Alley is covered in chalk letters. Pell says there are secret words in them.',
      instructions: 'Find each word. Click the first and the last letter of the word. Words go across or down.',
      body: { type: 'wordsearch', size: 10, seed: 211, diagonal: false, targets: [
        { word: 'safe', clue: 'Not in danger.' },
        { word: 'hide', clue: 'To go where nobody can see you.' },
        { word: 'run', clue: 'To move very fast on your legs.' },
        { word: 'help', clue: 'What you ask for when you are in trouble.' },
        { word: 'door', clue: 'You open it to go into a house.' },
        { word: 'home', clue: 'The place where you live.' },
      ], bonus: { word: 'lantern', clue: 'A hidden sign: what is drawn on the gateposts of safe houses?', flag: 'knows_refuge_sign' } },
    },
    C1: {
      narrativeFrame: 'The wall of Tanner’s Alley is a palimpsest of children’s chalk. Pell maintains that the Uncounted embed directions in it — for those who know which words to look for.',
      instructions: 'Find each word from its definition. Click its first and last letters. Words run across, down or diagonally.',
      body: { type: 'wordsearch', size: 12, seed: 509, diagonal: true, targets: [
        { word: 'sanctuary', clue: 'A place of refuge, traditionally one where pursuers may not follow.' },
        { word: 'asylum', clue: 'Protection granted to someone fleeing persecution.' },
        { word: 'evade', clue: 'To escape or avoid, especially by cleverness.' },
        { word: 'covert', clue: 'Not openly acknowledged or displayed.' },
        { word: 'haven', clue: 'A place of safety (literally, a harbour).' },
        { word: 'abscond', clue: 'To leave hurriedly and secretly, typically to avoid arrest.' },
      ], bonus: { word: 'lantern', clue: 'A hidden sign: what is chalked on the gateposts of safe houses?', flag: 'knows_refuge_sign' } },
    },
  },

  mg_recipe: {
    'A1-A2': {
      narrativeFrame: 'A customer tore up Fenn’s recipe. All the words are here, but in the wrong order.',
      instructions: 'Tap the words in the right order to make each instruction.',
      body: { type: 'builder', items: [
        { context: 'An instruction.', tokens: ['put', 'the', 'herbs', 'in', 'the', 'pot'], accepted: ['put the herbs in the pot'], explanation: 'Verb first: Put + the herbs + in the pot.' },
        { context: 'A negative instruction.', tokens: ['do', 'not', 'touch', 'the', 'hot', 'pan'], accepted: ['do not touch the hot pan'], explanation: 'Do not + verb.' },
        { context: 'First… then…', tokens: ['first', 'wash', 'the', 'herbs', 'then', 'cut', 'them'], accepted: ['first wash the herbs then cut them'], explanation: 'First…, then… shows the order.' },
        { context: 'A reason with “because”.', tokens: ['add', 'honey', 'because', 'it', 'is', 'bitter'], accepted: ['add honey because it is bitter', 'because it is bitter add honey'], explanation: '“Because” gives the reason.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Fenn’s recipe for a clarity draught was shredded by a customer who objected to the price. Every word survives; the syntax does not.',
      instructions: 'Rebuild each instruction. Several use inversion or other advanced structures; some admit more than one order.',
      body: { type: 'builder', items: [
        { context: 'Inversion after a negative adverbial.', tokens: ['on', 'no', 'account', 'should', 'the', 'flask', 'be', 'left', 'unattended'], accepted: ['on no account should the flask be left unattended'], explanation: '“On no account” + auxiliary inversion.' },
        { context: 'A perfect participle clause.', tokens: ['having', 'strained', 'the', 'liquid', 'allow', 'it', 'to', 'cool'], accepted: ['having strained the liquid allow it to cool'], explanation: '“Having strained…” = after you have strained.' },
        { context: 'A mixed conditional with inversion.', tokens: ['had', 'the', 'herbs', 'been', 'fresher', 'the', 'draught', 'would', 'be', 'clearer'], accepted: ['had the herbs been fresher the draught would be clearer', 'the draught would be clearer had the herbs been fresher'], explanation: 'Past condition, present result.' },
        { context: 'The mandative subjunctive.', tokens: ['fenn', 'insists', 'that', 'the', 'mixture', 'be', 'stirred', 'gently'], accepted: ['fenn insists that the mixture be stirred gently'], explanation: 'After “insists that”: base form be.' },
        { context: 'A conditional with “should”-inversion.', tokens: ['should', 'it', 'turn', 'cloudy', 'discard', 'it', 'at', 'once'], accepted: ['should it turn cloudy discard it at once', 'discard it at once should it turn cloudy'], explanation: '“Should it turn…” = if it turns.' },
      ] },
    },
  },

  mg_contract: {
    'A1-A2': {
      narrativeFrame: 'The bells copy a contract perfectly. Osric’s copy has mistakes. So somebody copied it by hand — not long ago.',
      instructions: 'Read each sentence. If it is correct, mark it “correct”. If not, click the wrong word and write the correct word.',
      body: { type: 'detective', sentences: [
        { text: 'This agreement is between Osric Mott and Edwin Molle.', explanation: 'Correct.' },
        { text: 'Osric give Edwin forty silver crowns.', error: { wrong: 'give', corrections: ['gives', 'gave'] }, explanation: 'Osric (he) gives — present simple with -s.' },
        { text: 'Edwin will buy wool with the money.', explanation: 'Correct.' },
        { text: 'If Edwin does not pay, Osric can takes the stall.', error: { wrong: 'takes', corrections: ['take'] }, explanation: 'After “can”, use the base verb: can take.' },
        { text: 'If Edwin dies, the new owner must pays.', error: { wrong: 'pays', corrections: ['pay'] }, explanation: 'After “must”, use the base verb: must pay.' },
        { text: 'It was signed two years after the Winter of Silence.', explanation: 'Correct here — but look at the first line of the contract: it was made one year BEFORE. One contract, two dates.' },
      ] },
    },
    C1: {
      narrativeFrame: 'A registered contract is reproduced verbatim by the bells. Osric’s copy contains errors — evidence that someone copied it by hand, and recently.',
      instructions: 'Each clause either is correct or contains one error. Mark correct clauses, or click the faulty word and supply the correction.',
      body: { type: 'detective', sentences: [
        { text: 'The Lender has advanced to the Borrower the sum of forty silver crowns, to be applied solely to the purchase of wool.', explanation: 'Correct.' },
        { text: 'Should the Borrower die before repayment, liability shall pass to whomever inherits the stall.', error: { wrong: 'whomever', corrections: ['whoever', 'whosoever'] }, explanation: 'The pronoun is the subject of “inherits”: whoever.' },
        { text: 'Neither the Lender nor his agents is entitled to any right over the Borrower’s house.', error: { wrong: 'is', corrections: ['are'] }, explanation: 'With neither… nor, the verb agrees with the nearer subject: agents are.' },
        { text: 'A waiver so registered shall be irrevocable, and no subsequent claim may be founded upon it.', explanation: 'Correct.' },
        { text: 'The Lender shall be entitled to take possession of the stall to the value of the debt and to no greater value.', explanation: 'Correct.' },
        { text: 'This copy has been made faithful from the registered original.', error: { wrong: 'faithful', corrections: ['faithfully'] }, explanation: 'An adverb is needed to modify “made”: faithfully. (The claim is false in any case — compare the two dates in the original.)' },
      ] },
    },
  },

  mg_riddles: {
    'A1-A2': {
      narrativeFrame: 'There are four riddles on the noticeboard: “In each line, one word is different. Say why.”',
      instructions: 'In each line, choose the word that is different AND the reason.',
      body: { type: 'oddone', sets: [
        { options: ['open', 'close', 'shut', 'lock'], reasons: ['It lets people in; the others keep people out.', 'It is the shortest word.', 'It is a colour.'], accepted: [{ odd: 0, reason: 0 }], explanation: 'Close, shut and lock keep a door closed. “Open” is the opposite. (Three words have four letters, so “shortest” does not work.)' },
        { options: ['baker', 'farmer', 'soldier', 'bread'], reasons: ['It is a thing, not a person.', 'It has five letters.', 'It is a place.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'Bread is food; the others are people. “Baker” also has five letters.' },
        { options: ['happy', 'glad', 'pleased', 'angry'], reasons: ['It is a bad feeling; the others are good feelings.', 'It starts with a vowel.', 'It is the longest word.'], accepted: [{ odd: 3, reason: 0 }, { odd: 3, reason: 1 }], explanation: 'Angry is a bad feeling. It is also the only word starting with a vowel — a weak but true reason.' },
        { options: ['buy', 'pay', 'sell', 'sleep'], reasons: ['It is not about money.', 'It has five letters.', 'It is a noun.'], accepted: [{ odd: 3, reason: 0 }, { odd: 3, reason: 1 }], explanation: 'Sleep has nothing to do with money (and it is the only five-letter word).' },
      ] },
    },
    C1: {
      narrativeFrame: 'Four riddles are pinned to the noticeboard: “In each line one does not belong. A reason is worth more than a guess.”',
      instructions: 'In each set identify the odd one out AND the best reason. Some sets admit more than one defensible answer.',
      body: { type: 'oddone', sets: [
        { options: ['expunge', 'efface', 'obliterate', 'commemorate'], reasons: ['It preserves memory rather than destroying it.', 'It is the only one with a Latin root.', 'It is the only verb.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'The other three mean erase. All four are verbs of Latin origin, so the other reasons fail.' },
        { options: ['testimony', 'deposition', 'affidavit', 'hearsay'], reasons: ['It is second-hand and generally carries little weight as proof.', 'It is the only compound word.', 'It is the only countable noun.'], accepted: [{ odd: 3, reason: 0 }, { odd: 3, reason: 1 }], explanation: 'Hearsay reports what someone else said. (It is also the only compound — hear + say.)' },
        { options: ['voluntarily', 'spontaneously', 'wholeheartedly', 'grudgingly'], reasons: ['It implies reluctance.', 'It has the most letters.', 'It is the only adverb.'], accepted: [{ odd: 3, reason: 0 }], explanation: '“Grudgingly” means unwillingly. “Wholeheartedly” is longer, and all four are adverbs.' },
        { options: ['bequeath', 'mortgage', 'pawn', 'pledge'], reasons: ['It transfers property without securing a debt.', 'It is the only one that cannot be used as a noun.', 'It is the only one connected with money.'], accepted: [{ odd: 0, reason: 0 }, { odd: 0, reason: 1 }], explanation: 'Mortgage, pawn and pledge secure a loan; bequeath gives property in a will. It is also the only one that is never a noun.' },
      ] },
    },
  },

  mg_stones: {
    'A1-A2': {
      narrativeFrame: 'Pip and Moll play a game with flat stones by the well. Each stone has a word. Each word has an opposite.',
      instructions: 'Turn over two stones at a time. Find each word and its opposite.',
      body: { type: 'memory', relation: 'opposites', pairs: [
        { a: 'big', b: 'small' }, { a: 'day', b: 'night' }, { a: 'old', b: 'new' },
        { a: 'early', b: 'late' }, { a: 'full', b: 'empty' }, { a: 'happy', b: 'sad' },
      ] },
    },
    C1: {
      narrativeFrame: 'Pip and Moll play with flat stones at the well’s edge: each word has a twin that means the same “in a different voice” — one for courts, one for kitchens.',
      instructions: 'Turn over two stones at a time. Match each formal verb with its everyday phrasal equivalent.',
      body: { type: 'memory', relation: 'formal verb ↔ phrasal verb', pairs: [
        { a: 'ascertain', b: 'find out' }, { a: 'tolerate', b: 'put up with' }, { a: 'investigate', b: 'look into' },
        { a: 'abandon', b: 'give up' }, { a: 'deceive', b: 'take in' }, { a: 'recover', b: 'get over' },
      ] },
    },
  },

  mg_assistant: {
    'A1-A2': {
      narrativeFrame: 'Fenn puts one word on every bottle. “The word must be right,” he says.',
      instructions: 'Choose a beginning (or none) and an ending (or none) so that the word fits the sentence.',
      body: { type: 'wordbuild', items: [
        { sentence: 'The baker is very ______. She always helps people.', root: 'help', prefixes: ['un', 'dis'], suffixes: ['ful', 'less', 'er'], answers: ['helpful'], explanation: 'help + -ful = helpful.' },
        { sentence: 'Be ______! The floor is wet.', root: 'care', prefixes: ['un', 'dis'], suffixes: ['ful', 'less', 'ing'], answers: ['careful'], explanation: 'care + -ful = careful.' },
        { sentence: 'The soldier is not kind. He is ______.', root: 'kind', prefixes: ['un', 'dis', 'in'], suffixes: ['ly', 'ness', 'er'], answers: ['unkind'], explanation: 'un- (not) + kind.' },
        { sentence: 'Thomas rings the bell. He is the bell ______.', root: 'ring', prefixes: ['un', 're'], suffixes: ['er', 'ful', 'ly'], answers: ['ringer'], explanation: 'ring + -er = a person who rings.' },
        { sentence: 'Speak ______. The baby is sleeping.', root: 'quiet', prefixes: ['un', 'dis'], suffixes: ['ly', 'er', 'ness'], answers: ['quietly'], explanation: 'quiet + -ly = how you speak.' },
        { sentence: 'The door is ______. You can go in.', root: 'lock', prefixes: ['un', 'dis', 're'], suffixes: ['ed', 'er', 'ing'], answers: ['unlocked'], explanation: 'un- + lock + -ed = not locked.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Fenn labels every bottle with a single word, and the word must be exact: “A wrong label,” he says, “is a poison with impeccable manners.”',
      instructions: 'Combine a prefix (or none), the root and a suffix (or none) to produce the word the sentence requires.',
      body: { type: 'wordbuild', items: [
        { sentence: 'The grain figures are ______: nobody can seriously question them.', root: 'dispute', prefixes: ['in', 'un', 'non'], suffixes: ['able', 'ed', 'ant'], answers: ['indisputable'], explanation: 'in- + dispute + -able (the e drops).' },
        { sentence: 'The Hall demanded ______ from those who signed the orders.', root: 'account', prefixes: ['dis', 'mis', 'un'], suffixes: ['ability', 'ant', 'ing'], answers: ['accountability'], explanation: 'account + -ability: being answerable.' },
        { sentence: 'The two versions of that night were ______, so the bells fell silent.', root: 'reconcile', prefixes: ['ir', 'un', 'dis'], suffixes: ['able', 'ation', 'ed'], answers: ['irreconcilable'], explanation: 'ir- + reconcile + -able: impossible to make consistent.' },
        { sentence: 'A release of records on this scale was ______ in the kingdom’s history.', root: 'precedent', prefixes: ['un', 'non', 'anti'], suffixes: ['ed', 'ial', 'ly'], answers: ['unprecedented'], explanation: 'un- + precedent + -ed: never done before.' },
        { sentence: 'Without witnesses, the courtier’s claim remains ______.', root: 'verify', prefixes: ['un', 'dis', 'mis'], suffixes: ['able', 'cation', 'er'], answers: ['unverifiable'], explanation: 'un- + verify + -able (y → i).' },
        { sentence: 'Calling the exclusions “voluntary” was a gross ______ of the facts.', root: 'represent', prefixes: ['mis', 'dis', 'un'], suffixes: ['ation', 'ative', 'ed'], answers: ['misrepresentation'], explanation: 'mis- + represent + -ation.' },
      ] },
    },
  },

  mg_well: {
    'A1-A2': {
      narrativeFrame: 'Halfway down the well there are levers in the stone. One is broken. Three still work: iron, brass and silver. Next to them are simple rules.',
      instructions: 'Use the rules to find each lever’s picture and when you pull it. Use each picture and each place once.',
      body: { type: 'logic',
        rowCategory: { name: 'Lever', items: ['Iron', 'Brass', 'Silver'] },
        columns: [{ name: 'Picture', items: ['bell', 'key', 'book'] }, { name: 'Order', items: ['first', 'second', 'third'] }],
        clues: [
          'The iron lever has the key.',
          'You pull the silver lever first.',
          'The bell is not on the silver lever.',
          'You do not pull the brass lever second.',
        ],
        constraints: [{ is: ['Iron', 'key'] }, { is: ['Silver', 'first'] }, { not: ['Silver', 'bell'] }, { not: ['Brass', 'second'] }],
        solution: { Iron: ['key', 'second'], Brass: ['bell', 'third'], Silver: ['book', 'first'] },
        question: { prompt: 'Which lever do you pull last?', options: ['Brass', 'Iron', 'Silver', 'None of them'], answer: 0, explanation: 'Silver is first, iron is second, so brass is third.' } },
    },
    C1: {
      narrativeFrame: 'Halfway down the well, four levers protrude from the stone — iron, brass, copper and silver — each engraved with a symbol. Beside them, in an archivist’s fastidious hand, are the conditions for opening the door.',
      instructions: 'Deduce each lever’s symbol and the order in which it must be pulled. Each symbol and each position is used exactly once. Read “either… or… but not both” and “if… then…” with care.',
      body: { type: 'logic',
        rowCategory: { name: 'Lever', items: ['Iron', 'Brass', 'Copper', 'Silver'] },
        columns: [{ name: 'Symbol', items: ['bell', 'key', 'book', 'lantern'] }, { name: 'Order', items: ['first', 'second', 'third', 'fourth'] }],
        clues: [
          'The bell is pulled first.',
          'Neither the iron lever nor the silver lever is pulled first.',
          'The copper lever either bears the bell or is pulled last — but not both.',
          'The silver lever bears neither the key nor the lantern.',
          'Whichever lever bears the lantern is pulled neither third nor fourth.',
          'If the brass lever is pulled fourth, then it bears the key.',
          'The iron lever is not pulled fourth.',
          'The book is not pulled second.',
          'The key is not pulled third.',
          'The brass lever does not bear the bell.',
        ],
        constraints: [
          { is: ['bell', 'first'] }, { not: ['Iron', 'first'] }, { not: ['Silver', 'first'] }, { oneOf: ['Copper', ['bell', 'fourth']] },
          { not: ['Silver', 'key'] }, { not: ['Silver', 'lantern'] }, { not: ['lantern', 'third'] }, { not: ['lantern', 'fourth'] },
          { ifThen: [['Brass', 'fourth'], ['Brass', 'key']] }, { not: ['Iron', 'fourth'] }, { not: ['book', 'second'] }, { not: ['key', 'third'] }, { not: ['Brass', 'bell'] },
        ],
        solution: { Iron: ['lantern', 'second'], Brass: ['key', 'fourth'], Copper: ['bell', 'first'], Silver: ['book', 'third'] },
        question: { prompt: 'Which symbol is on the lever pulled third?', options: ['book', 'key', 'lantern', 'bell'], answer: 0, explanation: 'Silver bears the book and is pulled third.' } },
    },
  },

  mg_diary: {
    'A1-A2': {
      narrativeFrame: 'In the clock tower, Thomas’s diary is torn into six pieces. Put it back together.',
      instructions: 'Put the pieces in the best order. Words like “this evening”, “after that night”, “tonight” and “this morning” help you.',
      body: { type: 'story',
        fragments: [
          'All spring the clock was slow. I cleaned it two times. The clock was fine. The problem was not in the clock.',
          'This evening I rang the bell. Suddenly I heard my old words inside it — my words about Graven.',
          'I went down and told Agnes. She said, “You were dreaming.” But she wrote down my words.',
          'After that night the bell felt heavy. It made a sound for other people. For me, it waited.',
          'Tonight I said my name to the bell. It went cold. The clock stopped at seventeen minutes past three.',
          'This morning Lysa looked at me like a stranger. I am going to the Old Lantern. Elara will understand.',
        ],
        alsoAccept: [[0, 1, 3, 2, 4, 5]],
        cues: ['Background: the clock was slow all spring.', '“This evening” — the start.', 'The same night: he tells Agnes.', '“After that night” — the next days.', '“Tonight” — the big moment.', '“This morning” — what happens next.'] },
    },
    C1: {
      narrativeFrame: 'In the clock tower, Thomas’s diary lies in six pieces, torn as if someone wished to read it and then to ensure that no one else could.',
      instructions: 'Reconstruct the diary in its most coherent order. Reference, tense and time adverbials are your evidence. One alternative order is also accepted.',
      body: { type: 'story',
        fragments: [
          'The clock has been losing time all spring. I have stripped every wheel twice and found nothing amiss; whatever the fault, I am now persuaded it does not lie in the mechanism.',
          'This evening, in the middle of the peal, I heard my own voice inside the bell — the testimony on Graven that I was assured had been expunged for good.',
          'I went straight down to Agnes. She put it down to a waking dream, yet she wrote down every word I had heard, which is more than anyone troubled to do twenty-seven years ago.',
          'Since then the bell has seemed burdened, as though made to carry two things that will not lie together. For others it hums readily enough; for me it hesitates.',
          'Tonight it ceased to hesitate. No sooner had I spoken my name than it went cold beneath my palm, and in that same instant the clock stopped: seventeen minutes past three.',
          'Lysa looked at me this morning as one might regard a stranger one feels obliged to recognise. Should anyone read this, I have gone to the Old Lantern; Elara will know what that signifies.',
        ],
        alsoAccept: [[0, 1, 3, 2, 4, 5]],
        cues: ['Background: a fault that is not mechanical.', '“This evening” — the precipitating event.', 'The same night: a witness of sorts.', '“Since then” — the intervening days.', '“Tonight… no sooner… than” — the crisis.', '“This morning” — consequence and decision.'] },
    },
  },

  mg_report: {
    'A1-A2': {
      narrativeFrame: 'Hale’s report sounds very sure. But being sure is not proof. Find what he knows and what he only thinks.',
      instructions: 'For each sentence choose: a fact (you can check it), a claim (what a person says) or an assumption (an idea with no proof). Then find two pairs that disagree. Then answer the questions.',
      body: { type: 'mystery',
        statements: [
          { id: 's1', who: 'Hale’s report', text: 'All the clocks in Blackhollow stopped at 3:17.', kind: 'fact' },
          { id: 's2', who: 'Hale’s report', text: 'The Uncounted took the two missing men.', kind: 'assumption' },
          { id: 's3', who: 'Hale’s report', text: 'Thomas’s name is not in the book, so he was never married.', kind: 'assumption' },
          { id: 's4', who: 'Sister Agnes', text: '“I wrote Thomas and Lysa’s marriage in the book myself.”', kind: 'claim' },
          { id: 's5', who: 'Gareth Moss (to Hale)', text: '“I saw soldiers with a cart that night.”', kind: 'claim' },
          { id: 's6', who: 'Gareth Moss (to you)', text: '“Willem talked to the soldiers. Then he walked into the woods alone.”', kind: 'claim' },
        ],
        contradictions: [['s3', 's4'], ['s2', 's6']],
        questions: [
          { prompt: 'Which idea in Hale’s report has NO proof?', options: ['The Uncounted took the two men.', 'The clocks stopped at 3:17.', 'Two people are missing.', 'Thomas’s name is not in the book now.'], answer: 0, explanation: 'Hale gives no witness and no paper for this.' },
          { prompt: 'What is wrong with Hale’s idea about Thomas?', options: ['He thinks a missing name means it was never there.', 'He believes Lysa and not the book.', 'He thinks Thomas and Willem are the same man.', 'He forgets that Thomas was a soldier.'], answer: 0, explanation: 'Agnes wrote the marriage. A name that disappears was there before.' },
          { prompt: 'Which fact shows that Hale’s plan for the Wick Lane house is wrong?', options: ['The family were pushed out of the record.', 'There are flowers on the step.', 'Children say a witch lived there.', 'Lisle wants to search the house.'], answer: 0, explanation: 'The letters show the family were victims, not a gang.' },
        ] },
    },
    C1: {
      narrativeFrame: 'Hale’s report is fluent and assured. Fluency is not evidence. Separate what he knows from what he presumes — and locate the points at which his account collides with other testimony.',
      instructions: 'Classify each statement as fact (verifiable), claim (attributed assertion) or assumption (taken for granted without evidence). Identify the two contradictory pairs. Then answer the questions.',
      body: { type: 'mystery',
        statements: [
          { id: 's1', who: 'Hale’s report', text: 'Every clock in Blackhollow stopped at the same minute — seventeen past three.', kind: 'fact' },
          { id: 's2', who: 'Hale’s report', text: '“It is beyond reasonable doubt that Uncounted agitators are responsible.”', kind: 'assumption' },
          { id: 's3', who: 'Hale’s report', text: '“It follows that he was never properly registered in the first place.”', kind: 'assumption' },
          { id: 's4', who: 'Sister Agnes', text: '“I entered that marriage in the register with my own hand, twelve years ago.”', kind: 'claim' },
          { id: 's5', who: 'Gareth Moss (answering Hale)', text: '“Yes — I saw soldiers with a cart on the north road.”', kind: 'claim' },
          { id: 's6', who: 'Gareth Moss (unprompted, to you)', text: '“He talked to them, then left the road and went into the trees — alone.”', kind: 'claim' },
        ],
        contradictions: [['s3', 's4'], ['s2', 's6']],
        questions: [
          { prompt: 'Which phrase in Hale’s report most clearly signals an unsupported inferential leap?', options: ['“It is beyond reasonable doubt”', '“at seventeen minutes past three”', '“two residents have been reported missing”', '“at or about that hour”'], answer: 0, explanation: 'Certainty is asserted, not demonstrated; no evidence follows.' },
          { prompt: 'What fallacy underlies Hale’s conclusion about Thomas Reed?', options: ['Treating the absence of a record as proof that the event never occurred', 'Preferring hearsay to documentary evidence about the marriage', 'Confusing the identities of the two missing residents', 'Assuming that former soldiers cannot lawfully marry'], answer: 0, explanation: 'A record that has faded is not one that was never made — Agnes wrote it.' },
          { prompt: 'How do the circumstances of s5 weaken its value as evidence?', options: ['It was elicited by a leading question and omits what followed', 'It was later retracted by the witness in its entirety', 'It contradicts physical evidence found on the north road', 'It was recorded by Corporal Lisle rather than the magistrate'], answer: 0, explanation: '“In answer to my question” — Hale asked only about soldiers, and Gareth stopped there.' },
        ] },
    },
  },

  mg_alley: {
    'A1-A2': {
      narrativeFrame: 'You stand very still behind some animal skins. On the other side, Corporal Lisle and Sergeant Brask are talking.',
      instructions: 'Read what they say. Each question tests a different skill.',
      audio: { title: 'Two soldiers and a pipe', lines: [
        { speaker: 'Lisle', text: 'I have four names for Blackhollow, Sergeant. I found nobody. People here forget their neighbours.' },
        { speaker: 'Brask', text: 'Or they remember very well. It depends who asks.' },
        { speaker: 'Lisle', text: 'The Chancellor wants all the witnesses in the capital before the ceremony.' },
        { speaker: 'Brask', text: 'Why?' },
        { speaker: 'Lisle', text: 'If they are not here, the bells do not have two stories.' },
        { speaker: 'Brask', text: 'My orders say nobody leaves without papers. Your orders say take people away. I think nobody should leave.' },
        { speaker: 'Lisle', text: 'People who help Magistrate Hale get a travel paper. I like help more than arrests.' },
      ] },
      body: { type: 'listening', questions: [
        { skill: 'detail', prompt: 'How can you get a travel paper?', options: ['Help Magistrate Hale', 'Pay Sergeant Brask', 'Join the soldiers', 'Find Thomas Reed'], answer: 0, explanation: '“People who help Magistrate Hale get a travel paper.”' },
        { skill: 'implied meaning', prompt: 'Brask says, “Or they remember very well.” What does he mean?', options: ['The villagers are protecting the people on the list.', 'The villagers really forgot the people.', 'The villagers never met the people.', 'The villagers told Lisle everything.'], answer: 0, explanation: 'They remember, but they do not tell Lisle.' },
      ] },
    },
    C1: {
      narrativeFrame: 'You stand motionless behind a stack of hides. On the far side, Corporal Lisle and Sergeant Brask are sharing a pipe and a difference of opinion.',
      instructions: 'Read the exchange. Each question targets a different interpretive skill.',
      audio: { title: 'Two soldiers and a pipe', lines: [
        { speaker: 'Lisle', text: 'Four names on my list for Blackhollow, Sergeant, and not one of them found. Remarkable how poor people’s memories are round here.' },
        { speaker: 'Brask', text: 'Or how good. Rather depends who’s doing the asking.' },
        { speaker: 'Lisle', text: 'The Chancellor wants every restored witness in the capital before the ceremony. Safe, fed, and out of the way.' },
        { speaker: 'Brask', text: 'Out of the way of what, exactly?' },
        { speaker: 'Lisle', text: 'Of the record, I suppose. If they’re not here to contradict it, the bells won’t be forced to choose.' },
        { speaker: 'Brask', text: 'Hm. Mine say nobody leaves without papers. Yours say round up the ones whose papers don’t match. I’m beginning to think the safest order is the one nobody’s given us.' },
        { speaker: 'Lisle', text: 'Anyone who makes himself useful to Magistrate Hale gets a pass with his signature on it, incidentally. I’d sooner have help than arrests.' },
      ] },
      body: { type: 'listening', questions: [
        { skill: 'implied meaning', prompt: 'What does Lisle’s “I suppose” in “Of the record, I suppose” suggest?', options: ['He has not fully examined the purpose of his own orders', 'He is certain the witnesses pose a danger to the capital', 'He is mocking the Chancellor’s plans for the ceremony', 'He openly disagrees with the Chancellor’s instructions'], answer: 0, explanation: 'He reaches for an explanation he has evidently not considered before.' },
        { skill: 'speaker attitude', prompt: 'What does Brask’s comparison of the two sets of orders reveal?', options: ['A growing sense that the orders are incoherent and perhaps unjust', 'Confidence that his own orders take precedence over Lisle’s', 'Indifference as to which set of orders is eventually followed', 'A firm intention to defy the Chancellor openly'], answer: 0, explanation: 'Doubt, expressed through dry irony — not rebellion.' },
      ] },
    },
  },
};
