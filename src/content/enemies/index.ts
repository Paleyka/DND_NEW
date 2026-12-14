import type { EnemyDef } from '../../types';

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(([
  { id: 'lantern_wisp', name: 'The Lantern Wisp', title: 'a lure of stolen light', ac: 12, hp: 14, tint: '#DDA748', xp: 40, canEscape: true,
    description: 'A lantern with no hand to hold it, swinging gently in the dark. The flame inside has a face, and the face is smiling.',
    weakness: 'It cannot bear its own name spoken plainly. Clear, precise words (Vocabulary) burn it.',
    pattern: ['lure', 'lure', 'flare'],
    attacks: {
      lure: { name: 'Beckoning Glow', bonus: 3, damage: '1d6', text: 'Its light pulls at your thoughts like a hook.' },
      flare: { name: 'Blinding Flare', bonus: 4, damage: '2d6', text: 'White fire bursts across your eyes.', telegraph: 'The Wisp’s flame shrinks to a hard white point. A flare is coming — Defend or ward yourself.' },
    },
    parley: { ability: 'SPK', dc: 13, afterRound: 2, text: 'You remind the Wisp of the traveller it once was.' } },
  { id: 'ser_caddoc', name: 'Ser Caddoc the Unsleeping', title: 'Knight of the Bridge of Oaths', ac: 14, hp: 20, tint: '#77766F', xp: 70, canEscape: false,
    description: 'A tall knight in armour the colour of old rain. He has not slept for two hundred years and it shows in every slow movement.',
    weakness: 'His oath is broken in the middle. Words that complete it (Grammar) cut through his guard.',
    pattern: ['oathblade', 'oathblade', 'judgement'],
    attacks: {
      oathblade: { name: 'Oathblade', bonus: 5, damage: '1d8+2', text: 'His long sword falls like a closing door.' },
      judgement: { name: 'Judgement of the Bridge', bonus: 6, damage: '2d8', text: 'He strikes with the full weight of a broken promise.', telegraph: 'Ser Caddoc lifts his sword in both hands and begins to recite his oath. Judgement is coming.' },
    },
    parley: { ability: 'SPK', dc: 15, afterRound: 1, text: 'You speak to the man inside the oath.' } },
  { id: 'ink_wraith', name: 'The Ink Wraith', title: 'a reader who never finished', ac: 13, hp: 16, tint: '#23454A', xp: 50, canEscape: true,
    description: 'A shape made of running ink, still holding a book it cannot read. Words slide off it and drip onto the floor.',
    weakness: 'It is made of corrupted sentences. Correcting them (Grammar) tears it apart.',
    pattern: ['smudge', 'smudge', 'blot'],
    attacks: {
      smudge: { name: 'Smudge', bonus: 4, damage: '1d6', text: 'Cold ink splashes across your hands and face.' },
      blot: { name: 'Blot Out', bonus: 4, damage: '1d8', text: 'Ink floods your eyes; the letters on every page swim.', condition: 'blotted', telegraph: 'The Wraith gathers itself into a dripping wave. It will try to blot out your sight.' },
    } },
  { id: 'hollow_king', name: 'Aldric, the Hollow King', title: 'King of Ashenmoor, crowned with stolen hours', ac: 15, hp: 30, tint: '#A83224', xp: 150, canEscape: false,
    description: 'A tired man in a crown too large for any head. When he moves, the candles flicker in the wrong order.',
    weakness: 'The crown feeds on silence. Spoken truth (Speaking) and clear meaning (Understanding) weaken its hold.',
    pattern: ['drain', 'sceptre', 'drain', 'toll'],
    attacks: {
      drain: { name: 'Hour Drain', bonus: 5, damage: '1d10', text: 'You feel an hour of your life leave you like breath on a cold day.', heals: true },
      sceptre: { name: 'Sceptre Strike', bonus: 5, damage: '1d8+1', text: 'The heavy sceptre cracks against your shoulder.' },
      toll: { name: 'Toll of Silence', bonus: 6, damage: '2d10', text: 'Every bell in Ashenmoor tolls once, inside your skull.', telegraph: 'The king raises both hands to the crown. The silence in the hall deepens. The Toll of Silence is coming.' },
    },
    parley: { ability: 'SPK', dc: 16, afterRound: 2, text: 'You speak of his daughter, and of the people whose hours he has taken.' } },
] as EnemyDef[]).map((e) => [e.id, e]));
