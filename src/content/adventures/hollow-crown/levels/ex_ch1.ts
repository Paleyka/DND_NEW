import type { ExerciseDef } from '../../../../types';
import { SPEAKING_RUBRIC, WRITING_RUBRIC } from '../ex_ch1';

/** A1–A2 and C1 versions of the Chapter I challenges (B1–B2 = the base in ex_ch1.ts). */
export type LevelVariant = Partial<Omit<ExerciseDef, 'id' | 'variants' | 'ability' | 'timed' | 'timedReward'>>;
export type LevelMap = Record<string, { 'A1-A2': LevelVariant; C1: LevelVariant }>;
const TFNG = ['True', 'False', 'Not given'];

export const LV_EX_CH1: LevelMap = {
  ex_note: {
    'A1-A2': {
      narrativeFrame: 'Old Absalom gives you an old note. He will not say who wrote it.',
      instructions: 'Read the note. Choose the best answer for each question.',
      vocabulary: ['record'],
      body: { type: 'mcq', questions: [
        { prompt: 'Why did the writer write this note?', options: [
          'To warn the reader not to let the king wear the crown',
          'To ask the reader to find the missing names today',
          'To tell the reader how the long war started',
          'To say sorry for a crime and ask for help'],
          answer: 0, explanation: '“Please do not let the king put on the crown.” The note is a warning.' },
        { prompt: 'Why does the writer want a reader that the bells do not know?', options: [
          'This person is not in the record, so they are free to say no.',
          'This person can read very old handwriting well.',
          'This person will keep the writer’s name a secret.',
          'This person is a soldier and can protect the note.'],
          answer: 0, explanation: 'Someone outside the record has nothing to lose in it. The note asks them to refuse the crown.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Old Absalom presses the note into your hand and will not be drawn on who entrusted it to him. The paper is old; the prose is that of someone educated, careful and deeply uneasy.',
      instructions: 'Read the note closely. Choose the answer the text best supports — several options are plausible on a quick reading.',
      vocabulary: ['expedient', 'amputation', 'closure'],
      body: { type: 'mcq', questions: [
        { prompt: 'What does the writer convey by contrasting “a bandage” with “an amputation”?', options: [
          'The removals were intended as a temporary measure, not a permanent loss',
          'The removals were painful but would allow the kingdom to heal quickly',
          'The removals affected the army far more deeply than ordinary people',
          'The removals ought to have been more drastic than they actually were'],
          answer: 0, explanation: 'A bandage covers a wound for a time; an amputation cannot be undone. He fears the temporary becoming permanent.' },
        { prompt: 'Which tactic does the writer expect supporters of a Final Concordance to use against its critics?', options: [
          'Implying that anyone wanting removals restored secretly wants renewed conflict',
          'Insisting that only the King has the authority to restore what was removed',
          'Claiming that the people removed had all agreed to it at the time',
          'Arguing that the courier cannot be trusted to deliver the warning'],
          answer: 0, explanation: '“Those who object will be made to sound as though they want the war back.” Consent (C) is something he asks about, not a tactic he predicts.' },
      ] },
    },
  },

  ex_register: {
    'A1-A2': {
      narrativeFrame: 'Elara is in the cellar. The guest book is open on the bar.',
      instructions: 'Read the guest book. Match each sentence to a room. There are more rooms than sentences.',
      vocabulary: ['guest book'],
      body: { type: 'matching', pairs: [
        { left: 'A guest wanted some information, but Elara did not give it.', right: 'Room 5' },
        { left: 'There is no name, but somebody eats in this room every day.', right: 'Room 7' },
      ], distractors: ['Room 2', 'Room 4', 'Room 6', 'Room 9'] },
    },
    C1: {
      narrativeFrame: 'Elara has gone down to the cellar, leaving the register open on the bar — whether through carelessness or design is not entirely clear.',
      instructions: 'Match each description to a room. The descriptions paraphrase the register; several rooms resemble each description superficially. Four rooms are not needed.',
      vocabulary: ['conspicuously', 'deferred'],
      body: { type: 'matching', pairs: [
        { left: 'An occupant whose request was formally acknowledged yet pointedly left unmet', right: 'Room 5' },
        { left: 'A room whose occupation is implied by the accounts though never stated outright', right: 'Room 7' },
      ], distractors: ['Room 2', 'Room 3', 'Room 4', 'Room 9'] },
    },
  },

  ex_r7_listen: {
    'A1-A2': {
      narrativeFrame: 'You sit on the dark stairs. Behind the door of Room Seven, two people are talking quietly.',
      instructions: 'Read what you hear. Then answer the questions.',
      audio: { title: 'Through the door of Room Seven', lines: [
        { speaker: 'Elara', text: 'You did not eat again. Please eat something.' },
        { speaker: 'Man', text: 'Last night I went to the chapel bell. I said my name to it. It was silent.' },
        { speaker: 'Elara', text: 'Of course. No bell has rung for three days.' },
        { speaker: 'Man', text: 'No. It made a sound for Agnes. It made a sound for the baker. For me — nothing. It thinks my name is not true.' },
        { speaker: 'Elara', text: 'Lysa was at the chapel again this morning.' },
        { speaker: 'Man', text: 'Did she talk about me?' },
        { speaker: 'Elara', text: 'She said your name. Then she could not say any more.' },
        { speaker: 'Man', text: 'Good. If my wife cannot remember my face, the soldier’s list cannot find me.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'What happened when the man said his name to the bell?', options: [
          'It was silent for him, but not for other people.',
          'It rang very loudly for everyone in the village.',
          'It made a sound for him and for nobody else.',
          'It broke, and now nobody in the village can use it.'],
          answer: 0, explanation: 'It made a sound for Agnes and the baker, but “for me — nothing”.' },
        { prompt: 'Why does the man think he is safe for now?', options: [
          'The soldier’s list is forgetting him, like his wife is.',
          'Elara wrote his name in a different book.',
          'The soldier thinks that he died in the war.',
          'He has changed his clothes and his name.'],
          answer: 0, explanation: '“If my wife cannot remember my face, the soldier’s list cannot find me.”' },
      ] },
    },
    C1: {
      narrativeFrame: 'You sit on the unlit stairs nursing a drink you do not recall ordering. Through the door of Room Seven, two people are making a poor job of whispering.',
      instructions: 'Read the transcript. The questions concern what the speakers imply, not merely what they state.',
      audio: { title: 'Through the door of Room Seven', lines: [
        { speaker: 'Elara', text: 'Not a crumb again. If you insist on hiding under my roof, you might at least have the decency to do it on a full stomach.' },
        { speaker: 'Man', text: 'I went to the chapel bell last night, Elara. Said my name to it, the way we used to swear in court. Nothing.' },
        { speaker: 'Elara', text: 'Hardly surprising. Nothing in the district has rung for three days.' },
        { speaker: 'Man', text: 'That’s just it — it hadn’t gone dead. It hummed for Agnes. It hummed for the baker. The moment I gave my name, it went still, as though it had already heard the case and found against me.' },
        { speaker: 'Elara', text: 'Lysa was on the chapel steps again this morning.' },
        { speaker: 'Man', text: 'Did she… say anything? About me?' },
        { speaker: 'Elara', text: 'She got as far as your name. Whatever was meant to come after it simply wasn’t there.' },
        { speaker: 'Man', text: 'Then the soldier won’t find me yet. If my own wife can’t call my face to mind, his list hasn’t a hope.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'What does the man mean by “as though it had already heard the case and found against me”?', options: [
          'The bell treated his name as a claim it had already judged to be false',
          'The bell had been ordered by a court to remain silent for a time',
          'The bell recognised him as a former witness and refused him protection',
          'The bell required a formal oath before it would respond to anybody'],
          answer: 0, explanation: 'The legal metaphor: a verdict already given. It still hummed for others, so it was not simply silenced (B).' },
        { prompt: 'What does the man’s final remark reveal about how he understands the soldier’s list?', options: [
          'He assumes it draws on the same failing memory as everyone else’s',
          'He believes Elara has persuaded the soldiers to strike his name',
          'He suspects the list was drawn up long before his marriage',
          'He thinks the soldier is reluctant to arrest a former comrade'],
          answer: 0, explanation: 'He links his wife’s fading memory of him to the list: both depend on the same record.' },
      ] },
    },
  },

  ex_r7_speak: {
    'A1-A2': {
      narrativeFrame: 'Elara is cleaning a clean cup. She knows your question. She is waiting.',
      instructions: 'Say (or write) what you would say to Elara. Then check your answer with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 25, rubric: SPEAKING_RUBRIC,
        requirements: ['Be polite. Say hello.', 'Say that you think somebody is in Room Seven.', 'Say why you want to know.', 'Make a promise with “I will…” or “I won’t…”.'],
        outline: ['Hello…', 'I think…', 'I am looking for…', 'I promise…'],
        model: 'Hello, Elara. I am sorry to ask this. I think somebody is in Room Seven, because food goes up every day. I am looking for Thomas Reed. His wife is very sad. I won’t tell the soldiers. I promise.' },
    },
    C1: {
      narrativeFrame: 'Elara is polishing a cup that is already spotless. She knows precisely what you mean to ask, and she is far more interested in how you will ask it.',
      instructions: 'Say (or note) what you would say to Elara. Then assess yourself honestly against the rubric.',
      body: { type: 'open', mode: 'speaking', minWords: 70, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Make clear what you have noticed without it sounding like an accusation (hedge: It looks as though…, I may be wrong, but…).',
          'Distance yourself from the authorities and give your real motive.',
          'Offer something concrete, framed conditionally (Should he wish…, Were he to…).',
          'Acknowledge the risk she would be taking by trusting you.',
        ],
        outline: ['Acknowledge her position.', 'Signal what you know — tentatively.', 'Explain your motive.', 'Make a conditional offer.', 'Recognise the risk.'],
        model: 'I realise I’m asking you to trust a stranger, and I wouldn’t blame you for refusing. It looks as though Room Seven isn’t quite as empty as the magistrate believes — the broth goes up twice a day, after all — though I may have misread that. I’m not here on anyone’s warrant. I was asked to find Thomas Reed, and his wife can no longer picture his face. Should he be willing to speak to me, it would be entirely on his terms, and were he to prefer that I forgot where he is, I would. I know what it would cost you if I turned out to be wrong.' },
    },
  },

  ex_r7_lock: {
    'A1-A2': {
      narrativeFrame: 'Room Seven has no keyhole. There are four brass rings on the door. Each ring has a sentence with one word missing.',
      instructions: 'Choose the word that fits each sentence best.',
      body: { type: 'gapfill', items: [
        { before: 'Please do not', after: 'a noise on these stairs.', answers: ['make'], options: ['make', 'do', 'have', 'take'], explanation: 'We say “make a noise”.' },
        { before: 'Every guest must', after: 'the rules of the house.', answers: ['follow'], options: ['follow', 'walk', 'run', 'go'], explanation: 'We “follow rules”.' },
        { before: 'At this door, always', after: 'the truth.', answers: ['tell'], options: ['tell', 'say', 'speak', 'talk'], explanation: 'We “tell the truth”, not “say the truth”.' },
        { before: 'If you are lost,', after: 'for help.', answers: ['ask'], options: ['ask', 'give', 'take', 'pay'], explanation: 'We “ask for help”.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Room Seven has no keyhole: four brass rings are set into the door, each engraved with a sentence lacking one word. Elara’s grandmother designed it to admit only those who notice how words keep company.',
      instructions: 'Choose the word that forms the natural collocation or idiom. Every option is a real word, and most are close in meaning.',
      body: { type: 'gapfill', items: [
        { before: 'Those who lodge here have every reason to', after: 'under the radar.', answers: ['fly'], options: ['fly', 'swim', 'walk', 'stand'], explanation: '“Fly under the radar” = avoid attention.' },
        { before: 'A guest may', after: 'his right to remain unnamed.', answers: ['invoke'], options: ['invoke', 'evoke', 'provoke', 'revoke'], explanation: 'You “invoke a right” (call on it). To revoke a right is to cancel it; evoke means bring to mind.' },
        { before: 'No one who crosses this threshold may', after: 'a confidence entrusted to them.', answers: ['betray'], options: ['betray', 'deceive', 'cheat', 'defraud'], explanation: '“Betray a confidence” = reveal a secret you were trusted with.' },
        { before: 'The keeper of this house will not', after: 'an eyelid at a guest without papers.', answers: ['bat'], options: ['bat', 'blink', 'flick', 'wink'], explanation: '“Not bat an eyelid” = show no surprise or concern.' },
      ] },
    },
  },

  ex_statement: {
    'A1-A2': {
      narrativeFrame: 'Magistrate Hale shows you what Elara wrote for him. He thinks it is boring.',
      instructions: 'Read Elara’s statement. For each sentence choose TRUE (the text says this), FALSE (the text says the opposite) or NOT GIVEN (the text does not say).',
      body: { type: 'mcq', questions: [
        { prompt: 'There were not many customers at the inn that night.', options: TFNG, answer: 0, explanation: '“It rained, so there were not many customers.”' },
        { prompt: 'Thomas told Elara, “The chapel clock is broken.”', options: TFNG, answer: 2, explanation: 'Elara only thought he was busy with the clock. She does not say he told her anything.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Magistrate Hale lets you read the statement Elara gave him, remarking that it is “a model of tedium”. You suspect tedium was the point.',
      instructions: 'For each statement choose TRUE, FALSE or NOT GIVEN according to the text. Pay attention to what Elara knows first-hand and what she has merely been told.',
      body: { type: 'mcq', questions: [
        { prompt: 'Trade at the inn was slower than usual that evening.', options: TFNG, answer: 0, explanation: '“Trade was lighter than one would expect for the end of the week.”' },
        { prompt: 'Elara can confirm from her own observation that Pell saw nothing unusual.', options: TFNG, answer: 1, explanation: '“I have only his word for it, since I was abed by then.” Her knowledge is second-hand.' },
      ] },
    },
  },

  ex_contract_complete: {
    'A1-A2': {
      narrativeFrame: 'Osric gives you his copy of the contract. He looks very sure of himself.',
      instructions: 'Read the contract. Complete each sentence with ONE word from the contract.',
      vocabulary: ['stall', 'borrow'],
      body: { type: 'gapfill', items: [
        { before: 'Edwin used the money to buy', after: '.', answers: ['wool'], explanation: '“Edwin will buy wool with the money.”' },
        { before: 'If Edwin dies, the new', after: 'of the stall must pay.', answers: ['owner'], explanation: '“If Edwin dies, the new owner of the stall must pay, or give the stall to Osric.”' },
      ] },
    },
    C1: {
      narrativeFrame: 'Osric hands over his copy of the contract with the air of a man who has never lost an argument on paper and does not intend to start now.',
      instructions: 'Complete each sentence with ONE word taken from the contract. The sentences paraphrase the clauses.',
      vocabulary: ['relinquish', 'irrevocable', 'default'],
      body: { type: 'gapfill', items: [
        { before: 'An heir who does not wish to repay may', after: 'the stall instead.', answers: ['relinquish'], explanation: '“…elect either to repay… or to relinquish the stall in full and final settlement.”' },
        { before: 'Once registered, a waiver can never be reversed: it is', after: '.', answers: ['irrevocable'], explanation: '“A waiver so registered shall be irrevocable.” This is why Beatrice’s claim matters so much.' },
      ] },
    },
  },

  ex_debt_vocab: {
    'A1-A2': {
      narrativeFrame: 'People in the market are listening. They do not understand all the words. Help them.',
      instructions: 'Match each word to the situation that shows its meaning.',
      vocabulary: ['borrow', 'lend', 'price', 'promise'],
      body: { type: 'matching', pairs: [
        { left: 'borrow', right: 'Edwin took forty crowns from Osric. He must give them back later.' },
        { left: 'lend', right: 'Osric gave Edwin money for a short time.' },
        { left: 'price', right: 'Beatrice’s blue cloth costs three crowns.' },
        { left: 'rich', right: 'Osric has a lot of money and a big house.' },
        { left: 'poor', right: 'Since Edwin died, Beatrice has very little money.' },
        { left: 'promise', right: 'Osric said, “I will not ask for the money.”' },
      ] },
    },
    C1: {
      narrativeFrame: 'Half the market is listening, and both parties are deploying terms of art that the crowd only half follows. Gloss them — using the case in front of you.',
      instructions: 'Match each term to the situation from the dispute that best exemplifies it.',
      vocabulary: ['liability', 'default', 'forfeit', 'indemnity', 'arrears', 'solvent', 'entitlement', 'precedent'],
      body: { type: 'matching', pairs: [
        { left: 'liability', right: 'Beatrice may be legally answerable for Edwin’s debt now that the stall is hers.' },
        { left: 'default', right: 'Edwin failed to repay by the first day of Harvest.' },
        { left: 'forfeit', right: 'Beatrice could lose the stall as the penalty for non-payment.' },
        { left: 'indemnity', right: 'Osric wants protection against any loss if the waiver proves invalid.' },
        { left: 'arrears', right: 'Interest left unpaid for years has steadily piled up.' },
        { left: 'solvent', right: 'Beatrice insists she can meet all her other debts as they fall due.' },
        { left: 'entitlement', right: 'Osric believes the law gives him a right to the stall.' },
        { left: 'precedent', right: 'A similar dispute was settled in the widow’s favour in another village, and the magistrate may follow it.' },
      ] },
    },
  },

  ex_debt_timeline: {
    'A1-A2': {
      narrativeFrame: 'You ask Beatrice and Osric to stop shouting and tell you what happened, in order.',
      instructions: 'Put the events in order. The first event goes at the top.',
      body: { type: 'ordering', items: [
        'Edwin borrowed forty crowns from Osric to buy wool.',
        'The war ended, and many papers disappeared.',
        'Beatrice says Osric then wrote: “You do not have to pay.”',
        'Edwin died, and the stall became Beatrice’s.',
        'Three weeks ago, the old papers came back.',
        'Now Osric is at the market with his paper. He wants his money.',
      ] },
    },
    C1: {
      narrativeFrame: 'You prevail upon both parties to confine themselves to the sequence of events. They manage it — more or less.',
      instructions: 'Reconstruct the chronology. Time expressions, inversion and participle clauses all carry clues.',
      body: { type: 'ordering', items: [
        'A year before the Winter of Silence, Edwin pledged his stall as security for a loan of forty crowns.',
        'With the war over, the Silence stripped countless entries from the record, the contract among them.',
        'At some point thereafter — if Beatrice is to be believed — Osric put his name to a waiver.',
        'Edwin’s death left the stall, and potentially the debt, in Beatrice’s hands.',
        'Only three weeks ago did the excluded records resurface, the contract with them.',
        'Hard on the heels of their return, Osric appeared at the market demanding settlement.',
      ] },
    },
  },

  ex_debt_speak: {
    'A1-A2': {
      narrativeFrame: 'Everyone is quiet. Beatrice and Osric look at you. You are a stranger, so you can be fair.',
      instructions: 'Say (or write) your idea for a fair answer. Then check it with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 30, rubric: SPEAKING_RUBRIC,
        requirements: ['Say what Osric wants.', 'Say what Beatrice says.', 'Give your idea.', 'Use “should” or “can”.'],
        model: 'Osric wants his forty crowns. Beatrice says Osric wrote that she does not have to pay. I think we should look in the chapel book first. Beatrice can keep her stall for now. Osric can wait one week.' },
    },
    C1: {
      narrativeFrame: 'The crowd has fallen silent. Beatrice and Osric both turn to you — the stranger with no record, and therefore, it is assumed, no axe to grind.',
      instructions: 'Propose a resolution aloud (or in notes), then assess yourself against the rubric.',
      body: { type: 'open', mode: 'speaking', minWords: 80, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Summarise each position even-handedly, without endorsing either.',
          'Identify the clause on which the dispute actually turns.',
          'Propose an interim arrangement and a final test, using hedged modals (it might be wise…, one could argue…).',
          'Anticipate one objection and answer it.',
        ],
        model: 'As I understand it, Osric maintains that the debt passed to Beatrice with the stall, while Beatrice contends it was waived years ago. Everything, it seems to me, turns on the clause stating that a registered waiver is irrevocable: if a waiver was registered, the matter is closed; if not, Osric’s claim may well stand. It might be wise, then, to have the chapel register examined before anything changes hands. In the meantime Beatrice could continue trading, and Osric might hold a signed undertaking rather than the stall itself. One could object that this delays Osric’s remedy — but a week’s delay costs him far less than an unlawful seizure would cost her.' },
    },
  },

  ex_apprentice: {
    'A1-A2': {
      narrativeFrame: 'Beatrice needs help with her price cards. “Good English,” she says. “Simple and correct.”',
      instructions: 'Choose the best word for each shop sentence.',
      body: { type: 'gapfill', items: [
        { before: 'The shop is', after: 'every day from eight to six. Come in!', answers: ['open'], options: ['open', 'closed', 'empty', 'asleep'], explanation: '“Come in!” → the shop is open.' },
        { before: 'How', after: 'is this ribbon? — Two coins.', answers: ['much'], options: ['much', 'many', 'long', 'big'], explanation: '“How much is…?” asks the price.' },
        { before: 'You can', after: 'with coins or silver.', answers: ['pay'], options: ['pay', 'buy', 'sell', 'cost'], explanation: 'You pay with money.' },
        { before: 'This blue wool is very', after: '. Only one coin!', answers: ['cheap'], options: ['cheap', 'expensive', 'heavy', 'old'], explanation: '“Only one coin” → cheap.' },
        { before: 'I would like to', after: 'two metres of linen, please.', answers: ['buy'], options: ['buy', 'sell', 'pay', 'spend'], explanation: 'A customer buys.' },
        { before: 'Thank you for your', after: '. Come again!', answers: ['visit'], options: ['visit', 'walk', 'trip', 'road'], explanation: '“Thank you for your visit.”' },
      ] },
    },
    C1: {
      narrativeFrame: 'Beatrice is drafting terms of trade for buyers in the capital. “They read every word looking for a reason not to pay,” she says. “Give them none.”',
      instructions: 'Choose the word that forms the correct business collocation. The distractors are close in form or meaning.',
      body: { type: 'gapfill', items: [
        { before: 'We are prepared to', after: 'the delivery charge on orders over ten bolts.', answers: ['absorb'], options: ['absorb', 'swallow', 'consume', 'digest'], explanation: 'A business “absorbs a cost” (pays it itself).' },
        { before: 'Our prices are highly', after: 'with those in the capital.', answers: ['competitive'], options: ['competitive', 'competent', 'comparative', 'combative'], explanation: '“Competitive prices” = as low as rivals’.' },
        { before: 'Payment falls', after: 'within thirty days of delivery.', answers: ['due'], options: ['due', 'ripe', 'ready', 'timely'], explanation: '“Payment falls due” = becomes payable.' },
        { before: 'We regret that this line has been', after: 'and will not be restocked.', answers: ['discontinued'], options: ['discontinued', 'disconnected', 'dismissed', 'disbanded'], explanation: 'Products are “discontinued”.' },
        { before: 'Should you wish to', after: 'your order, please notify us in writing.', answers: ['amend'], options: ['amend', 'emend', 'mend', 'append'], explanation: '“Amend an order” = change it. “Emend” is for correcting texts.' },
        { before: 'Bulk buyers may', after: 'for preferential terms.', answers: ['qualify'], options: ['qualify', 'certify', 'justify', 'testify'], explanation: '“Qualify for” = meet the conditions for.' },
      ] },
    },
  },

  ex_house_letters: {
    'A1-A2': {
      narrativeFrame: 'One letter is on the kitchen table. The other is half burned in the fireplace.',
      instructions: 'Read both letters. Then answer the questions.',
      body: { type: 'mcq', questions: [
        { prompt: 'What is new in the second letter?', options: [
          'Men say that the house has no owner in the record.',
          'The aunt wants to sell the house and the garden.',
          'M. writes that she is coming home next week.',
          'The soldiers come back to the village again.'],
          answer: 0, explanation: 'In letter B they say the house “has no owner in the record”. In letter A nobody will take it.' },
        { prompt: 'Somebody still puts blue flowers on the step today. What does this suggest?', options: [
          'Somebody still remembers the family and cares about the house.',
          'The new owners of the house like flowers very much.',
          'The soldiers planted the flowers to hide something.',
          'The aunt sells flowers from the house every day.'],
          answer: 0, explanation: 'Both letters talk about the flowers. Fresh flowers today show that someone still remembers.' },
      ] },
    },
    C1: {
      narrativeFrame: 'One letter lies squarely on the kitchen table, as though meant to be found. The other has been half consumed by the hearth, as though meant not to be.',
      instructions: 'Read both letters. Several questions require you to compare them and to read beyond their literal content.',
      body: { type: 'mcq', questions: [
        { prompt: 'How has the family’s situation shifted between the two letters?', options: [
          'Where the first assumes the house is secure, the second shows officials treating the deed as having no standing',
          'Where the first is openly hostile to the soldiers, the second praises the officials for their courtesy',
          'Where the first mentions selling the house, the second reports that a buyer has finally been found',
          'Where the first expects M. home shortly, the second reports that she has written to refuse'],
          answer: 0, explanation: 'Letter B: the deed is “not in the record”. The officials’ politeness in B is ironic, not praised.' },
        { prompt: 'What is implied by the closing line, “I have left the flowers. Somebody should.”?', options: [
          'That keeping faith with the family has become a quiet act of defiance',
          'That the aunt is preparing to leave the village for good',
          'That the flowers were all the officials allowed her to keep',
          'That M. had specifically asked for the flowers to be removed'],
          answer: 0, explanation: 'Under pressure to erase the family, tending their flowers is a small refusal to forget — and someone still does it today.' },
      ] },
    },
  },

  ex_records_headings: {
    'A1-A2': {
      narrativeFrame: 'Sister Agnes opens five old books. “What is each entry really about?” she asks.',
      instructions: 'Read entries A–E. Match entries A and E to the best heading. You do not need three of the headings.',
      body: { type: 'matching', pairs: [
        { left: 'Entry A', right: 'Someone asked to hide a name' },
        { left: 'Entry E', right: 'A warning, but nobody listened' },
      ], distractors: ['Words that are disappearing', 'Many dead people with no names', 'A family gave their house away'] },
    },
    C1: {
      narrativeFrame: 'Sister Agnes opens five registers at marked pages. “Not what each entry says,” she insists. “What it is about.”',
      instructions: 'Read entries A–E. Match entries A and E to the heading that captures the main point of each. Three headings are distractors.',
      body: { type: 'matching', pairs: [
        { left: 'Entry A', right: 'An official’s deliberate suppression of an identity' },
        { left: 'Entry E', right: 'A diagnosis disregarded by those who heard it' },
      ], distractors: ['A record eroding without any visible damage', 'A death toll acknowledged while the dead remain anonymous', 'A transfer of property attributed to unspecified consent'] },
    },
  },

  ex_records_short: {
    'A1-A2': {
      narrativeFrame: '“Now the small details,” says Agnes. “People hide in small details.”',
      instructions: 'Answer each question with ONE or TWO words from the books.',
      body: { type: 'gapfill', items: [
        { before: 'Who said: do not write the names of the people from Graven?', after: '', answers: ['the king', 'king', 'the king said'], explanation: 'Entry C: “The King said: do not write their names.”' },
        { before: 'What does Thomas say is the problem with the clock?', after: '', answers: ['the bell', 'bell'], explanation: 'Entry E: “the problem is the bell, not the clock.”' },
      ] },
    },
    C1: {
      narrativeFrame: '“Now the particulars,” says Agnes, “because particulars are where people conceal themselves.”',
      instructions: 'Answer each question in NO MORE THAN THREE words. One answer requires you to connect information within the entry.',
      body: { type: 'gapfill', items: [
        { before: 'On whose authority were the Graven dead left unnamed?', after: '', answers: ['royal decree', 'by royal decree', 'the king', 'the king’s', "the king's", 'king'], explanation: 'Entry C: “names withheld by royal decree”.' },
        { before: 'Which official is implicated by the initials in Entry A?', after: '', answers: ['the magistrate', 'magistrate', 'magistrate hale', 'corvin hale', 'hale', 'c.h.'], explanation: 'Entry A: “The initials are those of the magistrate” — C.H., Corvin Hale.' },
      ] },
    },
  },

  ex_gareth: {
    'A1-A2': {
      narrativeFrame: 'Gareth told the magistrate one story. You buy him a drink, and he tells you another.',
      instructions: 'Read what Gareth says. Then answer the questions.',
      audio: { title: 'Gareth, from the beginning', lines: [
        { speaker: 'Gareth', text: 'I told the magistrate that the soldiers took Willem. He asked me, “Did you see soldiers?” And I did.' },
        { speaker: 'Gareth', text: 'There was a cart on the north road. Two soldiers sat on it and ate. Willem walked to them.' },
        { speaker: 'Gareth', text: 'He talked to them. He showed them a paper. One soldier laughed and said, “Go on.”' },
        { speaker: 'Gareth', text: 'Then Willem walked past the cart, into the trees. Alone. He carried his good boots.' },
        { speaker: 'Gareth', text: 'I did not tell the magistrate all this. He was very sure. And Willem’s mother was there.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'Why did the soldiers let Willem go?', options: ['He showed them a paper.', 'He gave them some money.', 'He ran away very fast.', 'They were asleep on the cart.'], answer: 0, explanation: '“He showed them a paper. One soldier laughed and said, ‘Go on.’”' },
        { prompt: 'Which sentence about Gareth is true?', options: ['He told the magistrate only part of the story.', 'He told the magistrate a big lie on purpose.', 'He did not see anything at all that night.', 'He made up the second story to please you.'], answer: 0, explanation: 'He really saw soldiers, but he did not tell the rest.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Gareth Moss gave the magistrate one account. Over a cup of cider, invited to start from the beginning, he offers rather a different one.',
      instructions: 'Read Gareth’s account, then answer. Consider how the account was obtained as well as what it contains.',
      audio: { title: 'Gareth, starting from the beginning', lines: [
        { speaker: 'Gareth', text: 'I told Hale the soldiers took him. Well — that’s what he asked me, isn’t it? “Did you see soldiers?” And I had.' },
        { speaker: 'Gareth', text: 'There was a cart pulled up on the north road, two of them sat on the tailboard with their supper. Willem went straight up to them, and I thought, that’s him done for.' },
        { speaker: 'Gareth', text: 'Only they got talking. He showed them some paper or other, and one of them laughed and waved him on, easy as you like.' },
        { speaker: 'Gareth', text: 'And then he didn’t take the road at all. Cut off into the trees, on his own, with his good boots slung over his shoulder — the pair his mother saved up for.' },
        { speaker: 'Gareth', text: 'I never told Hale the half of it. He’d made his mind up before I opened my mouth, and Hester was standing right there.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'What does Gareth’s comment on the magistrate’s question suggest?', options: [
          'The question was framed in a way that invited one particular answer',
          'The magistrate had already questioned the soldiers about that night',
          'Gareth misunderstood the question because the room was so noisy',
          'The magistrate privately wanted Gareth to protect Willem’s secret'],
          answer: 0, explanation: '“That’s what he asked me, isn’t it?” — a leading question produced a partial answer.' },
        { prompt: 'Which evaluation of Gareth’s first account is most defensible?', options: [
          'Accurate as far as it went, but misleading by omission',
          'Deliberately fabricated in order to shield the soldiers',
          'Unreliable, since he admits he had been drinking heavily',
          'Irrelevant, because Willem returned the following day'],
          answer: 0, explanation: 'He did see soldiers; he left out everything that changed the meaning. He never says he was drinking that night (C).' },
      ] },
    },
  },

  ex_hester_notice: {
    'A1-A2': {
      narrativeFrame: 'Hester’s notices keep fading. “Please write a better one,” she says.',
      instructions: 'Write a short notice about a missing person (35+ words). Then check it with the list.',
      body: { type: 'open', mode: 'writing', minWords: 35, rubric: WRITING_RUBRIC,
        requirements: ['Write who is missing.', 'Write when and where people saw him last.', 'Describe him: age, hair, clothes.', 'Say what people should do.'],
        model: 'MISSING: WILLEM CRANE. Willem is twenty-six. People saw him last on the north road at night. He is tall and has dark hair. He had good leather boots. Did you see him? Please talk to Hester Crane at the Old Lantern Inn.' },
    },
    C1: {
      narrativeFrame: 'Hester’s notices fade within hours. “Write it so the ink has a reason to stay,” she says — and, you suspect, so that someone who knows something has a reason to speak.',
      instructions: 'Write a missing-person notice (90+ words), then assess it against the rubric.',
      body: { type: 'open', mode: 'writing', minWords: 90, rubric: WRITING_RUBRIC,
        requirements: [
          'Open with a headline that is accurate without being sensational.',
          'Describe him precisely, using at least one participle clause (Last seen walking…, Carrying…).',
          'Make a tactful appeal that reassures people who may be afraid to come forward.',
          'Avoid presenting as fact anything that is only suspected (use hedging where needed).',
        ],
        model: 'HAVE YOU SEEN WILLEM CRANE? Willem, a labourer of twenty-six, was last seen on the north road on the night of the new month, apparently heading towards the woods. He is tall and dark-haired and, when last seen, was carrying a pair of good leather boots over his shoulder. It is possible that he left of his own accord; his family simply wish to know that he is safe. Anyone who saw him that night, or has heard from him since, is asked to speak to Hester Crane at the Old Lantern Inn. No questions will be asked about why you were on the road, and you need not give your name.' },
    },
  },

  ex_thomas: {
    'A1-A2': {
      narrativeFrame: 'Thomas sits on the bed in Room Seven. He tells you his story. He has never told all of it before.',
      instructions: 'Read what Thomas says. Then answer the questions.',
      audio: { title: 'Thomas Reed, in Room Seven', lines: [
        { speaker: 'Thomas', text: 'Twenty-seven years ago I spoke to a judge about Graven. I said there were people in the village when we attacked. I said nobody ordered us to go in.' },
        { speaker: 'Thomas', text: 'After the war, men came. They said, “Your words are gone, for the peace.” I said yes. I was tired, and they gave me money every year.' },
        { speaker: 'Thomas', text: 'Three weeks ago I rang the evening bell. Suddenly I heard my old words inside it. They came back.' },
        { speaker: 'Thomas', text: 'But the official book still says Graven was empty. So now there were two stories, and both cannot be true.' },
        { speaker: 'Thomas', text: 'Three nights ago the bell chose. It kept the official story. It dropped my story — and me. The clock stopped at seventeen minutes past three.' },
        { speaker: 'Thomas', text: 'I came here because Elara’s family always helps people the bells do not want.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'Why are there two stories about Graven now?', options: [
          'His old words came back, and they are different from the official book.',
          'He told a judge a new story about Graven last week.',
          'The King changed the official book again this year.',
          'Elara wrote a second book about Graven for the chapel.'],
          answer: 0, explanation: 'His old words say people lived there; the official book says it was empty.' },
        { prompt: 'What does Thomas think about Elara’s family?', options: [
          'They have helped people like him before.',
          'They work for the King in the capital.',
          'They started the fire at Graven long ago.',
          'They are the owners of the chapel bell.'],
          answer: 0, explanation: '“Elara’s family always helps people the bells do not want.”' },
      ] },
    },
    C1: {
      narrativeFrame: 'Thomas sits on the edge of the bed in Room Seven and gives you, in full, the account he has never given anyone — not even Elara.',
      instructions: 'Read Thomas’s account and answer. Questions concern causes, consequences and what he leaves unsaid.',
      audio: { title: 'Thomas Reed, in Room Seven', lines: [
        { speaker: 'Thomas', text: 'Twenty-seven years ago I gave evidence about Graven. I swore there were people in the village when we went in, and that no one had given the order.' },
        { speaker: 'Thomas', text: 'When the war ended they came and informed me that my evidence had been “withdrawn in the interests of the peace”. I let it go. I was worn out, and the pension that came with my silence was not ungenerous.' },
        { speaker: 'Thomas', text: 'Three weeks ago, ringing the evening bell, I heard my own voice inside it — the old testimony, every word, as if it had been waiting all this time.' },
        { speaker: 'Thomas', text: 'The official record, of course, still has Graven standing empty. Two versions, and no room in the bell for both.' },
        { speaker: 'Thomas', text: 'Three nights ago it settled the matter. It kept the official account and let mine go — and me along with it. That is when the clock stopped. Seventeen minutes past three.' },
        { speaker: 'Thomas', text: 'I came here because Elara’s people have always known what to do with those the bells would rather not remember.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'According to Thomas, what precipitated the crisis three weeks ago?', options: [
          'The reappearance of testimony that the official account could not accommodate',
          'A fresh decree reaffirming that Graven had been empty that winter',
          'His own decision to give his evidence again at the chapel',
          'The sudden withdrawal of the pension he had accepted for years'],
          answer: 0, explanation: 'His old testimony returned and contradicted the official record: “no room in the bell for both”.' },
        { prompt: 'What can be inferred from his reason for coming to the inn?', options: [
          'Elara’s family has a long-standing, unofficial role in sheltering the excluded',
          'Elara has been secretly in the pay of the Royal Concord for years',
          'The inn stands beyond the reach of the chapel bell’s influence',
          'Thomas once served under Elara’s father in the attack on Graven'],
          answer: 0, explanation: '“Elara’s people have always known what to do with those the bells would rather not remember.”' },
      ] },
    },
  },

  ex_brew: {
    'A1-A2': {
      narrativeFrame: 'Fenn tells you his recipe very fast. You wrote the steps in the wrong order.',
      instructions: 'Put the steps of the recipe in the right order. Look for “first”, “next”, “then” and “last”.',
      body: { type: 'ordering', items: [
        'First, wash the yarrow in cold water.',
        'Next, crush it with a little alchemical dust.',
        'Then warm some water, but do not boil it.',
        'Put the green paste into the warm water and stir slowly.',
        'Wait until the colour is clear.',
        'Last, add the honey.',
      ] },
    },
    C1: {
      narrativeFrame: 'Garrick Fenn dictates his focusing tincture at speed and declines, on principle, to repeat himself. Your notes are complete but out of sequence.',
      instructions: 'Restore the order of the procedure. Attend to inversion, time clauses and conditions.',
      body: { type: 'ordering', items: [
        'Begin by rinsing the yarrow in cold water and patting it thoroughly dry.',
        'Grind it with a pinch of alchemical dust until the mixture pales to a light green.',
        'While this is under way, bring the water up to warmth, taking care that it never reaches the boil.',
        'No sooner has the water warmed than the paste should be stirred in, a little at a time.',
        'Leave the mixture undisturbed until every trace of colour has cleared.',
        'Only at that point may the honey be added; added any earlier, it will cloud the tincture.',
      ] },
    },
  },

  ex_alloy: {
    'A1-A2': {
      narrativeFrame: 'Fenn gives you his notebook. “What did I find?” he asks.',
      instructions: 'Read Fenn’s notes in the questions. Choose the best answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'Note: “Ten people said a false thing together. The metal made a sound. I said a true thing alone. No sound.” What does the metal react to?', options: ['How many people agree', 'Only sentences that are true', 'Very loud voices', 'Fenn’s voice and nobody else’s'], answer: 0, explanation: 'A false sentence with ten people → sound. A true sentence alone → nothing.' },
        { prompt: 'Note: “If many people agree, the bells will believe anything.” What is the danger?', options: ['A big, strong group can put a lie into the record.', 'The bells will break very soon.', 'People will stop going to the chapel.', 'The bells will ring all night.'], answer: 0, explanation: 'Agreement, not truth, decides what the bells keep.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Fenn hands you a notebook stained with at least three kinds of acid. “Tell me what you think I’ve established,” he says, “and then I’ll tell you whether you’re right.”',
      instructions: 'Read each extract from Fenn’s notes and choose the conclusion it best supports.',
      body: { type: 'mcq', questions: [
        { prompt: 'Note: “Two groups asserted contradictory propositions simultaneously. The fragment fell silent and remained cold for the better part of an hour.” Which explanation of the district’s silence does this most strongly support?', options: [
          'The bells were incapacitated by mutually incompatible records',
          'The bells had been deliberately muffled by royal command',
          'The bells had worn out after decades of continuous use',
          'The bells respond only to statements made by a single speaker'],
          answer: 0, explanation: 'Contradiction silenced the metal — as the returned records contradicted the official ones.' },
        { prompt: 'Note: “If my hypothesis holds, consensus rather than accuracy is what the metal registers.” What is the most troubling implication?', options: [
          'Whoever can manufacture agreement can manufacture the record',
          'The bells will soon be unable to register anything at all',
          'Accurate records will be rejected even when nobody disputes them',
          'Only trained scholars will be able to interpret the bells'],
          answer: 0, explanation: 'If agreement decides, those who control agreement control history.' },
      ] },
    },
  },

  ex_lisle: {
    'A1-A2': {
      narrativeFrame: 'Corporal Lisle shows you his orders. He is proud of them.',
      instructions: 'Read the parts of the orders in each question. Choose what they really mean.',
      body: { type: 'mcq', questions: [
        { prompt: 'The order says: “Witnesses will go to a safe house in the capital. They cannot say no.” What does this mean?', options: [
          'Soldiers will take the witnesses away, even if they do not want to go.',
          'Witnesses can choose to go to the capital or stay at home.',
          'Witnesses will get money to buy a new house.',
          'Witnesses must visit the capital after the ceremony.'],
          answer: 0, explanation: '“They cannot say no” means they must go.' },
        { prompt: 'The order says: “We will write down the names of people who help people without papers.” Who should worry?', options: [
          'People like Elara, who hide people without papers',
          'Travellers who have lost their bags on the road',
          'Soldiers who come back late to the camp',
          'Children who cannot read the order'],
          answer: 0, explanation: 'Elara helps people without papers.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Corporal Lisle shows you his orders with evident pride. He appears to believe they explain everything. In a sense, they do.',
      instructions: 'Read the extracts and choose the best interpretation of their wording.',
      body: { type: 'mcq', questions: [
        { prompt: '“Restored witnesses are to be extended the hospitality of the capital for the duration of the proceedings. Declining is not envisaged.” What is the effect of “extended the hospitality”?', options: [
          'It presents compulsory detention as though it were a courtesy',
          'It suggests that witnesses will be paid for their testimony',
          'It indicates that the capital lacks adequate accommodation',
          'It implies that witnesses may bring their families with them'],
          answer: 0, explanation: 'A euphemism: combined with “declining is not envisaged”, the invitation is an order.' },
        { prompt: '“Those found to be facilitating the unregistered will be duly noted.” What does the vagueness of “duly noted” achieve?', options: [
          'It threatens consequences without committing to any specific penalty',
          'It reassures helpers that nothing will in fact happen to them',
          'It requires officers to keep accurate written records of arrests',
          'It limits the order to people who have already broken the law'],
          answer: 0, explanation: 'Vague menace: helpers like Elara are warned without anything being promised.' },
      ] },
    },
  },

  ex_brask: {
    'A1-A2': {
      narrativeFrame: 'Sergeant Brask stands at the gate. “No papers, no road,” he says.',
      instructions: 'Say (or write) what you would say to the sergeant. Then check it with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 25, rubric: SPEAKING_RUBRIC,
        requirements: ['Say you understand his job (“I understand…”).', 'Say why you must go.', 'Offer something (“I can…”).', 'Ask politely (“Could I…?”).'],
        model: 'I understand your job, Sergeant. But I have no papers because the bells do not know me. I must go to the capital. A man needs my help. I can write my name in your book. Could I go, please?' },
    },
    C1: {
      narrativeFrame: 'Sergeant Brask leans on the barrier, unhurried. “No papers, no road. Persuade me you’re the exception — and make it good.”',
      instructions: 'Make your case aloud (or in notes), then assess yourself against the rubric.',
      body: { type: 'open', mode: 'speaking', minWords: 70, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Concede the legitimacy of his orders before challenging how they apply to you.',
          'Show that your case falls outside what the rule was designed for.',
          'Offer a guarantee that places responsibility on you rather than on him.',
          'Make your request in a register that is respectful but not servile.',
        ],
        model: 'Your orders are perfectly clear, Sergeant, and I don’t doubt that you are right to follow them. But the rule was written for people who have papers and refuse to show them. I have never had any — the bells have never known me — so I am not evading a requirement I could ever have met. I need to reach the capital before the ceremony, because a man’s testimony depends on it. If you were to enter my name in your own book, the responsibility would be mine, not yours. Would you consider that?' },
    },
  },
};
