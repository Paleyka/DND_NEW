import type { SpellDef } from '../../types';

// Original spell list. Each spell is powered by a short language challenge
// drawn from the matching question pool (src/content/pools.ts).
export const SPELLS: Record<string, SpellDef> = Object.fromEntries(([
  { id: 'word_of_embers', name: 'Word of Embers', ability: 'VOC', mp: 2, school: 'Evocation of meaning', pool: 'VOC',
    challenge: 'Choose the correct meaning of a word in context.', effectText: 'Attack roll vs AC. Fire damage 2d6 + VOC modifier.',
    combat: { kind: 'damage', dice: '2d6', addMod: true }, attackRoll: true },
  { id: 'flame_of_syntax', name: 'Flame of Syntax', ability: 'GRM', mp: 3, school: 'Evocation of form', pool: 'GRM',
    challenge: 'Repair a damaged magical sentence.', effectText: 'Attack roll vs AC. Damage 2d6 + GRM modifier; empowered (+1d6) on a perfect repair.',
    combat: { kind: 'damage', dice: '2d6', addMod: true }, attackRoll: true },
  { id: 'shield_of_syntax', name: 'Shield of Syntax', ability: 'GRM', mp: 2, school: 'Abjuration', pool: 'GRM', difficultyDc: 11,
    challenge: 'Correct a grammatical error.', effectText: '+3 AC for 2 enemy turns.', combat: { kind: 'ward', ac: 3, rounds: 2 } },
  { id: 'veil_of_meaning', name: 'Veil of Meaning', ability: 'INF', mp: 2, school: 'Illusion', pool: 'INF', difficultyDc: 11,
    challenge: 'Identify an enemy’s hidden intention.', effectText: 'The next enemy attack has disadvantage.', combat: { kind: 'veil' } },
  { id: 'echo_of_the_past', name: 'Echo of the Past', ability: 'LIST', mp: 2, school: 'Divination', pool: 'LIST', difficultyDc: 10,
    challenge: 'Understand a spoken clue.', effectText: 'Reveals the enemy’s weakness and next move; your next attack has advantage.', combat: { kind: 'reveal' } },
  { id: 'eye_of_the_seeker', name: 'Eye of the Seeker', ability: 'INF', mp: 2, school: 'Divination', pool: 'INF', difficultyDc: 11,
    challenge: 'Spot an implication or contradiction.', effectText: 'Exposes a weak point: enemy AC −2 for 2 rounds.', combat: { kind: 'reveal' } },
  { id: 'rune_of_restoration', name: 'Rune of Restoration', ability: 'UND', mp: 3, school: 'Restoration', pool: 'UND', difficultyDc: 10,
    challenge: 'Reconstruct the correct sequence of events.', effectText: 'Restore 2d4 + UND modifier HP.', combat: { kind: 'heal', dice: '2d4', addMod: true } },
  { id: 'inkbound_pact', name: 'Inkbound Pact', ability: 'WRT', mp: 4, school: 'Binding', pool: 'GRM',
    challenge: 'Compose a short written agreement.', effectText: 'Out of combat: resolves certain conflicts or wins an ally where offered.' },
  { id: 'voice_of_silver', name: 'Voice of Silver', ability: 'SPK', mp: 3, school: 'Enchantment', pool: 'INF', difficultyDc: 13,
    challenge: 'Present a convincing argument.', effectText: 'Attempt to end a fight peacefully (foes who can be reasoned with). Out of combat: raises NPC trust where offered.',
    combat: { kind: 'parley' } },
] as SpellDef[]).map((s) => [s.id, s]));
