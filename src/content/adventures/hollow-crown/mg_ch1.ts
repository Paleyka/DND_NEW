import type { ExerciseDef } from '../../../types';

/**
 * The fifteen mini-game formats, all reachable in Blackhollow (Chapter I).
 * Each is attached to a place, a person and a consequence (see chapters/ch1.ts).
 * Validators in engine/minigames.ts prove each one solvable (tests/v2.test.ts).
 */
const X = (e: ExerciseDef) => e;

export const MG_CH1: ExerciseDef[] = [
  // 1. LADDER — the Tavern Word Duel against Sorrel the bard
  X({ id: 'mg_duel', title: 'The Tavern Word Duel', setting: 'board', ability: 'VOC', skillTags: ['spelling', 'word knowledge'],
    narrativeFrame: 'Sorrel Vane slaps a slate on the table. “Cold to warm, four moves, one letter at a time. Every step a real word. Beat my time and the pot is yours — five crowns, my own money, nobody else’s.”',
    instructions: 'Change COLD into WARM, one letter at a time. Every step must be a real English word. Any route that works is correct.',
    timed: 150, timedReward: { gold: 3 },
    body: { type: 'ladder', start: 'cold', end: 'warm', maxSteps: 4, clues: ['A thick string or rope.', 'A small piece of stiff paper — you might play games with it.', 'A room in a hospital; also, to keep something away.'] } }),

  // 2. CRYPTOGRAM — the letter beneath the letter (abandoned house)
  X({ id: 'mg_beneath', title: 'The Letter Beneath the Letter', setting: 'parchment', ability: 'INF', skillTags: ['deduction', 'inference', 'reading between the lines'],
    narrativeFrame: 'Under the lining of the writing box: a second letter, in a code an archivist’s child would learn before her alphabet. Every letter has moved four places along.',
    instructions: 'Decode the message: each letter was replaced by the letter four places later (A→E, B→F…). Type the real letter under each code letter. Then answer the questions.',
    body: { type: 'cryptogram', cipher: 'caesar', shift: 4, given: ['T', 'E'],
      plaintext: 'IF THEY ASK WHETHER I LEFT WILLINGLY TELL THEM THAT I DID IF THEY ASK WHETHER I HAD A CHOICE TELL THEM NOTHING',
      followUp: [
        { prompt: 'What does the writer most probably mean?', options: [
          'She left because she wanted to, but she does not want anyone to know why',
          'She went of her own accord in a narrow sense, but under heavy pressure',
          'She was taken by force and wants people to search for her at once',
          'She has not left yet and is asking for permission to stay'],
          answer: 1, explanation: 'She asks others to say she left “willingly” — but to stay silent about whether she had a choice. That silence is the message: she did not.' },
        { prompt: 'Why would the writer ask people to say “nothing” rather than tell the truth?', options: [
          'Saying the truth aloud could put those people in danger',
          'She does not trust them to remember the details correctly',
          'She is ashamed of leaving and wants to be forgotten',
          'Nobody in the village would believe the truth anyway'],
          answer: 0, explanation: 'Compare letter B: the aunt signed “because they made it clear what would happen to the others”. Silence protects them.' },
      ],
      signature: { text: 'M V', flag: 'beneath_signed' } } }),

  // 3. CROSSWORD — the old chest in the abandoned house
  X({ id: 'mg_chest', title: 'The Archivist’s Chest', setting: 'parchment', ability: 'VOC', skillTags: ['definitions', 'topic vocabulary: records and law'],
    narrativeFrame: 'The chest has no lock — only a crossword cut into the lid. When every word is right, the lid lifts by itself.',
    instructions: 'Read each clue and fill in the word. Letters are shared where words cross.',
    timed: 300, timedReward: { xp: 10 },
    body: { type: 'crossword', entries: [
      { answer: 'LEDGER', clue: 'A book recording money paid and received.' },
      { answer: 'WITNESS', clue: 'Someone who saw an event and can describe it formally.' },
      { answer: 'DEED', clue: 'A legal document that proves who owns a house or land.' },
      { answer: 'OATH', clue: 'A formal, serious promise, often made in court.' },
      { answer: 'SEAL', clue: 'Wax pressed with a design to show a document is genuine.' },
      { answer: 'ARCHIVE', clue: 'A place where historical records are kept.' },
      { answer: 'CENSUS', clue: 'An official count of all the people in a country.' },
    ], secret: { word: 'trace', clue: 'Hidden objective: the letters in the shaded squares spell what every record leaves behind.', flag: 'chest_secret' } } }),

  // 4. CONNECTIONS — the chapel’s Four Kinds of Memory
  X({ id: 'mg_memorykinds', title: 'Four Kinds of Memory', setting: 'board', ability: 'VOC', skillTags: ['word groups', 'abstract nouns', 'shades of meaning'],
    narrativeFrame: 'Sister Agnes teaches the village children with a board of sixteen tiles. “There are four kinds of memory,” she says. “What we owe, what we can prove, what we hide, and what we honour.”',
    instructions: 'Find four groups of four. Groups: obligation, evidence, concealment, remembrance. Some words seem to fit more than one group — decide which group needs them.',
    body: { type: 'connections', mistakes: 4, groups: [
      { name: 'Obligation — what we owe', words: ['debt', 'oath', 'pledge', 'duty'], explanation: 'Each binds you to do something in the future.' },
      { name: 'Evidence — what we can prove', words: ['testimony', 'receipt', 'record', 'proof'], explanation: 'Each can be shown to support a fact. “Seal” would fit too — but there is no seal on the board.' },
      { name: 'Concealment — what we hide', words: ['alias', 'disguise', 'cover-up', 'veil'], explanation: 'Each hides the truth about someone or something. “Alias” is a false name — like Rowan’s, perhaps.' },
      { name: 'Remembrance — what we honour', words: ['memorial', 'anniversary', 'keepsake', 'epitaph'], explanation: 'Each keeps the memory of someone alive — none of them proves anything.' },
    ] } }),

  // 5. CONNECTIONS — the alchemist’s Four Schools
  X({ id: 'mg_schools', title: 'Fenn’s Four Schools', setting: 'workbench', ability: 'VOC', skillTags: ['word groups', 'process verbs', 'multiple meanings'],
    narrativeFrame: 'Fenn sorts every alchemical process into four “schools”. He has written sixteen labels and dropped them in a box. Sort them before he notices.',
    instructions: 'Find four groups of four: ways to mix, ways to heat, ways to separate, and containers. Watch for words with two meanings.',
    body: { type: 'connections', mistakes: 4, groups: [
      { name: 'Ways to mix', words: ['blend', 'stir', 'combine', 'dissolve'], explanation: 'All bring substances together.' },
      { name: 'Ways to heat', words: ['simmer', 'boil', 'roast', 'scorch'], explanation: 'From gentle (simmer) to too much (scorch).' },
      { name: 'Ways to separate', words: ['filter', 'strain', 'sift', 'distil'], explanation: '“Strain” also means to injure a muscle — a trap.' },
      { name: 'Containers', words: ['flask', 'vial', 'cauldron', 'crucible'], explanation: 'A crucible is used for melting metal — Fenn’s bell fragments.' },
    ] } }),

  // 6. SCRAMBLE — the mislabelled goods at Beatrice's stall
  X({ id: 'mg_labels', title: 'Mislabelled Goods', setting: 'workbench', ability: 'VOC', skillTags: ['spelling', 'vocabulary in context'],
    narrativeFrame: 'Overnight, someone scrambled every label on Beatrice’s crates. Osric says it proves she cannot manage a stall. Beatrice says it proves somebody wants him to say so.',
    instructions: 'Unscramble each label. The sentence tells you what is in the crate.',
    timed: 120, timedReward: { gold: 4 },
    body: { type: 'scramble', items: [
      { context: 'Fine cloth made from flax, cool to wear in summer: ______.', answers: ['linen'], explanation: 'LINEN — woven from flax.' },
      { context: 'A small metal cap that protects your finger when you sew: ______.', answers: ['thimble'], explanation: 'THIMBLE.' },
      { context: 'A narrow strip of coloured cloth for tying hair or parcels: ______.', answers: ['ribbon'], explanation: 'RIBBON.' },
      { context: 'Dye that turns wool a deep blue: ______.', answers: ['indigo'], explanation: 'INDIGO — a plant dye.' },
      { context: 'Long thin strands used for sewing: ______.', answers: ['thread'], explanation: 'THREAD.' },
      { context: 'A metal fastener on a belt: ______.', answers: ['buckle'], explanation: 'BUCKLE.' },
    ] } }),

  // 7. WORD SEARCH — the chalk marks in the alley
  X({ id: 'mg_chalk', title: 'Chalk Marks in Tanner’s Alley', setting: 'stone', ability: 'READ', skillTags: ['scanning', 'synonyms'],
    narrativeFrame: 'The wall of Tanner’s Alley is covered in children’s chalk letters. Pell says the Uncounted hide directions in them. You only need to know which words to look for.',
    instructions: 'Find each word from its description. Click the first and last letter of a word. Words run across, down or diagonally.',
    body: { type: 'wordsearch', size: 10, seed: 317, diagonal: true, targets: [
      { word: 'refuge', clue: 'A place where you are safe from danger.' },
      { word: 'shelter', clue: 'Protection from bad weather or danger (also a verb).' },
      { word: 'escape', clue: 'To get away from a place or situation.' },
      { word: 'trust', clue: 'Belief that someone will not harm or betray you.' },
      { word: 'hidden', clue: 'Kept out of sight.' },
      { word: 'north', clue: 'The direction of the woods from here.' },
    ], bonus: { word: 'lantern', clue: 'A hidden sign: what is chalked on the gateposts of safe houses?', flag: 'knows_refuge_sign' } } }),

  // 8. SENTENCE BUILDER — Fenn’s missing recipe
  X({ id: 'mg_recipe', title: 'The Missing Recipe', setting: 'workbench', ability: 'GRM', skillTags: ['word order', 'imperatives', 'time clauses'],
    narrativeFrame: 'Fenn’s recipe for a clarity draught was torn up by a customer who did not like the price. The words are all here. The order is not.',
    instructions: 'Tap the words in order to rebuild each instruction. Some sentences can be built in more than one correct way.',
    body: { type: 'builder', items: [
      { context: 'An instruction with a time clause.', tokens: ['until', 'stir', 'the', 'mixture', 'it', 'turns', 'clear'], accepted: ['stir the mixture until it turns clear'], explanation: 'Imperative + until-clause.' },
      { context: 'A warning (negative imperative).', tokens: ['never', 'the', 'flask', 'leave', 'near', 'a', 'flame'], accepted: ['never leave the flask near a flame'], explanation: '“Never” goes before the imperative verb.' },
      { context: 'A condition.', tokens: ['if', 'it', 'smells', 'bitter', 'add', 'more', 'honey'], accepted: ['if it smells bitter add more honey', 'add more honey if it smells bitter'], explanation: 'The if-clause can come first or second.' },
      { context: 'A passive instruction from the old book.', tokens: ['the', 'herbs', 'must', 'be', 'picked', 'before', 'sunrise'], accepted: ['the herbs must be picked before sunrise', 'before sunrise the herbs must be picked'], explanation: 'Modal passive: must + be + past participle.' },
      { context: 'Purpose.', tokens: ['cover', 'the', 'pot', 'so', 'that', 'nothing', 'escapes'], accepted: ['cover the pot so that nothing escapes'], explanation: '“So that” introduces a purpose.' },
    ] } }),

  // 9. ERROR DETECTIVE — Osric’s copy of the contract
  X({ id: 'mg_contract', title: 'The Copied Contract', setting: 'parchment', ability: 'GRM', skillTags: ['error correction', 'tense consistency', 'agreement', 'reference'],
    narrativeFrame: 'A registered contract is copied word for word by the bells. Osric’s copy has mistakes in it — which means somebody copied it by hand, recently.',
    instructions: 'For each clause, either mark it “correct” or click the wrong word and type the correction. Not every clause has an error.',
    documents: ['doc_contract'],
    body: { type: 'detective', sentences: [
      { text: 'This agreement is made between Osric Mott, lender, and Edwin Molle, merchant.', explanation: 'Correct.' },
      { text: 'The lender has advanced forty silver crowns to the borrower, who agree to repay them.', error: { wrong: 'agree', corrections: ['agrees'] }, explanation: '“The borrower, who agrees” — the relative pronoun refers to a singular noun.' },
      { text: 'If the debt is not repaid, the lender may seize the stall and their stock.', error: { wrong: 'their', corrections: ['its'] }, explanation: 'The stock belongs to the stall (singular, a thing): “its stock”.' },
      { text: 'Should the borrower die before repayment, the debt shall pass to the heir.', explanation: 'Correct — formal inverted conditional (“Should…” = “If…”).' },
      { text: 'A waiver must be signed by both parties and registered, and it cannot be withdrawed.', error: { wrong: 'withdrawed', corrections: ['withdrawn'] }, explanation: 'Irregular verb: withdraw – withdrew – withdrawn.' },
      { text: 'Signed and registered on the ninth day of Thaw, in the year before the Winter of Silence.', explanation: 'Correct here — but compare the date at the end of the full document: “the second year after”. One contract cannot be registered in two different years.' },
    ] } }),

  // 10. ODD ONE OUT — the Riddle Board
  X({ id: 'mg_riddles', title: 'The Riddle Board', setting: 'board', ability: 'INF', skillTags: ['categorisation', 'justifying a choice', 'word relationships'],
    narrativeFrame: 'Somebody has pinned four riddles to the noticeboard: “In each line, one does not belong. A reason is worth more than a guess.” A small purse of inspiration hangs beneath it — a bard’s joke, or not.',
    instructions: 'In each set choose the word that does not belong AND the reason. Some sets have more than one good answer.',
    body: { type: 'oddone', sets: [
      { options: ['forget', 'erase', 'remove', 'remember'], reasons: ['It means keeping something, not losing it.', 'It is the only word with two syllables.', 'It is the only one that needs an object.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'Forget, erase and remove all mean losing or taking away. Remember is the opposite. (Several words have two syllables, so reason 2 does not single one out.)' },
      { options: ['witness', 'judge', 'record', 'rumour'], reasons: ['It is information nobody has checked.', 'It is the only one that is also a verb.', 'It is the only one that is a person.'], accepted: [{ odd: 3, reason: 0 }], explanation: 'A rumour is unchecked talk; the others belong to a formal process. Witness, judge and record can all be verbs, and two are people.' },
      { options: ['willingly', 'freely', 'gladly', 'reluctantly'], reasons: ['It describes doing something you do not want to do.', 'It is the only adverb.', 'It has the most letters.'], accepted: [{ odd: 3, reason: 0 }, { odd: 3, reason: 2 }], explanation: 'Reluctantly = unwillingly. It also happens to be the longest word — a weak reason, but a true one.' },
      { options: ['inherit', 'borrow', 'lend', 'owe'], reasons: ['It does not involve paying anything back.', 'It is the only irregular verb.', 'It is the only one about money.'], accepted: [{ odd: 0, reason: 0 }, { odd: 2, reason: 1 }], explanation: 'You inherit without any obligation to repay. Also: lend–lent is the only irregular verb here.' },
    ] } }),

  // 11. MEMORY — the Memory Stones by the well
  X({ id: 'mg_stones', title: 'The Memory Stones', setting: 'stone', ability: 'VOC', skillTags: ['register', 'formal and informal synonyms'],
    narrativeFrame: 'Pip and Moll play a game with flat stones at the edge of the well: each stone has a word on the bottom, and each word has a twin that means the same thing “in a different voice”.',
    instructions: 'Turn over two stones at a time. Match each formal word with its everyday equivalent.',
    body: { type: 'memory', relation: 'formal ↔ everyday', pairs: [
      { a: 'conceal', b: 'hide' }, { a: 'request', b: 'ask for' }, { a: 'depart', b: 'leave' },
      { a: 'purchase', b: 'buy' }, { a: 'reside', b: 'live' }, { a: 'obtain', b: 'get' },
    ] } }),

  // 12. WORD BUILDING — the alchemist’s assistant
  X({ id: 'mg_assistant', title: 'The Alchemist’s Assistant', setting: 'mechanism', ability: 'VOC', skillTags: ['prefixes and suffixes', 'word formation'],
    narrativeFrame: 'Fenn labels every bottle with a single word, and the words must be exactly right: “A wrong label is a poison with good manners.”',
    instructions: 'Choose a prefix (or none) and a suffix (or none) for each root so that the word fits the label.',
    body: { type: 'wordbuild', items: [
      { sentence: 'The two witnesses are in complete ______ about what they saw.', root: 'agree', prefixes: ['dis', 'mis', 'un'], suffixes: ['ment', 'able', 'ing'], answers: ['disagreement'], explanation: 'dis- (opposite) + agree + -ment (noun).' },
      { sentence: 'Gareth’s first account turned out to be ______.', root: 'rely', prefixes: ['un', 'dis', 'mis'], suffixes: ['able', 'ance', 'ing'], answers: ['unreliable'], explanation: 'un- + rely + -able; y becomes i.' },
      { sentence: 'Thousands of people now live ______ in the woods.', root: 'record', prefixes: ['un', 're', 'mis'], suffixes: ['ed', 'er', 'ing'], answers: ['unrecorded'], explanation: 'un- + record + -ed: not recorded.' },
      { sentence: 'Fenn’s experiment produced an ______ result.', root: 'expect', prefixes: ['un', 'in', 'dis'], suffixes: ['ed', 'ation', 'ant'], answers: ['unexpected'], explanation: 'un- + expect + -ed.' },
      { sentence: 'Removing names from the record was a ______ decision.', root: 'politic', prefixes: ['', 'a'], suffixes: ['al', 'ian', 'ly'], answers: ['political'], explanation: 'politic + -al = political.' },
      { sentence: 'The night Thomas’s evidence returned was ______ for him.', root: 'forget', prefixes: ['un', 'dis'], suffixes: ['table', 'ful', 'ing'], answers: ['unforgettable'], explanation: 'un- + forget + -table (forgettable doubles the t).' },
    ] } }),

  // 13. LOGIC GRID — the mechanism of the Forgotten Well
  X({ id: 'mg_well', title: 'The Four Levers', setting: 'mechanism', ability: 'UND', skillTags: ['deduction', 'negation', 'conditionals'],
    narrativeFrame: 'Halfway down the well, four levers stick out of the stone: iron, brass, copper and silver. Each has a symbol. Scratched beside them, in an archivist’s neat hand, are the rules for opening the door.',
    instructions: 'Use the clues to work out each lever’s symbol and the order in which it must be pulled. Every symbol and position is used exactly once.',
    body: { type: 'logic',
      rowCategory: { name: 'Lever', items: ['Iron', 'Brass', 'Copper', 'Silver'] },
      columns: [{ name: 'Symbol', items: ['bell', 'key', 'book', 'lantern'] }, { name: 'Order', items: ['first', 'second', 'third', 'fourth'] }],
      clues: [
        'The lever marked with a bell is pulled first.',
        'The iron lever is pulled neither first nor second.',
        'The silver lever carries the book.',
        'The copper lever does not carry the key.',
        'The book is not the third lever pulled.',
        'The lantern is not pulled second.',
        'If the copper lever is pulled last, then it carries the lantern.',
        'The brass lever is not pulled last.',
        'The copper lever is not pulled first.',
        'The key is not the last lever pulled.',
      ],
      constraints: [
        { is: ['bell', 'first'] }, { not: ['Iron', 'first'] }, { not: ['Iron', 'second'] }, { is: ['Silver', 'book'] }, { not: ['Copper', 'key'] },
        { not: ['book', 'third'] }, { not: ['lantern', 'second'] }, { ifThen: [['Copper', 'fourth'], ['Copper', 'lantern']] }, { not: ['Brass', 'fourth'] },
        { not: ['Copper', 'first'] }, { not: ['key', 'fourth'] },
      ],
      solution: { Iron: ['key', 'third'], Brass: ['bell', 'first'], Copper: ['lantern', 'fourth'], Silver: ['book', 'second'] },
      question: { prompt: 'Which lever is pulled immediately before the iron one?', options: ['Brass', 'Copper', 'Silver', 'None — iron is first'], answer: 2, explanation: 'Silver is second, iron is third.' } } }),

  // 14. STORY RECONSTRUCTION — the Clockmaker’s Diary (≈230 words)
  X({ id: 'mg_diary', title: 'Thomas Reed’s Clock Diary', setting: 'book', ability: 'UND', skillTags: ['sequencing', 'cohesion', 'reference words', 'past perfect'],
    narrativeFrame: 'In the clock tower, Thomas’s diary lies torn into six pieces, as if somebody wanted to read it and then wanted nobody else to. Put it back together.',
    instructions: 'Arrange the fragments into the most logical order. Use time expressions, pronouns (it, this, that) and tenses as clues. One alternative order is also accepted.',
    documents: ['doc_diary'],
    body: { type: 'story',
      fragments: [
        'The clock has been running slow all spring. I cleaned every wheel twice and found nothing wrong with it. The fault, I am now sure, is not in the clock at all.',
        'This evening, while I was ringing the bell, I heard my own voice inside it — the evidence I gave about Graven, which I had been told was gone for ever.',
        'I went down and told Agnes. She said I must have been dreaming, but she wrote down what I had heard, which is more than anyone did twenty-seven years ago.',
        'Since that night the bell has felt heavier, as if it were carrying two things that would not fit together. It hums for other people. For me it hesitates.',
        'Tonight it stopped hesitating. I said my name to it, and it went cold under my hand. At that moment the clock stopped: seventeen minutes past three.',
        'Lysa looked at me this morning as if I were a stranger she ought to know. If anyone reads this, I am going to the Old Lantern. Elara will know what that means.',
      ],
      alsoAccept: [[0, 1, 3, 2, 4, 5]],
      cues: ['Background: the clock has been slow for weeks.', '“This evening” — the event that starts everything.', 'The same night: he tells Agnes.', '“Since that night” — the days that followed.', '“Tonight… At that moment” — the crisis.', '“This morning” — the consequence, and a decision.'] } }),

  // 15. MYSTERY INVESTIGATION — the Magistrate’s Report: unsupported claims
  X({ id: 'mg_report', title: 'The Magistrate’s Report', setting: 'book', ability: 'INF', skillTags: ['fact vs claim vs assumption', 'unsupported claims', 'contradictions'],
    narrativeFrame: 'Hale’s report is confident. Confidence is not evidence. Sort what he knows from what he assumes — and find where his report collides with what other people say.',
    instructions: 'Sort each statement as a fact (it can be checked in a record or seen), a claim (what someone says) or an assumption (what someone takes for granted without evidence). Then pick two pairs that contradict each other. Finally answer the questions.',
    documents: ['doc_report'],
    body: { type: 'mystery',
      statements: [
        { id: 's1', who: 'Hale’s report', text: 'Every clock in Blackhollow stopped at seventeen minutes past three.', kind: 'fact' },
        { id: 's2', who: 'Hale’s report', text: 'The disappearances are the work of Uncounted agitators.', kind: 'assumption' },
        { id: 's3', who: 'Hale’s report', text: 'Thomas Reed was never properly registered, so his wife is mistaken about the marriage.', kind: 'assumption' },
        { id: 's4', who: 'Sister Agnes', text: '“I wrote Thomas and Lysa’s marriage into the register myself, twelve years ago.”', kind: 'claim' },
        { id: 's5', who: 'Gareth Moss (to Hale)', text: '“I saw soldiers with a cart on the north road that night.”', kind: 'claim' },
        { id: 's6', who: 'Gareth Moss (to you)', text: '“Willem talked to the soldiers, then walked past the cart into the woods, alone.”', kind: 'claim' },
      ],
      contradictions: [['s3', 's4'], ['s2', 's6']],
      questions: [
        { prompt: 'Which of Hale’s conclusions is LEAST supported by anything in his own report?', options: [
          'That the clocks stopped at the same time as the bells',
          'That Uncounted agitators caused both disappearances',
          'That two residents have been reported missing',
          'That Thomas’s name no longer appears in the register'],
          answer: 1, explanation: 'He cites no witness or document for “agitators”. The other three are observations.' },
        { prompt: 'What is wrong with Hale’s reasoning about Thomas Reed?', options: [
          'He treats a missing entry as proof that it never existed',
          'He relies on Lysa’s memory instead of the register',
          'He confuses Thomas Reed with Willem Crane',
          'He ignores the fact that Thomas was a soldier'],
          answer: 0, explanation: 'Agnes remembers writing the entry. An entry that has disappeared is not the same as one that was never made.' },
        { prompt: 'Which fact would most weaken Hale’s recommendation to seal the Wick Lane house?', options: [
          'The flowers on the step are tied with bookbinder’s thread',
          'The house belonged to a family who left under pressure',
          'Children say the house belonged to a witch',
          'Corporal Lisle has asked for the house to be searched'],
          answer: 1, explanation: 'The letters show the family were pushed out of the record — a victim, not a meeting place for agitators.' },
      ] } }),

  // 16. LISTENING — two soldiers in Tanner’s Alley
  X({ id: 'mg_alley', title: 'Overheard in Tanner’s Alley', setting: 'book', ability: 'LIST', skillTags: ['listening for gist', 'listening for detail', 'speaker attitude', 'implied meaning', 'fact vs opinion'],
    narrativeFrame: 'You stand very still behind a stack of hides. On the other side, Corporal Lisle and Sergeant Brask are sharing a pipe and a disagreement.',
    instructions: 'Listen to the conversation (or read the transcript if your teacher allows it). Each question tests a different listening skill.',
    audio: { title: 'Two soldiers and a pipe', lines: [
      { speaker: 'Lisle', text: 'Four names on my list for Blackhollow, Sergeant. I’ve found none of them. People here are very bad at remembering their neighbours.', voiceHint: 'high' },
      { speaker: 'Brask', text: 'Or very good at it. Depends who’s asking.', voiceHint: 'low' },
      { speaker: 'Lisle', text: 'The Chancellor wants every restored witness in the capital before the ceremony. Safe, fed, and out of the way.', voiceHint: 'high' },
      { speaker: 'Brask', text: 'Out of the way of what?', voiceHint: 'low' },
      { speaker: 'Lisle', text: 'Of the record, I suppose. If they’re not here to contradict it, the bells won’t have to choose.', voiceHint: 'high' },
      { speaker: 'Brask', text: 'Hm. My orders say nobody leaves without papers. Yours say take people who have papers that don’t match. I’m starting to think nobody should leave at all.', voiceHint: 'low' },
      { speaker: 'Lisle', text: 'Anyone who helps Magistrate Hale gets a travel pass signed by him, by the way. I’d rather have help than arrests.', voiceHint: 'high' },
    ] },
    body: { type: 'listening', questions: [
      { skill: 'detail', prompt: 'According to Lisle, why does the Chancellor want the witnesses in the capital?', options: ['So that the bells will not face contradicting records', 'So that they can testify at the ceremony', 'So that they will receive royal pensions', 'So that they can be registered again'], answer: 0, explanation: '“If they’re not here to contradict it, the bells won’t have to choose.”' },
      { skill: 'implied meaning', prompt: 'Brask’s “Or very good at it” suggests that villagers…', options: ['are deliberately protecting the people on the list', 'have genuinely forgotten the people on the list', 'have never met the people on the list', 'have already reported everyone on the list'], answer: 0, explanation: 'They remember perfectly well — they just will not tell Lisle.' },
    ] } }),
];
