import type { AbilityKey, Cefr, QuickQuestion } from '../types';
import { POOLS_A1, POOLS_C1 } from './pools_levels';

// Short, self-contained items used by combat actions and spells. POOLS = B1–B2; A1–A2 and C1 pools are in pools_levels.ts.
// Each action draws two questions; accuracy → language performance bonus.
export const POOLS: Partial<Record<AbilityKey, QuickQuestion[]>> = {
  VOC: [
    { prompt: 'The path was so treacherous that two horses fell. “Treacherous” means…', options: ['dangerous and hard to cross', 'long and boring', 'narrow but safe', 'well lit'], answer: 0, explanation: '“Treacherous” describes ground or situations full of hidden danger.' },
    { prompt: 'The candle began to dwindle as the night went on. “Dwindle” means…', options: ['grow brighter', 'become smaller', 'move sideways', 'make noise'], answer: 1, explanation: 'To dwindle is to become gradually smaller.' },
    { prompt: 'Choose the word that fits: The guard refused to ___ the rules, even for the prince.', options: ['bend', 'fold', 'lean', 'curve'], answer: 0, explanation: '“Bend the rules” is a fixed collocation meaning to break them slightly.' },
    { prompt: 'She didn’t heed the warning. “Heed” means…', options: ['write down', 'pay attention to', 'forget', 'repeat'], answer: 1, explanation: 'To heed something is to pay careful attention to it.' },
    { prompt: 'Which phrasal verb means “to stop trying”?', options: ['give in', 'give up', 'give out', 'give off'], answer: 1, explanation: '“Give up” = stop trying. “Give in” = accept defeat to someone.' },
    { prompt: 'The opposite of “reluctant” is…', options: ['eager', 'nervous', 'silent', 'careful'], answer: 0, explanation: 'Reluctant = unwilling; eager = very willing.' },
    { prompt: 'Choose the correct word form: The king’s ___ shocked everyone.', options: ['decide', 'decisive', 'decision', 'decisively'], answer: 2, explanation: 'After a possessive we need a noun: decision.' },
    { prompt: 'A “remnant” of the old wall is…', options: ['a plan for it', 'a small part that remains', 'a painting of it', 'its builder'], answer: 1, explanation: 'A remnant is a small remaining part of something larger.' },
    { prompt: 'The stranger seemed to linger by the door. “Linger” means…', options: ['stay longer than necessary', 'knock loudly', 'run away', 'whisper'], answer: 0, explanation: 'To linger is to stay somewhere longer, often slowly or unwillingly.' },
    { prompt: 'Which word is closest to “ancient”?', options: ['broken', 'very old', 'valuable', 'magical'], answer: 1, explanation: 'Ancient = very old.' },
    { prompt: 'We had to ___ the meeting until next week.', options: ['put off', 'put on', 'put up', 'put out'], answer: 0, explanation: '“Put off” = postpone.' },
    { prompt: 'A “vow” is…', options: ['a kind of song', 'a serious promise', 'a type of weapon', 'a small village'], answer: 1, explanation: 'A vow is a solemn promise.' },
  ],
  GRM: [
    { prompt: 'Choose the correct form: If you ___ the bell, the curse will weaken.', options: ['ring', 'will ring', 'rang', 'had rung'], answer: 0, explanation: 'First conditional: If + present simple, will + verb.' },
    { prompt: 'The gate ___ for two hundred years.', options: ['is closed', 'has been closed', 'closes', 'was closing'], answer: 1, explanation: 'Present perfect passive for a state continuing up to now.' },
    { prompt: 'If I ___ the truth, I would have warned you.', options: ['knew', 'have known', 'had known', 'would know'], answer: 2, explanation: 'Third conditional: If + past perfect, would have + past participle.' },
    { prompt: 'This is the knight ___ guards the bridge.', options: ['which', 'who', 'whose', 'whom he'], answer: 1, explanation: 'Use “who” for people as the subject of a relative clause.' },
    { prompt: 'You ___ touch the crown. It is dangerous.', options: ['mustn’t', 'don’t have to', 'needn’t', 'might'], answer: 0, explanation: '“Mustn’t” expresses prohibition; “don’t have to” means it is not necessary.' },
    { prompt: 'The letter ___ by a traveller last night.', options: ['left', 'was left', 'has left', 'was leaving'], answer: 1, explanation: 'Past simple passive: was/were + past participle.' },
    { prompt: 'This forest is ___ than the one near the village.', options: ['darker', 'more dark', 'darkest', 'the darker'], answer: 0, explanation: 'Short adjectives form the comparative with -er.' },
    { prompt: 'By the time we arrived, the bells ___ ringing.', options: ['stopped', 'had stopped', 'have stopped', 'were stop'], answer: 1, explanation: 'Past perfect for an action completed before another past action.' },
    { prompt: 'She asked me where ___.', options: ['was the archive', 'the archive was', 'is the archive', 'the archive is it'], answer: 1, explanation: 'Reported questions use statement word order.' },
    { prompt: 'I wish I ___ the map with me.', options: ['have', 'had', 'will have', 'am having'], answer: 1, explanation: '“Wish” + past simple for a present situation we want to be different.' },
    { prompt: 'He has lived here ___ the bells stopped.', options: ['for', 'since', 'during', 'from'], answer: 1, explanation: '“Since” + a point in time; “for” + a period.' },
    { prompt: 'Neither the king nor his advisers ___ the truth.', options: ['knows', 'know', 'knowing', 'is knowing'], answer: 1, explanation: 'With “neither…nor”, the verb agrees with the nearer subject (advisers → know).' },
  ],
  INF: [
    { prompt: '“I never go into the forest,” says the hunter, whose boots are covered in fresh pine needles. What can you infer?', options: ['He is telling the truth.', 'He has probably been in the forest recently.', 'He hates hunting.', 'He lost his boots.'], answer: 1, explanation: 'The evidence (fresh pine needles) contradicts his statement.' },
    { prompt: 'The enemy keeps glancing at the door behind it. What is it most likely planning?', options: ['To attack the door', 'To escape or protect something there', 'To sleep', 'To ask for help from you'], answer: 1, explanation: 'Repeated glances suggest the door matters: escape or something it guards.' },
    { prompt: '“You may pass — if you can pay what the bridge asks.” What is implied?', options: ['Passing is free.', 'There is a hidden cost.', 'The bridge is broken.', 'You cannot pass.'], answer: 1, explanation: 'The condition implies a price that has not been stated.' },
    { prompt: 'The note says: “Come alone. Tell no one. Bring the key.” What does the writer most likely want?', options: ['To help you openly', 'Secrecy and control of the key', 'A party', 'To return a key to you'], answer: 1, explanation: 'Every instruction increases secrecy and gives the writer the key.' },
    { prompt: 'The wraith hesitates every time you mention its book. What does this suggest?', options: ['The book matters to it.', 'It cannot hear.', 'It wants to fight more.', 'It is bored.'], answer: 0, explanation: 'Hesitation at one topic shows emotional importance.' },
    { prompt: '“Of course I trust you,” she said, without looking up and while hiding the letter. What can you infer?', options: ['She trusts you completely.', 'She probably does not fully trust you.', 'She cannot read.', 'She is angry about the weather.'], answer: 1, explanation: 'Her actions contradict her words.' },
    { prompt: 'Everyone who disappeared lived near the old bell tower. What is the most reasonable conclusion?', options: ['The tower is connected to the disappearances.', 'The bell tower is new.', 'Nobody lives near the tower.', 'The disappearances were random.'], answer: 0, explanation: 'A shared factor suggests a connection — though not proof.' },
    { prompt: 'The knight says, “I have not slept since the old queen died.” The old queen died 200 years ago. What can you infer?', options: ['He is exaggerating for fun.', 'He is under some kind of curse or magic.', 'He is very young.', 'He never met the queen.'], answer: 1, explanation: 'Living 200 years without sleep suggests magic.' },
  ],
  UND: [
    { prompt: '“First light the candle, then read the inscription, and only then touch the seal.” What do you do second?', options: ['Touch the seal', 'Light the candle', 'Read the inscription', 'Leave'], answer: 2, explanation: 'The order is: candle → inscription → seal.' },
    { prompt: '“The archive is beneath the castle, east of the old kitchens.” Where is the archive?', options: ['Above the kitchens', 'Under the castle, east of the kitchens', 'West of the castle', 'In the kitchens'], answer: 1, explanation: 'Beneath = under; east of the kitchens.' },
    { prompt: '“Drink half the potion now and half at sunrise.” When do you drink the second half?', options: ['Now', 'At sunset', 'At sunrise', 'Never'], answer: 2, explanation: 'The second half is for sunrise.' },
    { prompt: 'Main idea: “Although the village is small, its people are generous, and travellers are always offered bread.”', options: ['The village is too small.', 'The villagers are generous to travellers.', 'Bread is expensive.', 'Travellers are unwelcome.'], answer: 1, explanation: 'The main point is the villagers’ generosity.' },
    { prompt: '“Do not cross the bridge after dark unless the knight allows it.” When CAN you cross after dark?', options: ['Never', 'Only if the knight allows it', 'Only at midnight', 'Whenever you want'], answer: 1, explanation: '“Unless” introduces the exception.' },
    { prompt: '“The bells stopped on Tuesday; the first villager vanished on Wednesday.” Which happened first?', options: ['A villager vanished', 'The bells stopped', 'Both at once', 'The text does not say'], answer: 1, explanation: 'Tuesday comes before Wednesday.' },
    { prompt: '“Keep the lantern low and your voice lower.” What is the instruction about?', options: ['Being quiet and discreet', 'Singing', 'Running fast', 'Lighting fires'], answer: 0, explanation: 'Both parts ask you to be discreet.' },
    { prompt: '“Only those who have been invited may enter, and nobody enters armed.” Who may enter?', options: ['Anyone unarmed', 'Invited people without weapons', 'Armed guests', 'Nobody'], answer: 1, explanation: 'Two conditions: invited AND unarmed.' },
  ],
  LIST: [
    { prompt: 'Listen. At what time did the bells stop, according to the speaker?', options: ['At a quarter past three', 'At seventeen minutes past three', 'At seventeen minutes to three', 'At three minutes past seven'], answer: 1, explanation: '“Seventeen minutes past three” = 03:17. “To three” would be 02:43.', audio: 'The bells stopped at seventeen minutes past three. I remember, because I was counting.' },
    { prompt: 'Listen. Where does the voice tell you to go?', options: ['Left, towards the river', 'Right, towards the lights', 'Back to the village', 'Up the tree'], answer: 0, explanation: 'It said “turn left and follow the river”.', audio: 'Don’t go towards the lights. Turn left and follow the river instead.' },
    { prompt: 'Listen. What does the enemy want?', options: ['Your gold', 'Your name', 'Your lantern', 'Your map'], answer: 1, explanation: 'It asked “tell me your name”.', audio: 'Keep your gold, little traveller. Just tell me your name.' },
    { prompt: 'Listen. How many guards are at the door?', options: ['One', 'Two', 'Three', 'None'], answer: 2, explanation: 'The speaker said there are three guards.', audio: 'There are three guards at the east door, but only two of them are awake.' },
    { prompt: 'Listen. Why is the speaker afraid?', options: ['Because of the dark', 'Because her brother has not come home', 'Because of a storm', 'Because she is lost'], answer: 1, explanation: 'She says her brother has not come home.', audio: 'It is not the dark I am afraid of. My brother has not come home for three nights.' },
    { prompt: 'Listen. What should you NOT do?', options: ['Speak', 'Touch the water', 'Light a fire', 'Run'], answer: 1, explanation: '“Whatever you do, don’t touch the water.”', audio: 'You can light a fire and you can speak freely, but whatever you do, don’t touch the water.' },
  ],
  SPK: [
    { prompt: 'Which sentence is the most persuasive and respectful way to ask the knight to stop fighting?', options: ['Stop it now or else.', 'I understand your duty, but fighting me will not keep your oath — helping me will.', 'Whatever. Let me go.', 'You are old and slow.'], answer: 1, explanation: 'It acknowledges his view and offers a reason that serves his goal.' },
    { prompt: 'The best way to respond to the objection “Why should I trust a stranger?”', options: ['Because I said so.', 'You shouldn’t.', 'You don’t have to trust me — judge me by what I do next. Here is my proof.', 'Trust is boring.'], answer: 2, explanation: 'It accepts the concern and offers evidence.' },
    { prompt: 'Choose the most polite request.', options: ['Give me the key.', 'Would you mind lending me the key for a moment?', 'Key. Now.', 'I take the key, yes?'], answer: 1, explanation: '“Would you mind + -ing” is a polite, indirect request.' },
    { prompt: 'Which argument gives a reason AND a consequence?', options: ['Please let us pass.', 'We must pass because the villagers are in danger; if we wait, more will vanish.', 'We are nice people.', 'Passing is good.'], answer: 1, explanation: 'It gives a reason (danger) and a consequence (more will vanish).' },
    { prompt: 'Which phrase best softens a disagreement?', options: ['You are wrong.', 'I see your point, but I’m not sure that’s the whole story.', 'No.', 'That is stupid.'], answer: 1, explanation: 'It acknowledges the other view before disagreeing.' },
    { prompt: 'Best closing line for a negotiation:', options: ['So, do we have an agreement?', 'Bye.', 'I don’t care what you decide.', 'Maybe whatever.'], answer: 0, explanation: 'A clear closing question invites a decision.' },
  ],
};

export const POOLS_BY_LEVEL: Record<Cefr, Partial<Record<AbilityKey, QuickQuestion[]>>> = { 'A1-A2': POOLS_A1, 'B1-B2': POOLS, C1: POOLS_C1 };

export function poolFor(ability: AbilityKey, level: Cefr = 'B1-B2'): QuickQuestion[] {
  const pools = POOLS_BY_LEVEL[level];
  return pools[ability] ?? pools.VOC!;
}

/** Picks n distinct questions using a seeded walk so the same round always gives the same items. */
export function drawQuestions(ability: AbilityKey, n: number, seed: number, level: Cefr = 'B1-B2'): QuickQuestion[] {
  const pool = poolFor(ability, level);
  const out: QuickQuestion[] = [];
  const used = new Set<number>();
  let s = (Math.abs(seed) % 2147483646) + 1;
  while (out.length < Math.min(n, pool.length)) {
    s = (s * 16807) % 2147483647;
    const i = s % pool.length;
    if (!used.has(i)) { used.add(i); out.push(pool[i]); }
  }
  return out;
}
