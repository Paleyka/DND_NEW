import type { Cefr } from '../types';

/**
 * Level-adapted interface text: the story introduction and the gameplay instructions.
 * `**bold**` and `*italic*` are rendered by <Md>. Same facts and rules at every level.
 */
export interface IntroText { title: string; paras: string[]; pillars: string[]; note: string }
export interface HowToText { title: string; sections: { h: string; p: string[] }[] }

export const INTRO: Record<Cefr, IntroText> = {
  'A1-A2': {
    title: 'At seventeen minutes past three, every bell in Ashenmoor stopped ringing.',
    paras: [
      'That was three nights ago. At the same minute, every clock in the village of Blackhollow stopped. They have not moved since. Then people began to disappear. Nobody took them from their beds. They are slowly disappearing from the record — the official books of names. A name fades from a notice on the board. A man cannot remember who lived next door. A wife tries to see her husband’s face in her mind, and she cannot.',
      'At dawn on the fifth day, King Edmund will put on the crown. Then one story of the kingdom’s past will be fixed for ever. Whatever is written then will be “the truth”. In Blackhollow, an old courier — a messenger — has carried a warning for twenty-seven years: *whatever happens, do not let the king put on the crown.*',
      'You have come to Blackhollow, a village on nobody’s list. Find out what really happened — and decide what people should remember. In Ashenmoor, **English is your skill. The dice decide your fate. Your choices change the story.**',
    ],
    pillars: [
      '**Read, think, write and speak** to finish challenges inside the story — at your own English level.',
      '**Good answers** give you a language bonus before every important dice roll.',
      '**The d20** (a dice with 20 sides) decides what happens in the world — but never if your English was right.',
      '**Failing moves the story forward.** You can always finish the adventure.',
    ],
    note: 'Chapter I takes about 45–60 minutes. Your teacher can change the level at any time, and you do not have to start again. The game saves automatically in this browser.',
  },
  'B1-B2': {
    title: 'At seventeen minutes past three, every bell in Ashenmoor fell silent.',
    paras: [
      'That was three nights ago. The clocks in Blackhollow stopped at the same minute, and they have not moved since. Then people began to go missing — not taken from their beds, but quietly lost from the record. A name fades from a notice on the board. A neighbour cannot remember who lived next door. A wife looks for her husband’s face and cannot quite find it.',
      'At dawn on the fifth day, King Edmund will put on the crown and seal one version of the kingdom’s history for ever. Whatever is written then will be the truth. An old courier in Blackhollow has carried a warning for twenty-seven years: *whatever happens, do not let the king put on the crown.*',
      'You have come to Blackhollow, a village on nobody’s list. Find out what really happened — and decide what should be remembered. In Ashenmoor, **English is your skill. The dice determine your fate. Your choices shape the story.**',
    ],
    pillars: [
      '**Read, reason, write and speak** to complete challenges inside the story — at your own English level.',
      '**Your answers** give you a language bonus before every important roll.',
      '**The d20** decides what happens in the world — but never whether your English was right.',
      '**Failure moves the story forward.** You will always be able to finish the adventure.',
    ],
    note: 'Chapter I takes about 45–60 minutes. Your teacher can change the level at any time without restarting. Progress saves automatically in this browser.',
  },
  C1: {
    title: 'At seventeen minutes past three, every bell in Ashenmoor fell silent.',
    paras: [
      'That was three nights ago. Every clock in Blackhollow stopped at that same minute, and none has moved since. Then people began to vanish — not snatched from their beds, but quietly dropped from the record. A name fades from a notice on the board. A neighbour can no longer recall who lived next door. A wife searches for her husband’s face and cannot quite find it.',
      'At dawn on the fifth day, King Edmund will put on the crown and seal a single version of the kingdom’s history in perpetuity. Whatever is written then will become the truth. An old courier in Blackhollow has carried a warning for twenty-seven years: *whatever happens, do not let the king put on the crown.*',
      'You have come to Blackhollow, a village on nobody’s list, to discover what really happened — and to decide what deserves to be remembered. In Ashenmoor, **English is your skill. The dice determine your fate. Your choices shape the story.**',
    ],
    pillars: [
      '**Read, reason, write and speak** your way through challenges woven into the story — pitched at your own English level.',
      '**Your answers** earn a language bonus before every consequential roll.',
      '**The d20** decides what happens in the world — never whether your English was correct.',
      '**Failure drives the story forward.** You will always be able to reach an ending.',
    ],
    note: 'Chapter I takes roughly 45–60 minutes. Your teacher can change the level at any point without a restart. Progress is saved automatically in this browser.',
  },
};

export const HOWTO: Record<Cefr, HowToText> = {
  'A1-A2': {
    title: 'How to play',
    sections: [
      { h: 'The main check', p: ['If your total is the same as the Difficulty Class (DC) or higher, you succeed. Before every normal roll, you can see the ability, the DC, every bonus and your exact chance of success.'] },
      { h: 'Language bonus', p: ['Most important checks start with an English challenge from the story. Your score becomes a bonus: 0–49% → +0, 50–74% → +2, 75–99% → +4, 100% → +5 (your teacher can change this). A perfect answer also gives you Inspiration.', 'The DC shows how hard the action is *in the story*. How hard the English is depends on the level your teacher chooses. A higher DC never means harder English.'] },
      { h: 'Ability scores', p: ['There are eight language abilities: Reading, Listening, Inferencing, Vocabulary, Grammar, Understanding, Writing and Speaking. Modifier = floor((score − 10) ÷ 2). They belong to your *character*. They do not test your real English.'] },
      { h: 'Advantage and disadvantage', p: ['Advantage: roll two d20 and keep the higher one. Disadvantage: roll two and keep the lower one. If you have both, they cancel. More sources never give you more dice. You never get disadvantage because your English level is lower, and you are never punished twice for one wrong answer.'] },
      { h: 'Natural 20 and natural 1', p: ['In normal checks and saving throws, a natural 20 or a natural 1 adds a small surprise to the story (Inspiration and XP, or a small problem). It does **not** change the result: only the total counts. A natural 20 never makes a wrong English answer right. A natural 1 never removes what you have shown you know. In combat attacks, a natural 20 always hits and doubles the damage dice; a natural 1 always misses. The chance shown for attacks includes this rule.'] },
      { h: 'Saving throws and recovery', p: ['Saving throws protect you from traps, curses and danger. If you fail, you can do one short Recovery Challenge or accept a condition for a while. There is never more than one recovery task you must do in one encounter.'] },
      { h: 'Inspiration', p: ['You get it for perfect answers, natural 20s, careful exploring or a teacher’s award (3 at most). Use one to roll again after a failed check.'] },
      { h: 'Combat', p: ['Every action — Attack, Cast Spell, Defend, Use Item, Persuade, Investigate, Escape — uses a short English challenge, then a roll against the enemy’s Armour Class or a DC. Look for warnings (⚠): the enemy is getting ready for a strong attack, and Defend cuts the damage in half.'] },
      { h: 'Falling, resting and saving', p: ['At 0 HP someone rescues you, and you go back to the last safe place. You never lose your English progress. Rest where the story lets you. The game saves automatically; you can also save yourself and export your save as a file.'] },
      { h: 'Two kinds of progress', p: ['Adventure XP comes from quests, discoveries and decisions. Language mastery comes only from your answers — never from lucky dice.'] },
    ],
  },
  'B1-B2': {
    title: 'How to play',
    sections: [
      { h: 'The core check', p: ['If the total is equal to or higher than the Difficulty Class (DC), you succeed. Before every ordinary roll you see the ability, the DC, every modifier and your exact chance of success.'] },
      { h: 'Language performance bonus', p: ['Most important checks start with an English challenge that belongs to the story. Your accuracy becomes a bonus: 0–49% → +0, 50–74% → +2, 75–99% → +4, 100% → +5 (your teacher may adjust this). A perfect answer also earns Inspiration.', 'The DC is how hard the action is *in the story*. How hard the English is depends on the level your teacher selects. A harder DC never means harder English.'] },
      { h: 'Ability scores', p: ['Eight language abilities replace the classic six: Reading, Listening, Inferencing, Vocabulary, Grammar, Understanding, Writing and Speaking. Modifier = floor((score − 10) ÷ 2). These belong to your *character*; they are not a test of your real English.'] },
      { h: 'Advantage and disadvantage', p: ['Advantage: roll two d20 and keep the higher. Disadvantage: roll two and keep the lower. Having both cancels them. Several sources never give extra dice. You never get disadvantage for having a lower English level, and a wrong answer is never punished twice.'] },
      { h: 'House rules for natural 20 and natural 1', p: ['On ordinary checks and saving throws, a natural 20 or natural 1 adds a narrative twist (Inspiration and XP, or a small complication) but does **not** change the result: only the total counts. A natural 20 never makes a wrong English answer right, and a natural 1 never erases what you have shown you know. In combat attack rolls, a natural 20 always hits and doubles the damage dice; a natural 1 always misses. The probability shown for attacks includes this rule.'] },
      { h: 'Saving throws and recovery', p: ['Saving throws protect you from traps, curses and danger. If you fail, you may take one short Recovery Challenge or accept a temporary condition. There is never more than one compulsory recovery task per encounter.'] },
      { h: 'Inspiration', p: ['Earn it with perfect answers, natural 20s, careful exploration or teacher awards (maximum 3). Spend one to reroll the kept die of a failed check.'] },
      { h: 'Combat', p: ['Every action — Attack, Cast Spell, Defend, Use Item, Persuade, Investigate, Escape — uses a short English challenge, then a roll against the foe’s Armour Class or a DC. Watch for warnings (⚠): the enemy is preparing a powerful attack, and Defend halves the damage.'] },
      { h: 'Falling, resting and saving', p: ['At 0 HP you are rescued and return to the last safe place; your English progress is never lost. Rest where the story allows it. The game saves automatically; you can also save manually and export your save as a file.'] },
      { h: 'Two kinds of progress', p: ['Adventure XP comes from quests, discoveries and decisions. Language mastery comes only from your answers — never from lucky dice.'] },
    ],
  },
  C1: {
    title: 'How to play',
    sections: [
      { h: 'The core check', p: ['A total that meets or exceeds the Difficulty Class (DC) succeeds. Before every ordinary roll you are shown the ability, the DC, each modifier and your precise chance of success.'] },
      { h: 'Language performance bonus', p: ['Most consequential checks open with an English challenge embedded in the story. Your accuracy converts into a bonus: 0–49% → +0, 50–74% → +2, 75–99% → +4, 100% → +5 (your teacher may adjust these bands). A flawless answer also earns Inspiration.', 'The DC reflects how hard the action is *within the story*; the difficulty of the English depends solely on the level your teacher selects. A higher DC never means harder English.'] },
      { h: 'Ability scores', p: ['Eight language abilities supplant the classic six: Reading, Listening, Inferencing, Vocabulary, Grammar, Understanding, Writing and Speaking. Modifier = floor((score − 10) ÷ 2). They describe your *character*, not your actual command of English.'] },
      { h: 'Advantage and disadvantage', p: ['Advantage: roll two d20 and keep the higher; disadvantage: roll two and keep the lower. If both apply, they cancel out, and multiple sources never grant additional dice. A lower English level never imposes disadvantage, and no wrong answer is penalised twice.'] },
      { h: 'House rules for natural 20 and natural 1', p: ['On ordinary checks and saving throws, a natural 20 or natural 1 introduces a narrative twist (Inspiration and XP, or a minor complication) but does **not** alter the outcome: only the total counts. A natural 20 never redeems an incorrect English answer, and a natural 1 never cancels what you have demonstrated. On combat attack rolls, a natural 20 always hits and doubles the damage dice, while a natural 1 always misses; the probability displayed for attacks accounts for this.'] },
      { h: 'Saving throws and recovery', p: ['Saving throws guard against traps, curses and danger. On a failure you may attempt one brief Recovery Challenge or accept a temporary condition. No encounter ever imposes more than one compulsory recovery task.'] },
      { h: 'Inspiration', p: ['Earned through flawless answers, natural 20s, thorough exploration or teacher awards (maximum 3). Spend one to reroll the kept die of a failed check.'] },
      { h: 'Combat', p: ['Every action — Attack, Cast Spell, Defend, Use Item, Persuade, Investigate, Escape — involves a short English challenge followed by a roll against the foe’s Armour Class or a DC. Heed the warnings (⚠): the enemy is preparing a powerful attack, and Defend halves the damage.'] },
      { h: 'Falling, resting and saving', p: ['At 0 HP you are rescued and returned to the last safe location; your English progress is never lost. Rest wherever the story permits. The game saves automatically, and you may also save manually and export your save as a file.'] },
      { h: 'Two kinds of progress', p: ['Adventure XP derives from quests, discoveries and decisions. Language mastery derives solely from your answers — never from fortunate dice.'] },
    ],
  },
};
