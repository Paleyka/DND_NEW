import type { AbilityKey, QuickQuestion } from '../types';

/**
 * Combat quick questions at A1–A2 and C1. B1–B2 items are in pools.ts.
 * Target words do not repeat between levels. Spoken lines (`audio`) are printed while listening is disabled.
 */
export const POOLS_A1: Partial<Record<AbilityKey, QuickQuestion[]>> = {
  VOC: [
    { prompt: 'The road is wet and dangerous at night. The opposite of “dangerous” is…', options: ['safe', 'dark', 'long', 'cold'], answer: 0, explanation: 'Dangerous ↔ safe.' },
    { prompt: 'You need light in the dark tunnel. What do you take?', options: ['a lantern', 'a blanket', 'a spoon', 'a coin'], answer: 0, explanation: 'A lantern gives light.' },
    { prompt: 'The old man is very tired. He wants to…', options: ['sleep', 'shout', 'run', 'climb'], answer: 0, explanation: 'Tired people want to sleep.' },
    { prompt: 'Choose the word that fits: Please ___ the door. It is cold in here.', options: ['close', 'open', 'break', 'paint'], answer: 0, explanation: 'You close the door to keep the cold out.' },
    { prompt: 'A “key” is used to…', options: ['open a lock', 'cook food', 'write a letter', 'carry water'], answer: 0, explanation: 'A key opens a lock.' },
    { prompt: 'The soldier is not happy. He is…', options: ['angry', 'hungry', 'early', 'empty'], answer: 0, explanation: 'Not happy → angry (or sad).' },
    { prompt: 'Which word is a place where you can buy bread?', options: ['a bakery', 'a bridge', 'a chapel', 'a well'], answer: 0, explanation: 'A bakery sells bread.' },
    { prompt: 'The bell is very loud. The opposite of “loud” is…', options: ['quiet', 'heavy', 'small', 'slow'], answer: 0, explanation: 'Loud ↔ quiet.' },
  ],
  GRM: [
    { prompt: 'Yesterday the bells ___ at three o’clock.', options: ['stopped', 'stop', 'stopping', 'stops'], answer: 0, explanation: '“Yesterday” → past simple: stopped.' },
    { prompt: 'Look! The guard ___ towards us.', options: ['is coming', 'come', 'came', 'comes'], answer: 0, explanation: '“Look!” → happening now: present continuous.' },
    { prompt: 'The bridge is ___ than the old road.', options: ['shorter', 'more short', 'shortest', 'the short'], answer: 0, explanation: 'Short adjective + -er for comparatives.' },
    { prompt: 'The key is ___ the table.', options: ['on', 'at', 'to', 'of'], answer: 0, explanation: 'Things lie on a table.' },
    { prompt: 'You ___ go into the woods alone. It is not safe.', options: ['shouldn’t', 'should', 'can', 'must to'], answer: 0, explanation: '“Not safe” → advice: shouldn’t.' },
    { prompt: '___ you help me, please?', options: ['Can', 'Do', 'Are', 'Have'], answer: 0, explanation: '“Can you…?” is a request.' },
    { prompt: 'Thomas ___ in the village for many years.', options: ['has lived', 'live', 'living', 'is live'], answer: 0, explanation: 'For many years up to now → present perfect.' },
    { prompt: 'There ___ two soldiers at the gate.', options: ['are', 'is', 'be', 'am'], answer: 0, explanation: 'Plural → there are.' },
  ],
  INF: [
    { prompt: 'The man’s boots are wet and muddy. He says, “I stayed at home all day.” What do you think?', options: ['He was probably outside.', 'He has new boots.', 'He likes rain.', 'He is very tidy.'], answer: 0, explanation: 'Wet, muddy boots show he was outside.' },
    { prompt: 'The dog stops at the door and will not go in. Why, probably?', options: ['It is afraid of something inside.', 'It is very hungry.', 'It wants to sleep.', 'It likes the door.'], answer: 0, explanation: 'Animals stop when they are afraid.' },
    { prompt: 'The shop is dark and the door is locked. It is ten at night. What is true?', options: ['The shop is probably closed.', 'The shop is very busy.', 'The shop sells lamps.', 'The shop is new.'], answer: 0, explanation: 'Dark + locked + late → closed.' },
    { prompt: 'A note says: “Come at night. Come alone.” What does the writer want?', options: ['A secret meeting', 'A big party', 'A morning walk', 'Many visitors'], answer: 0, explanation: 'Night + alone = secret.' },
    { prompt: 'The baker gives you free bread and smiles. How does she feel about you?', options: ['She is friendly.', 'She is angry.', 'She is afraid.', 'She is bored.'], answer: 0, explanation: 'A gift and a smile are friendly.' },
    { prompt: 'Everyone who is missing lived near the chapel. What can you say?', options: ['The chapel may be important.', 'Nobody lives near the chapel.', 'The chapel is new.', 'It is all an accident.'], answer: 0, explanation: 'A shared place may be a link — not proof.' },
  ],
  UND: [
    { prompt: '“First take the lamp, then open the door.” What do you do first?', options: ['Take the lamp', 'Open the door', 'Close the door', 'Wait'], answer: 0, explanation: 'First → the lamp.' },
    { prompt: '“The inn is next to the chapel.” Where is the inn?', options: ['Beside the chapel', 'Inside the chapel', 'Far from the chapel', 'Under the chapel'], answer: 0, explanation: 'Next to = beside.' },
    { prompt: '“Do not cross the bridge after dark.” When can you cross?', options: ['In the day', 'At night', 'At midnight', 'Never'], answer: 0, explanation: 'Not after dark → in the day.' },
    { prompt: '“The market opens at nine and closes at five.” Is it open at noon?', options: ['Yes', 'No', 'Only on Sunday', 'We do not know'], answer: 0, explanation: 'Noon is between nine and five.' },
    { prompt: '“Speak quietly. The soldiers are near.” What is the instruction?', options: ['Do not make noise', 'Run fast', 'Sing a song', 'Light a fire'], answer: 0, explanation: 'Quietly = no noise.' },
    { prompt: '“Drink this before you sleep.” When do you drink it?', options: ['Before sleeping', 'After waking up', 'At lunch', 'Never'], answer: 0, explanation: 'Before you sleep.' },
  ],
  LIST: [
    { prompt: 'Listen. When did the bells stop?', options: ['At three in the morning', 'At three in the afternoon', 'At seven in the evening', 'At midnight'], answer: 0, explanation: '“Three in the morning.”', audio: 'The bells stopped at three in the morning. Everybody was asleep.' },
    { prompt: 'Listen. Which way should you go?', options: ['Left, by the river', 'Right, to the lights', 'Back to the inn', 'Up the hill'], answer: 0, explanation: '“Go left and walk by the river.”', audio: 'Don’t go to the lights. Go left and walk by the river.' },
    { prompt: 'Listen. What does the stranger want?', options: ['Your name', 'Your money', 'Your horse', 'Your bread'], answer: 0, explanation: '“Tell me your name.”', audio: 'I don’t want your money. Tell me your name.' },
    { prompt: 'Listen. How many guards are awake?', options: ['Two', 'Three', 'One', 'None'], answer: 0, explanation: 'Three guards, but only two are awake.', audio: 'There are three guards at the door. Two are awake and one is sleeping.' },
    { prompt: 'Listen. Why is the woman sad?', options: ['Her son is missing.', 'She lost her money.', 'It is raining.', 'She is ill.'], answer: 0, explanation: '“My son did not come home.”', audio: 'I am sad because my son did not come home last night.' },
    { prompt: 'Listen. What must you NOT do?', options: ['Touch the water', 'Light a fire', 'Sit down', 'Talk'], answer: 0, explanation: '“Don’t touch the water.”', audio: 'You can sit down and talk, but don’t touch the water.' },
  ],
  SPK: [
    { prompt: 'Which is the most polite?', options: ['Could you open the gate, please?', 'Open the gate.', 'Gate. Now.', 'You open gate.'], answer: 0, explanation: '“Could you…, please?” is polite.' },
    { prompt: 'The guard asks, “Why are you here?” Choose the best answer.', options: ['I am here to find a friend. He is missing.', 'Because.', 'Not your business.', 'Here I am.'], answer: 0, explanation: 'It gives a clear reason.' },
    { prompt: 'How do you say sorry politely?', options: ['I’m sorry. I made a mistake.', 'Whatever.', 'Your fault.', 'No.'], answer: 0, explanation: 'Say sorry and explain.' },
    { prompt: 'Which sentence gives a reason?', options: ['Please help me because the child is lost.', 'Please help me.', 'Help!', 'I am here.'], answer: 0, explanation: '“Because…” gives the reason.' },
    { prompt: 'Which is a good way to disagree?', options: ['I don’t think so, but I understand you.', 'You are stupid.', 'No, no, no.', 'Be quiet.'], answer: 0, explanation: 'Polite disagreement.' },
    { prompt: 'The best way to finish a deal:', options: ['So, do we agree?', 'Bye.', 'I don’t care.', 'Maybe.'], answer: 0, explanation: 'A clear question asks for a decision.' },
  ],
};

export const POOLS_C1: Partial<Record<AbilityKey, QuickQuestion[]>> = {
  VOC: [
    { prompt: 'The envoy’s account was deliberately “oblique”. This means it was…', options: ['indirect, avoiding a plain statement', 'hostile and openly accusing', 'brief but entirely complete', 'translated from another language'], answer: 0, explanation: 'Oblique = not stated directly.' },
    { prompt: 'Choose the strongest collocation: The proclamation was a ___ attempt to rewrite history.', options: ['blatant', 'heavy', 'wide', 'loud'], answer: 0, explanation: '“A blatant attempt” = obvious and shameless.' },
    { prompt: '“The Chancellor’s offer came with strings attached.” The idiom means the offer…', options: ['had hidden conditions', 'was delivered by courier', 'was legally binding', 'was made in public'], answer: 0, explanation: 'Strings attached = conditions.' },
    { prompt: 'Which word has the most negative connotation for someone who changes their mind often?', options: ['capricious', 'flexible', 'adaptable', 'open-minded'], answer: 0, explanation: 'Capricious suggests unreliability.' },
    { prompt: '“The magistrate’s report glosses over the missing entries.” To gloss over is to…', options: ['treat something briefly to avoid attention', 'explain something in detail', 'translate something exactly', 'decorate a page'], answer: 0, explanation: 'Gloss over = deal with superficially, hiding problems.' },
    { prompt: 'In “the archive’s holdings”, “holdings” means…', options: ['the collection of documents it keeps', 'the guards who protect it', 'the debts it owes', 'the rooms where people wait'], answer: 0, explanation: 'Polysemy: holdings = items owned or kept.' },
    { prompt: 'Which verb completes it best? The new evidence may ___ the official account.', options: ['undermine', 'underline', 'underwrite', 'understate'], answer: 0, explanation: 'Undermine = weaken.' },
    { prompt: '“A Pyrrhic peace” is one that…', options: ['costs so much it is hardly a victory', 'lasts for a very long time', 'is signed by both sides at once', 'nobody remembers afterwards'], answer: 0, explanation: 'A Pyrrhic victory is won at ruinous cost.' },
  ],
  GRM: [
    { prompt: 'Choose the correct inversion: ___ the King known, he would have stopped the attack.', options: ['Had', 'Did', 'Should', 'Were'], answer: 0, explanation: 'Inverted third conditional: Had + subject + past participle.' },
    { prompt: 'Mixed conditional: If the record had not been altered, Thomas ___ a free man today.', options: ['would be', 'would have been', 'will be', 'had been'], answer: 0, explanation: 'Past condition → present result: would be.' },
    { prompt: '___ by the bell, Thomas fled to the inn.', options: ['Rejected', 'Rejecting', 'Having rejected', 'To reject'], answer: 0, explanation: 'Passive participle clause: he was rejected.' },
    { prompt: 'Not only ___ the orders, but she also forged the signatures.', options: ['did she write', 'she wrote', 'she did write', 'wrote she'], answer: 0, explanation: 'Negative adverbial at the front → auxiliary inversion.' },
    { prompt: 'Choose the most appropriately hedged statement for an official report.', options: ['The evidence would appear to suggest that Graven was inhabited.', 'Graven was definitely full of people.', 'Everybody knows Graven was inhabited.', 'Graven was inhabited, obviously.'], answer: 0, explanation: '“Would appear to suggest” hedges a claim.' },
    { prompt: 'Nominalise: “Because the records returned, the bells stopped.” → “The ___ of the records caused the bells to stop.”', options: ['return', 'returning back', 'returned', 'returnal'], answer: 0, explanation: 'Return (n.).' },
    { prompt: 'Little ___ that the note had been written by the King himself.', options: ['did they suspect', 'they suspected', 'they did suspect', 'suspected they'], answer: 0, explanation: 'Little + inversion.' },
    { prompt: 'It is high time the Hall ___ the excluded a hearing.', options: ['gave', 'gives', 'will give', 'give'], answer: 0, explanation: '“It is high time” + past form.' },
  ],
  INF: [
    { prompt: '“I have no reason to doubt the magistrate,” the clerk says, a little too quickly, glancing at the door. What is implied?', options: ['The clerk has doubts but fears saying so.', 'The clerk fully trusts the magistrate.', 'The clerk wants to leave for lunch.', 'The clerk has never met the magistrate.'], answer: 0, explanation: 'Haste and the glance undercut the words.' },
    { prompt: 'A report says: “No complaints were received.” It does not say whether anyone was allowed to complain. What is the weakness?', options: ['Absence of complaints is taken as proof of satisfaction.', 'It names too many witnesses.', 'It is written in the passive.', 'It contradicts the grain register.'], answer: 0, explanation: 'An unsupported assumption: silence ≠ consent.' },
    { prompt: '“Naturally, every exclusion was voluntary,” says the Chancellor. Which word signals that he is pre-empting objection?', options: ['Naturally', 'every', 'exclusion', 'voluntary'], answer: 0, explanation: '“Naturally” presents a contestable claim as self-evident.' },
    { prompt: 'A narrator tells you he was “nowhere near” Graven, then describes the smoke “drifting east over our camp”. What can you conclude?', options: ['He was closer than he admits.', 'He has a poor memory for wind.', 'The camp was in the capital.', 'Graven did not burn.'], answer: 0, explanation: 'His detail contradicts his claim: an unreliable narrator.' },
    { prompt: '“Some say the King approved the attack.” Why is this weak evidence?', options: ['The source is unnamed and unverifiable.', 'It uses the past tense.', 'It mentions the King.', 'It is too short.'], answer: 0, explanation: '“Some say” attributes a claim to nobody.' },
    { prompt: 'Vale “did not prevent” the release. What does the choice of phrase imply?', options: ['He allowed it while avoiding responsibility for causing it.', 'He tried hard to stop it.', 'He knew nothing about it.', 'He caused it directly.'], answer: 0, explanation: 'A careful phrasing that implies passive complicity.' },
  ],
  UND: [
    { prompt: '“Unless both witnesses are independent, neither statement shall be admitted.” If one witness is the other’s brother…', options: ['neither statement is admitted', 'only the brother’s statement is admitted', 'both are admitted', 'the shorter one is admitted'], answer: 0, explanation: 'Not independent → neither.' },
    { prompt: '“Prior to sealing, and in any event no later than midnight, petitions must be lodged.” When is the last moment?', options: ['Midnight, or sealing if it comes earlier', 'Dawn on the day of sealing', 'Any time before the next ceremony', 'Noon on the previous day'], answer: 0, explanation: 'Whichever comes first.' },
    { prompt: '“Notwithstanding the foregoing, guardians of fact may travel.” “Notwithstanding” means…', options: ['in spite of', 'because of', 'instead of', 'as well as'], answer: 0, explanation: 'Notwithstanding = despite.' },
    { prompt: '“The bell shall record a claim only where three neighbours concur.” Two concur, one objects. The claim is…', options: ['not recorded', 'recorded as disputed', 'recorded', 'sent to the King'], answer: 0, explanation: 'All three must concur.' },
    { prompt: 'Main point: “Whatever its merits as a means of ending the war, the Silence has since served chiefly those it was meant to restrain.”', options: ['The Silence now mainly benefits the powerful people it should have limited.', 'The Silence was a mistake from the start.', 'The war was ended by restraint.', 'The Silence has no merits at all.'], answer: 0, explanation: 'Concession + main claim.' },
    { prompt: '“Testimony given under duress shall be void ab initio.” It is treated as…', options: ['never having been valid', 'valid until challenged', 'valid if repeated', 'valid only in the capital'], answer: 0, explanation: 'Void from the beginning.' },
  ],
  LIST: [
    { prompt: 'Listen. What does the speaker imply about the time on the stopped clocks?', options: ['It marks the moment the record was rewritten.', 'It was chosen at random by the clockmaker.', 'It is when the King was born.', 'It shows the clocks were never wound.'], answer: 0, explanation: '“Not a coincidence… the minute the record decided.”', audio: 'Seventeen past three. People call it a coincidence. It isn’t. It’s the minute the record decided whom to keep.' },
    { prompt: 'Listen. What is the speaker’s attitude to the Chancellor’s offer?', options: ['Sceptical — she suspects a cost', 'Grateful and relieved', 'Indifferent', 'Openly hostile and threatening'], answer: 0, explanation: '“Nothing that generous is free.”', audio: 'He offered grain to every village that signs. Nothing that generous is ever free.' },
    { prompt: 'Listen. Why does the guard let you pass?', options: ['He chooses not to see you.', 'Your papers are in order.', 'He is asleep.', 'You pay him.'], answer: 0, explanation: '“I didn’t see anyone” — a deliberate blind eye.', audio: 'Papers? I didn’t see anyone come through here tonight. Did you, Corporal?' },
    { prompt: 'Listen. What does “I’ll believe it when the bell rings” suggest?', options: ['She doubts it will happen.', 'She expects it very soon.', 'She is certain it is true.', 'She does not care.'], answer: 0, explanation: 'An expression of doubt.', audio: 'They say the King will listen to the witnesses. I’ll believe it when the bell rings.' },
    { prompt: 'Listen. What does the speaker concede?', options: ['That some removals protected people', 'That every removal was a crime', 'That the King is innocent', 'That the archive is safe'], answer: 0, explanation: '“Granted, some removals saved lives.”', audio: 'Granted, some of those removals saved lives. That doesn’t make the rest of them honest.' },
    { prompt: 'Listen. How confident is the speaker about the date?', options: ['Not very — she is relying on memory', 'Completely certain', 'She read it in the register', 'She refuses to say'], answer: 0, explanation: '“If memory serves…”', audio: 'It was the second week of Frost, if memory serves — though my memory isn’t what the record says it is.' },
  ],
  SPK: [
    { prompt: 'Which response best concedes a point while maintaining your position?', options: ['You may well be right about the risk; even so, silence carries a risk of its own.', 'You are right. I give up.', 'That is irrelevant.', 'Risk is not my problem.'], answer: 0, explanation: 'Concession + counterpoint.' },
    { prompt: 'Which is most appropriate in register for addressing the King?', options: ['With respect, Your Majesty, I would ask you to reconsider.', 'Hey, you need to rethink this.', 'Listen, King, this is wrong.', 'Reconsider. Now.'], answer: 0, explanation: 'Formal, deferential register.' },
    { prompt: 'Which sentence softens a direct accusation most effectively?', options: ['It would seem that some of these signatures may not be genuine.', 'You forged these.', 'These are fake, obviously.', 'Somebody lied.'], answer: 0, explanation: 'Hedging: would seem, may.' },
    { prompt: 'Which is the best way to reframe an opponent’s argument fairly?', options: ['If I understand you, your concern is stability rather than secrecy itself.', 'So you just want to hide things.', 'Your argument is nonsense.', 'You always say that.'], answer: 0, explanation: 'Charitable paraphrase before replying.' },
    { prompt: 'Which closing line moves a negotiation to commitment?', options: ['Shall we put that in writing before the bells are rung?', 'Anyway, think about it.', 'I suppose we’ll see.', 'Whatever you prefer.'], answer: 0, explanation: 'A specific, time-bound call to action.' },
    { prompt: 'Which appeal uses the listener’s own values?', options: ['You have always said a king must keep his word — this is that moment.', 'Everyone wants you to do it.', 'Do it because I asked.', 'It would be easier for me.'], answer: 0, explanation: 'Appeal to stated values.' },
  ],
};
