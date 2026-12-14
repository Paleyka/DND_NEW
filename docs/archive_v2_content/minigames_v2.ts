import type { ExerciseDef } from '../../../types';

/** Word list for the Word Ladder (every step must be one of these). */
export const LADDER_WORDS = new Set(('lost host hose home most mist list last lose love live hope rope rose hole hold cold cord card ward warm word wore more mare care core bore bone cone done dome come came game gate hate have hive five fine line lane land hand band bend bead read road load lord lore sore sort soft loft left lift gift hint mint mind wind wand want went west best bust must mast past post port part pass mass moss loss less lens lent tent test rest nest next text lest hoe host lore bell ball tall tale tile tide time tame dark dart cart care bark lark lurk dusk husk tusk dust gust oust ' +
  'dawn down town torn worn horn corn born barn darn yarn warn ward wars bars bats bits bite kite site sire fire hire here hare harm farm form fort foot soot shot shut shun sun').split(/\s+/).filter(Boolean));

const X = (e: ExerciseDef) => e;

/**
 * The fifteen mini-games. Each is an ordinary ExerciseDef, so it feeds the
 * same pipeline as every other challenge: result → performance bonus → d20.
 * All are checked by engine/minigames.validateMinigame in the test suite.
 */
export const MINIGAMES: ExerciseDef[] = [
  // 1. Word Scramble — Chapter I, the inn cellar
  X({ id: 'mg_scramble', title: 'Maud’s Cellar Jars', setting: 'workbench', ability: 'VOC', skillTags: ['spelling', 'vocabulary in context'],
    narrativeFrame: 'The labels on Maud’s cellar jars have been cut up and stuck back in the wrong order — Tam’s old joke. One of these jars is not what it seems.',
    instructions: 'Unscramble each word. The sentence tells you what it means.',
    timed: 120, timedReward: { gold: 5 },
    body: { type: 'scramble', items: [
      { context: 'Wax sticks you light when the lamps run out: ______.', answers: ['candles'], explanation: 'CANDLES — wax with a wick.' },
      { context: 'A sour liquid for pickling onions: ______.', answers: ['vinegar'], explanation: 'VINEGAR — sour, used to preserve food.' },
      { context: 'A round wooden container for ale: ______.', answers: ['barrel'], explanation: 'BARREL — a large wooden cask.' },
      { context: 'A lamp you carry, with glass sides: ______.', answers: ['lantern'], explanation: 'LANTERN — the same thing the sleepers carry.' },
      { context: 'Fruit cooked with sugar so it lasts all winter: ______.', answers: ['preserves'], explanation: 'PRESERVES — fruit kept for winter.' },
    ] } }),

  // 2. Cryptogram — Chapter II, the carvings on the bell tongue
  X({ id: 'mg_cipher', title: 'Words on the Bell Tongue', setting: 'stone', ability: 'INF', skillTags: ['deduction', 'reading for meaning'],
    narrativeFrame: 'Tiny letters are cut along the stolen bell tongue. They make no sense — until you notice every letter has moved three places along the alphabet.',
    instructions: 'Decode the message: each letter was replaced by the letter three places later (A→D, B→E…). Type the real letter under each code letter. Then answer the questions.',
    body: { type: 'cryptogram', cipher: 'caesar', shift: 3, plaintext: 'RING ME AT DAWN AND EVERY SLEEPER WILL FIND THE WAY HOME', given: ['E'],
      followUp: [
        { prompt: 'According to the message, when should the bell ring?', options: ['At midnight', 'At dawn', 'Every hour', 'When the king dies'], answer: 1, explanation: '“Ring me at dawn.”' },
        { prompt: 'What does the message promise?', options: ['The crown will melt', 'The sleepers will find their way home', 'The voice will stop singing', 'The bridge will open'], answer: 1, explanation: '“Every sleeper will find the way home.”' },
      ],
      signature: { text: 'S R', flag: 'tongue_signed' } } }),

  // 3. Word Ladder — Chapter II, the moving paths
  X({ id: 'mg_ladder', title: 'The Moving Paths', setting: 'board', ability: 'VOC', skillTags: ['spelling', 'word knowledge'],
    narrativeFrame: 'The signposts in this part of the woods change their words when you look away. An old rhyme says: “change one letter, keep one word, and the path will keep its word.”',
    instructions: 'Change LOST into HOME, one letter at a time. Every step must be a real English word. Any route that works is correct.',
    body: { type: 'ladder', start: 'lost', end: 'home', maxSteps: 4, clues: ['A person who welcomes guests.', 'A long tube for water.', 'Where you live.'] } }),

  // 4. Memory Match — Chapter II, Tam's lanterns
  X({ id: 'mg_memory', title: 'Lanterns of Opposites', setting: 'board', ability: 'VOC', skillTags: ['antonyms', 'vocabulary'],
    narrativeFrame: 'The sleepers’ abandoned lanterns flicker in pairs. Each lantern only goes out when it finds its opposite.',
    instructions: 'Turn over two lanterns at a time. Match each word with its opposite.',
    body: { type: 'memory', relation: 'opposites', pairs: [
      { a: 'remember', b: 'forget' }, { a: 'wake', b: 'sleep' }, { a: 'dawn', b: 'dusk' },
      { a: 'ancient', b: 'modern' }, { a: 'reveal', b: 'conceal' }, { a: 'borrow', b: 'lend' },
    ] } }),

  // 5. Logic Grid — Chapter III, the bridge register
  X({ id: 'mg_logic', title: 'Who Crossed the Bridge?', setting: 'book', ability: 'UND', skillTags: ['deduction', 'reading for detail', 'negation'],
    narrativeFrame: 'Ser Caddoc keeps a register of everyone he let pass. The last page is smudged. He will tell you what he remembers — if you can work out the rest.',
    instructions: 'Use the clues to work out what each traveller carried and where they went. Every item and place is used exactly once.',
    body: { type: 'logic',
      rowCategory: { name: 'Traveller', items: ['Hale', 'Merrow', 'Ostin', 'Penn'] },
      columns: [{ name: 'Carried', items: ['bell', 'letter', 'map', 'lantern'] }, { name: 'Going to', items: ['castle', 'chapel', 'foundry', 'market'] }],
      clues: [
        'The traveller with the bell was going to the foundry.',
        'Penn was going to the chapel.',
        'Whoever carried the map was going to the market.',
        'Hale carried neither the map nor the lantern.',
        'Merrow was not going to the castle.',
        'Ostin did not carry the bell.',
        'Penn did not carry the letter.',
        'Merrow did not carry the map.',
      ],
      constraints: [
        { is: ['bell', 'foundry'] }, { is: ['Penn', 'chapel'] }, { is: ['map', 'market'] },
        { not: ['Hale', 'map'] }, { not: ['Hale', 'lantern'] }, { not: ['Merrow', 'castle'] }, { not: ['Ostin', 'bell'] }, { not: ['Penn', 'letter'] }, { not: ['Merrow', 'map'] },
      ],
      solution: { Hale: ['letter', 'castle'], Merrow: ['bell', 'foundry'], Ostin: ['map', 'market'], Penn: ['lantern', 'chapel'] },
      question: { prompt: 'Who carried a letter to the castle — the same road Ilsa Rook’s letter talks about?', options: ['Hale', 'Merrow', 'Ostin', 'Penn'], answer: 0, explanation: 'Hale: the only one left who could carry the letter, and the castle is the only place left for the letter.' } } }),

  // 6. Odd One Out — Chapter III, Caddoc's test
  X({ id: 'mg_oddone', title: 'The Knight’s Four Riddles', setting: 'stone', ability: 'INF', skillTags: ['categorisation', 'justifying a choice', 'silent letters'],
    narrativeFrame: '“A true reason,” says Ser Caddoc, “is worth more than a right answer.” He sets four groups of words before you. In each, one does not belong — and you must say why.',
    instructions: 'In each set choose the word that does not belong AND the reason. Some sets have more than one good answer.',
    body: { type: 'oddone', sets: [
      { options: ['promise', 'vow', 'oath', 'threat'], reasons: ['It is a warning of harm, not a commitment to keep faith.', 'It is the only word with two syllables.', 'It is the only word that cannot be a verb.'], accepted: [{ odd: 3, reason: 0 }, { odd: 0, reason: 1 }], explanation: 'A threat promises harm. “Promise” is also odd: two syllables. “Oath” and “threat” are both nouns only, so reason 3 does not single one out.' },
      { options: ['bridge', 'river', 'ford', 'ferry'], reasons: ['It is the water itself, not a way across it.', 'It is the only one made of stone.', 'It is the only one with a double letter.'], accepted: [{ odd: 1, reason: 0 }, { odd: 3, reason: 2 }], explanation: 'Bridges, fords and ferries are ways across a river, so “river” is odd. “Ferry” is also odd: it is the only word with a double letter (rr). None of them is “the only one made of stone”, so that reason never works.' },
      { options: ['honour', 'honest', 'hour', 'hand'], reasons: ['Its first letter is pronounced.', 'It is an adjective.', 'It is about time.'], accepted: [{ odd: 3, reason: 0 }, { odd: 1, reason: 1 }, { odd: 2, reason: 2 }], explanation: 'The h is silent in honour, honest and hour. Honest is the only adjective; hour is the only time word — three valid answers.' },
      { options: ['knight', 'night', 'knot', 'note'], reasons: ['It has no silent k and no silent gh.', 'It is a person.', 'It is a time of day.'], accepted: [{ odd: 3, reason: 0 }, { odd: 0, reason: 1 }, { odd: 1, reason: 2 }], explanation: 'Note has no silent k or gh. Knight is the only person; night the only time of day.' },
    ] } }),

  // 7. Crossword — Lower Ashenmoor, the Bellwrights' foundry
  X({ id: 'mg_crossword', title: 'The Founder’s Blueprint', setting: 'parchment', ability: 'VOC', skillTags: ['definitions', 'topic vocabulary: metal and bells'],
    narrativeFrame: 'Pinned above the cold furnace is a blueprint for a new bell. The words on it have been cut out — the Bellwrights’ way of testing whether a stranger really knows the trade.',
    instructions: 'Read each clue and fill in the word. Letters are shared where words cross.',
    timed: 240, timedReward: { xp: 10 },
    body: { type: 'crossword', entries: [
      { answer: 'BRONZE', clue: 'A brown metal made of copper and tin; bells are cast from it.' },
      { answer: 'FURNACE', clue: 'A very hot oven used to melt metal.' },
      { answer: 'MOULD', clue: 'A hollow shape you pour liquid metal into.' },
      { answer: 'TONGUE', clue: 'The swinging part inside a bell (also in your mouth).' },
      { answer: 'CHIME', clue: 'A clear, musical ringing sound.' },
      { answer: 'ANVIL', clue: 'The heavy iron block a smith hammers on.' },
      { answer: 'BELL', clue: 'It rings in a tower.' },
    ], secret: { word: 'toll', clue: 'Hidden objective: what does a bell do for the dead? (The Gideon rhyme knows.)', flag: 'foundry_secret' } } }),

  // 8. Connections — Lower Ashenmoor, the Chapel of the Quiet Hour
  X({ id: 'mg_connections', title: 'The Hymn Board', setting: 'board', ability: 'VOC', skillTags: ['word groups', 'multiple meanings', 'synonyms'],
    narrativeFrame: 'Sixteen words hang on the chapel’s hymn board. The sisters say the board is “sorted by meaning”. It is not. Someone wants visitors to see a pattern that isn’t there.',
    instructions: 'Find four groups of four words that share a connection. Select four words and press “Submit group”. Watch out: some words seem to fit two groups.',
    body: { type: 'connections', mistakes: 4, groups: [
      { name: 'Words for quiet', words: ['hush', 'silence', 'stillness', 'calm'], explanation: 'All mean the absence of noise or movement.' },
      { name: 'Parts of a bell', words: ['tongue', 'lip', 'waist', 'shoulder'], explanation: 'Bell-founders name the parts of a bell like a body. “Crown” is also a bell part — the red herring.' },
      { name: 'Ways to take what is not yours', words: ['seize', 'steal', 'claim', 'crown'], explanation: 'To crown yourself is to take a throne. “Claim” and “seize” are the other ways the Order speaks about the king.' },
      { name: 'Units of time', words: ['hour', 'minute', 'second', 'moment'], explanation: '“Second” can also mean number two — another trap.' },
    ] } }),

  // 9. Listening Challenge — Lower Ashenmoor, the Drowned Lantern
  X({ id: 'mg_listening', title: 'Overheard at the Drowned Lantern', setting: 'book', ability: 'LIST', skillTags: ['listening for gist', 'listening for detail', 'speaker attitude', 'implied meaning', 'numbers and times'],
    narrativeFrame: 'From the next booth come two low voices: a smuggler and someone who smells of incense. You keep your head down and listen.',
    instructions: 'Listen to the conversation (or read the transcript if your teacher allows it). Answer the questions; each one tests a different listening skill.',
    audio: { title: 'Two voices in the Drowned Lantern', lines: [
      { speaker: 'Smuggler', text: 'Three crates of candles, the black ones, through the water-gate by midnight. That’s what you asked for.', voiceHint: 'low' },
      { speaker: 'Sister', text: 'Not three. Five. The Mother Superior wants the whole chapel dark except for our candles on the night of the new moon.', voiceHint: 'high' },
      { speaker: 'Smuggler', text: 'Five, then. Price goes up. And I don’t like it — the bells have been quiet for a week, and people are saying it’s not natural.', voiceHint: 'low' },
      { speaker: 'Sister', text: 'People say a great many things. The bells were only ever a habit. When the king wears the crown, nobody will need them again.', voiceHint: 'high' },
      { speaker: 'Smuggler', text: 'And the bell-founder’s girl? The Rook woman? She was asking questions at the docks yesterday.', voiceHint: 'low' },
      { speaker: 'Sister', text: 'Then she will be answered. The watch-house has her name. First the candles, then the girl. Midnight — don’t be late.', voiceHint: 'high' },
    ] },
    body: { type: 'listening', questions: [
      { skill: 'gist', prompt: 'What is the conversation mainly about?', options: ['Buying food for the chapel', 'A secret delivery connected to the new moon', 'Repairing the bells', 'Leaving the city'], answer: 1, explanation: 'Candles delivered secretly through the water-gate for the night of the new moon.' },
      { skill: 'detail / numbers', prompt: 'How many crates does the Sister finally ask for?', options: ['Three', 'Four', 'Five', 'Nine'], answer: 2, explanation: '“Not three. Five.”' },
      { skill: 'speaker attitude', prompt: 'How does the smuggler feel about the job?', options: ['Excited', 'Uneasy', 'Bored', 'Angry with the Sister'], answer: 1, explanation: '“I don’t like it… people are saying it’s not natural.”' },
      { skill: 'implied meaning', prompt: '“Then she will be answered” most likely means…', options: ['Someone will reply to Ilsa’s letter', 'Ilsa will be dealt with — probably arrested', 'Ilsa will get a job', 'The Sister will talk to Ilsa kindly'], answer: 1, explanation: 'The next line — “The watch-house has her name” — shows the threat.' },
      { skill: 'opinion vs fact', prompt: 'Which of these is the Sister’s opinion, not a fact?', options: ['The bells have been quiet for a week', '“The bells were only ever a habit”', 'The delivery is at midnight', 'Ilsa was at the docks'], answer: 1, explanation: 'It is her view; the archive proves the bells mattered.' },
    ], sequence: { prompt: 'Put the Sister’s plan in order', events: ['The candles arrive through the water-gate', 'Ilsa Rook is arrested', 'The king wears the crown at the new moon'] } } }),

  // 10. Error Detective — Lower Ashenmoor, the watch-house copies of the 412 proclamation
  X({ id: 'mg_detective', title: 'The Forged Copies', setting: 'parchment', ability: 'GRM', skillTags: ['error correction', 'past simple vs present perfect', 'subject–verb agreement', 'articles'],
    narrativeFrame: 'The watch-house has six “ancient” copies of the 412 proclamation, newly nailed to its door. A real royal scribe of 412 never made mistakes. These copies have several.',
    instructions: 'For each line, either mark it “correct” or click the wrong word and type the correction. Not every line has an error.',
    body: { type: 'detective', sentences: [
      { text: 'Let it be known in every town and village.', explanation: 'Correct — a formal command.' },
      { text: 'The witch Sabine Rook have been found guilty of treason.', error: { wrong: 'have', corrections: ['has'] }, explanation: 'Singular subject (Sabine Rook) → “has been found”.' },
      { text: 'She forged the cursed crown in the autumn of this year.', explanation: 'Correct — past simple with a finished time.' },
      { text: 'The crown has melted in the fire last night.', error: { wrong: 'has', corrections: ['was', 'had'] }, explanation: 'With “last night” we use the past simple: “The crown melted / was melted in the fire last night.” (Here: “was melted” — type “was”.)' },
      { text: 'The sleepers have woken and returned to the their families.', error: { wrong: 'the', corrections: ['their', '(delete)', 'delete', ''] }, explanation: 'Two determiners together: “to their families”. Delete “the”.' },
      { text: 'Any person who allow a bell to fall silent shall be punished.', error: { wrong: 'allow', corrections: ['allows'] }, explanation: '“Any person who allows…” — third person singular.' },
    ] } }),

  // 11. Word Building Machine — the market workbench (also used for crafting)
  X({ id: 'mg_wordbuild', title: 'The Word Building Machine', setting: 'mechanism', ability: 'VOC', skillTags: ['prefixes and suffixes', 'word formation'],
    narrativeFrame: 'Odo the merchant’s strangest stock: a brass machine with three wheels. Set a prefix, a root and a suffix to make the word each sentence needs.',
    instructions: 'Choose a prefix (or none) and a suffix (or none) for each root so the word fits the sentence.',
    body: { type: 'wordbuild', items: [
      { sentence: 'The ink has faded; the old letter is now completely ______.', root: 'read', prefixes: ['un', 're', 'mis'], suffixes: ['able', 'er', 'ing'], answers: ['unreadable'], explanation: 'un- (not) + read + -able (can be) = cannot be read.' },
      { sentence: 'The Chancellor gave a ______ answer: everyone could see it was a lie.', root: 'honest', prefixes: ['dis', 'un', 'in'], suffixes: ['ly', 'y', 'ness'], answers: ['dishonest'], explanation: 'The negative prefix for honest is dis-.' },
      { sentence: 'Be ______ with that lantern — the hay will burn.', root: 'care', prefixes: ['un', 'over'], suffixes: ['ful', 'less', 'ing'], answers: ['careful'], explanation: 'careful = with care. (Careless would mean the opposite.)' },
      { sentence: 'It was all a terrible ______; nobody meant to accuse Sabine.', root: 'understand', prefixes: ['mis', 'un', 're'], suffixes: ['ing', 'able', 'ment'], answers: ['misunderstanding'], explanation: 'mis- (wrongly) + understand + -ing (noun).' },
      { sentence: 'The story of the melted crown is simply ______.', root: 'believe', prefixes: ['un', 'dis', 'mis'], suffixes: ['able', 'er', 'ing'], answers: ['unbelievable'], explanation: 'Drop the final -e before -able: unbelievable.' },
      { sentence: 'Wynn’s ______ is the reason the king is desperate.', root: 'ill', prefixes: ['un', 're'], suffixes: ['ness', 'ly', 'ful'], answers: ['illness'], explanation: 'ill + -ness = the noun.' },
    ] } }),

  // 12. Word Search — the archive index
  X({ id: 'mg_wordsearch', title: 'The Archive Index', setting: 'book', ability: 'READ', skillTags: ['document types', 'scanning'],
    narrativeFrame: 'The archive’s index is a grid of letters carved into a stone table. The archivists hid the names of record types in it — and, somewhere, a name they were forbidden to write.',
    instructions: 'Find each kind of document from its description. Click the first and last letter of a word. Words run across, down or diagonally.',
    body: { type: 'wordsearch', size: 11, seed: 412, diagonal: true, targets: [
      { word: 'census', clue: 'An official count of the people.' },
      { word: 'charter', clue: 'A document granting rights to a town.' },
      { word: 'decree', clue: 'An official order from a ruler.' },
      { word: 'ledger', clue: 'A book of accounts — money in, money out.' },
      { word: 'diary', clue: 'A private daily record.' },
      { word: 'treaty', clue: 'A written agreement between countries.' },
      { word: 'deed', clue: 'A document proving who owns land.' },
    ], bonus: { word: 'sabine', clue: 'A forbidden name.', flag: 'found_sabine_name' } } }),

  // 13. Sentence Builder — the archivist's door
  X({ id: 'mg_builder', title: 'The Archivist’s Request Slips', setting: 'parchment', ability: 'GRM', skillTags: ['word order', 'polite requests', 'indirect questions'],
    narrativeFrame: 'The night clerk of the archive accepts only written request slips — politely worded, and in the right order. He has torn yours into words to see if you can put them back.',
    instructions: 'Tap the words in order to build each sentence. More than one order may be correct.',
    body: { type: 'builder', items: [
      { context: 'Ask politely to see the register.', tokens: ['I', 'would', 'like', 'to', 'see', 'the', 'register'], accepted: ['I would like to see the register'], explanation: 'Subject + would like + to-infinitive.' },
      { context: 'An indirect question about the year 412.', tokens: ['Could', 'you', 'tell', 'me', 'where', 'the', 'records', 'are'], accepted: ['Could you tell me where the records are'], explanation: 'In an indirect question the verb comes after the subject: “where the records are”, not “where are the records”.' },
      { context: 'Explain why you need the records.', tokens: ['because', 'I', 'need', 'them', 'the', 'princess', 'is', 'ill'], accepted: ['I need them because the princess is ill', 'because the princess is ill I need them'], explanation: 'Both orders work: the because-clause can come first or second.' },
      { context: 'A promise about the documents.', tokens: ['will', 'I', 'return', 'them', 'before', 'dawn'], accepted: ['I will return them before dawn', 'before dawn I will return them'], explanation: 'Time phrases can start or end the sentence.' },
    ] } }),

  // 14. Mystery Investigation — Wynn's fever
  X({ id: 'mg_mystery', title: 'The Princess’s Fever', setting: 'book', ability: 'INF', skillTags: ['fact vs claim vs assumption', 'contradictions', 'drawing conclusions', 'source reliability'],
    narrativeFrame: 'The court disagrees about when — and why — Princess Wynn fell ill. You have six statements. Two pairs cannot both be true.',
    instructions: 'First sort each statement as a fact (it can be checked in a record), a claim (what someone says), or an assumption (what someone takes for granted). Then pick two pairs of statements that contradict each other. Finally answer the questions.',
    body: { type: 'mystery',
      statements: [
        { id: 's1', who: 'The court register', text: 'The princess’s fever began on the night of the harvest feast.', kind: 'fact' },
        { id: 's2', who: 'The Chancellor', text: '“The princess has been unwell since the spring.”', kind: 'claim' },
        { id: 's3', who: 'The lady-in-waiting', text: '“She started sleeping badly after the king first tried on the old crown.”', kind: 'claim' },
        { id: 's4', who: 'The vault book', text: 'The old crown was taken from the vault on the third day of the harvest month.', kind: 'fact' },
        { id: 's5', who: 'The Chancellor', text: '“Nobody has touched that crown in a hundred years.”', kind: 'claim' },
        { id: 's6', who: 'A sister of the Quiet Hour', text: '“The fever must be a punishment for the bell-founders’ sins.”', kind: 'assumption' },
      ],
      contradictions: [['s1', 's2'], ['s4', 's5']],
      questions: [
        { prompt: 'Which conclusion is best supported by the facts?', options: ['Wynn fell ill in spring, before the crown was touched.', 'The crown was taken out shortly before Wynn fell ill.', 'The bell-founders caused the fever.', 'The lady-in-waiting is lying.'], answer: 1, explanation: 'The two records place the crown’s removal just before the harvest-feast fever.' },
        { prompt: 'Whose statements are least reliable?', options: ['The court register', 'The vault book', 'The Chancellor', 'The lady-in-waiting'], answer: 2, explanation: 'Both Chancellor statements are contradicted by written records.' },
        { prompt: 'What would you most need to check next?', options: ['Who asked for the crown to be taken from the vault', 'What was eaten at the feast', 'Whether the sisters like the bell-founders', 'How old the lady-in-waiting is'], answer: 0, explanation: 'The question that would connect the crown to a person — and a motive.' },
      ] } }),

  // 15. Story Reconstruction — Wynn's torn diary
  X({ id: 'mg_story', title: 'Wynn’s Torn Diary', setting: 'book', ability: 'UND', skillTags: ['sequencing', 'cohesion', 'reference words'],
    narrativeFrame: 'Someone tore the last pages out of the princess’s diary and scattered them in the archive. Put them back in order. The little words — “then”, “that night”, “it” — are your guide.',
    instructions: 'Arrange the fragments into the most logical order. Use time words and pronouns (it, she, that) as clues. Two orders are accepted.',
    body: { type: 'story',
      fragments: [
        'Father came back from the vault with a box wrapped in black cloth. He would not tell me what was inside it.',
        'That night I heard him in the throne room, talking to it as if it could answer.',
        'In the morning the bells did not ring for breakfast, and I felt so tired I could not lift my spoon.',
        'Since then I sleep most of the day. When I am awake, I hear singing from very far away.',
        'If anyone finds this: it is not Father’s fault. It is the crown’s. Please tell him I said so.',
      ],
      alsoAccept: [[0, 1, 2, 4, 3]],
      cues: ['Starts the story: the box arrives.', '“That night… it” — refers back to the box.', '“In the morning” follows “that night”.', '“Since then” — a later summary.', 'A final message (could also come before the summary).'] } }),
];
