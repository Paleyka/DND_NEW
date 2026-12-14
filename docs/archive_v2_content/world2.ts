import type { ClueDef, EncounterTable, EndingDef, EpilogueDef, FactionDef, NpcDef, QuestDef, RevelationDef, ShopDef, LocationDef, DocumentDef } from '../../../types';
import { NPCS as V1_NPCS } from './world';

const NP = (id: string) => `assets/npcs/${id}.webp`;

/** v2 NPC registry: painted portraits, roles, factions, motives and secrets (secrets are only shown once uncovered). */
const EXTRA: Partial<Record<string, Partial<NpcDef>>> = {
  maud: { portrait: NP('innkeeper'), role: 'Innkeeper', race: 'Human', faction: 'Blackhollow', homeLocation: 'lantern_inn',
    personality: 'Practical, proud, frightened.', goals: 'Get Tam home without anyone pitying her.', fears: 'That the king will punish the village for asking questions.',
    relationships: [{ npc: 'tam', text: 'Her son.' }, { npc: 'nell', text: 'Her niece; they quarrel and make up daily.' }] },
  gideon: { portrait: NP('the-hermit'), role: 'Bell-ringer', race: 'Human', faction: 'Blackhollow', homeLocation: 'blackhollow',
    personality: 'Gentle, ashamed, stubborn.', goals: 'Hear the bell ring once more before he dies.', fears: 'That someone will learn what he did.',
    secret: 'He sold the bell’s tongue to a sister of the Quiet Hour for medicine for his wife. He did not know what it was for.', revealWhen: { flag: 'rev_gideon' } },
  nell: { portrait: NP('baker'), role: 'Baker', race: 'Human', faction: 'Blackhollow', homeLocation: 'blackhollow', personality: 'Warm, blunt, curious.', goals: 'Find her cousin Tam.' },
  ilsa: { portrait: NP('the-stranger'), role: 'Bell-founder', race: 'Human', faction: 'bellwrights', homeLocation: 'lower_ashenmoor', alias: 'The hooded traveller', revealWhen: { anyOf: [{ clue: 'ilsa_rook' }, { flag: 'met_ilsa_city' }] },
    personality: 'Guarded, precise, brave in a quiet way.', goals: 'Clear her ancestor Sabine’s name and stop the crown.', fears: 'Becoming a second Sabine — right, and executed for it.',
    secret: 'The Order of the Quiet Hour has her name on a warrant.', relationships: [{ npc: 'hob', text: 'Her uncle’s old apprentice.' }] },
  voice: { portrait: NP('the-oracle'), role: 'The crown’s lure', race: 'Unknown', faction: 'crown', personality: 'Sweet, patient, hungry.', goals: 'Bring the sleepers to the crown.' },
  tam: { portrait: NP('young-squire'), role: 'Sleepwalker', race: 'Human', faction: 'Blackhollow', personality: 'Restless, kind, easily bored.', goals: 'In his dream: to help.',
    secret: 'In the dream, the voice asked him for his hours, and he said yes. All the sleepers did.', revealWhen: { flag: 'rev_willing' } },
  caddoc: { portrait: NP('knight-errant'), role: 'Oath-bound knight', race: 'Human (cursed)', faction: 'crown', homeLocation: 'bridge_of_oaths', personality: 'Patient, exact, exhausted.', goals: 'Be released from an oath to a dead king.' },
  aldric: { portrait: NP('the-king'), role: 'King of Ashenmoor', race: 'Human', faction: 'crown', homeLocation: 'hollow_throne', personality: 'Careful, grieving, desperate.', goals: 'Save his daughter Wynn.', fears: 'Becoming Edric.' },
  wynn: { portrait: NP('the-princess'), role: 'Heir of Ashenmoor', race: 'Human', faction: 'crown', personality: 'Clever, stubborn, eleven.', goals: 'Tell her father it is not his fault.' },
};

const NEW_NPCS: NpcDef[] = [
  { id: 'odo', name: 'Odo Penhallow', title: 'Travelling merchant', tint: '#B99A58', voice: 'low', portrait: NP('merchant'), role: 'Merchant', race: 'Human', faction: 'none', homeLocation: 'lower_ashenmoor',
    description: 'A round man with a brass machine on his cart and a price for everything except advice, which he gives away.', personality: 'Cheerful, sharp, superstitious.', goals: 'Sell out and leave the city before the new moon.', fears: 'Being in Ashenmoor when the bells stay silent for good.' },
  { id: 'corvin', name: 'Corvin Ashe', title: 'Royal Adviser', tint: '#77766F', voice: 'low', portrait: NP('the-royal-advisor'), role: 'Royal Adviser (and the grey-cloaked man at the inn)', race: 'Human', faction: 'crown', homeLocation: 'ashenmoor_castle',
    alias: 'The grey-cloaked man', revealWhen: { flag: 'met_corvin' },
    description: 'Neat grey coat, ink on his cuffs, eyes that file everything away.', personality: 'Loyal, cautious, privately ashamed.', goals: 'Protect the king from himself — and from the Chancellor.', secret: 'He holds Master Quill’s old office. He has read Quill’s letter.' },
  { id: 'varre', name: 'Lord Chancellor Varre', title: 'Chancellor of Ashenmoor', tint: '#6C2927', voice: 'low', portrait: NP('the-chancellor'), role: 'Chancellor', race: 'Human', faction: 'order', homeLocation: 'ashenmoor_castle',
    description: 'Velvet, rings, and a voice like a closed door.', personality: 'Patient, persuasive, certain.', goals: 'Keep the crown — and the king who wears it — in the Order’s hands.', secret: 'A lay brother of the Order of the Quiet Hour. He had the crown brought out of the vault.', revealWhen: { flag: 'rev_order' } },
  { id: 'ambrose', name: 'Prior Ambrose Vell', title: 'Prior of the Quiet Hour', tint: '#3a3048', voice: 'old', portrait: NP('the-high-priest'), role: 'Head of the Order', race: 'Human', faction: 'order', homeLocation: 'lower_ashenmoor',
    description: 'Soft-spoken, smiling, never in a hurry.', personality: 'Gentle in manner, ruthless in purpose.', goals: 'A kingdom without bells: one hour of holy silence, forever.', secret: 'The Order’s founder wrote the Proclamation of 412 for Edric. The Order has protected the lie ever since.', revealWhen: { flag: 'rev_order' } },
  { id: 'lisbet', name: 'Sister Lisbet', title: 'Sister of the Quiet Hour', tint: '#4b4258', voice: 'high', portrait: NP('sister'), role: 'Sister', race: 'Human', faction: 'order', homeLocation: 'lower_ashenmoor',
    description: 'Young, earnest, frightened of the Prior.', personality: 'Devout, doubtful.', goals: 'Do what is asked and not think about it.' },
  { id: 'hob', name: 'Master Hob Tallow', title: 'Master of the Bellwrights', tint: '#8a5a2a', voice: 'low', portrait: NP('blacksmith'), role: 'Guild master', race: 'Human', faction: 'bellwrights', homeLocation: 'lower_ashenmoor',
    description: 'Forearms like bell-ropes, burns like Ilsa’s.', personality: 'Gruff, loyal, suspicious of courts.', goals: 'Ring every bell in Ashenmoor on the night of the new moon.' },
  { id: 'reyna', name: 'Captain Reyna Holt', title: 'Captain of the Gate', tint: '#5a5a62', voice: 'low', portrait: NP('captain-of-the-guard'), role: 'Captain of the guard', race: 'Human', faction: 'crown', homeLocation: 'ashenmoor_castle',
    description: 'Short hair, short temper, fair.', personality: 'Dutiful, tired, honest.', goals: 'Keep the gate — and keep her people out of whatever is happening upstairs.' },
  { id: 'tobias', name: 'Brother Tobias', title: 'The captive archivist', tint: '#4a4a40', voice: 'old', portrait: NP('the-captive'), role: 'Former archivist', race: 'Human', faction: 'none', homeLocation: 'ashenmoor_castle',
    description: 'An old man in the watch-house cells who refuses to say why he is there.', personality: 'Dry, brave, very tired.', goals: 'Keep the archive’s second key from the Order.', secret: 'He left the Order when he found the original draft of the 412 proclamation.' },
  { id: 'wick', name: 'Wick', title: 'Informant of the Drowned Lantern', tint: '#3d4a4a', voice: 'young', portrait: NP('the-informant'), role: 'Informant', race: 'Human', faction: 'none', homeLocation: 'lower_ashenmoor',
    description: 'Sells gossip by the cup. Some of it is true.', personality: 'Nervous, greedy, kind to children.', goals: 'Get paid; stay alive.' },
  { id: 'bryony', name: 'Old Bryony', title: 'Forest herbalist', tint: '#4c6a3a', voice: 'old', portrait: NP('herbalist'), role: 'Herbalist', race: 'Human', faction: 'none', homeLocation: 'whispering_woods',
    description: 'Picks herbs at night because, she says, “they’re more honest in the dark”.', personality: 'Odd, generous.', goals: 'Keep the woods’ paths honest.' },
  { id: 'maren', name: 'Lady Maren', title: 'Lady-in-waiting to the princess', tint: '#a07a8a', voice: 'high', portrait: NP('the-lady-in-waiting'), role: 'Lady-in-waiting', race: 'Human', faction: 'crown', homeLocation: 'ashenmoor_castle',
    description: 'Has not left Wynn’s side in nine days.', personality: 'Loyal, observant.', goals: 'Wynn awake.' },
];

export const NPCS2: Record<string, NpcDef> = {
  ...Object.fromEntries(Object.entries(V1_NPCS).map(([id, n]) => [id, { ...n, ...(EXTRA[id] ?? {}) }])),
  ...Object.fromEntries(NEW_NPCS.map((n) => [n.id, n])),
};
// the hooded traveller's description changes once you know who she is
NPCS2.ilsa.description = 'Grey eyes, a bell-founder’s burn scars on both hands, and a family name the crown would remember.';

export const FACTIONS: Record<string, FactionDef> = {
  crown: { id: 'crown', name: 'The Crown', description: 'The king’s household, the guard, and everyone who still believes the king is good.', goals: 'Save the princess; keep order.' },
  bellwrights: { id: 'bellwrights', name: 'The Bellwrights', description: 'The founders’ guild of Lower Ashenmoor. Sabine Rook was one of them.', goals: 'Ring the bells. Clear Sabine’s name.' },
  order: { id: 'order', name: 'The Order of the Quiet Hour', description: 'A chapel order devoted to “holy silence”. Respectable, generous, and everywhere.', goals: 'Officially: peace and quiet. Really: see the next section of your journal.' },
};

/** Qualitative wording for hidden reputation (numbers stay hidden from players). */
export function standingWord(v: number): string {
  if (v >= 4) return 'They would risk a great deal for you.';
  if (v >= 2) return 'They trust you.';
  if (v >= 1) return 'They have heard good things about you.';
  if (v <= -3) return 'They want you gone — or worse.';
  if (v <= -1) return 'They are wary of you.';
  return 'They do not know you yet.';
}

export const REVELATIONS: Record<string, RevelationDef> = {
  ilsa: { id: 'ilsa', title: 'The letter-writer is a Rook', text: 'Ilsa Rook, who wrote the letter, is descended from Sabine Rook — the bell-founder executed in 412.', foreshadowing: ['The wax seal shows a rook.', 'Burn scars on both hands.', 'Maud flinches at the name Rook.'] },
  gideon: { id: 'gideon', title: 'Gideon sold the bell tongue', text: 'Old Gideon did not lose the bell’s tongue. He sold it to a sister of the Quiet Hour for his wife’s medicine.', foreshadowing: ['Gideon does not know what to do with his hands.', 'The tongue was found in the woods, far from any thief’s road.', 'Hob says founders always know who bought what.'] },
  willing: { id: 'willing', title: 'The sleepers said yes', text: 'The voice did not steal the hours: in their dreams, the sleepers agreed to give them. The crown can only hold what is freely given.', foreshadowing: ['Tam: “The hours are not going home yet. The king still needs them.”', 'Elsabet’s splinter: ONLY WHAT IS FREELY GIVEN STAYS.', 'The sleepers walk calmly; none of them struggles.'] },
  fever: { id: 'fever', title: 'The crown caused the fever', text: 'Wynn fell ill after the crown left the vault. The crown is not her cure. It is her illness.', foreshadowing: ['Wynn has “the same fever as Edric’s son”.', 'The Chancellor’s dates do not match the register.', 'The diary pages speak of “talking to it”.'] },
  order: { id: 'order', title: 'The Order wrote the lie', text: 'The Order of the Quiet Hour wrote the Proclamation of 412 for Edric and has protected the lie ever since. The Chancellor is one of them.', foreshadowing: ['New “ancient” copies of the proclamation, full of modern mistakes.', 'The chapel’s hymn board sorts “crown” with “seize”.', 'Black candles through the water-gate.'] },
};

export const MYSTERIES = [
  { id: 'm_tongue', question: 'Who took the tongue of the Blackhollow bell — and why?', resolvedBy: 'gideon' },
  { id: 'm_why', question: 'Why do the sleepers walk without struggling?', resolvedBy: 'willing' },
  { id: 'm_fever', question: 'What is really wrong with Princess Wynn?', resolvedBy: 'fever' },
  { id: 'm_order', question: 'Who benefits from the bells staying silent?', resolvedBy: 'order' },
  { id: 'm_letter', question: 'Who wrote the letter at the inn?', resolvedBy: 'ilsa' },
];

export const RUMOURS: Record<string, ClueDef> = Object.fromEntries(([
  { id: 'r_odo_dusk', text: 'Odo the merchant swears he will leave the city at dusk today, “bells or no bells”.', kind: 'rumour', source: 'Market gossip' },
  { id: 'r_watch_rook', text: 'The watch-house is looking for “a woman with burnt hands”.', kind: 'rumour', source: 'A town crier' },
  { id: 'r_candles', text: 'Black candles have been seen going into the castle through the water-gate.', kind: 'rumour', source: 'Wick, the informant' },
  { id: 'r_chancellor', text: 'They say the Chancellor never sleeps, and never rings for a servant after dark.', kind: 'rumour', source: 'Kitchen gossip' },
  { id: 'r_bellwrights', text: 'The Bellwrights have been carrying ropes up to every tower in the city — at night.', kind: 'rumour', source: 'A child on the foundry steps' },
  { id: 'r_postern', text: 'A knight’s seal will open the old postern gate on the river side.', kind: 'rumour', source: 'An old guard' },
  { id: 'r_paths', text: 'Herbalists say the woods’ signposts change their words when no one is looking.', kind: 'rumour', source: 'Old Bryony' },
] as ClueDef[]).map((c) => [c.id, c]));

export const CLUES2: Record<string, ClueDef> = Object.fromEntries(([
  { id: 'gideon_sold', text: 'The foundry’s sales book: “one bell-tongue, Blackhollow pattern, bought from G. for the Quiet Hour — 30 silver.”', kind: 'fact', source: 'Bellwrights’ sales book' },
  { id: 'forged_copies', text: 'The watch-house copies of the 412 proclamation contain grammar no royal scribe of 412 would use. They were written recently.', kind: 'fact', source: 'The forged copies' },
  { id: 'order_candles', text: 'The Order plans to darken the chapel “except for our candles” on the night of the new moon, and to arrest Ilsa Rook.', kind: 'claim', source: 'Overheard: Sister Lisbet' },
  { id: 'chancellor_lies', text: 'The Chancellor claimed nobody had touched the crown in a century. The vault book shows it was taken out in the harvest month.', kind: 'contradiction', source: 'The vault book' },
  { id: 'fever_dates', text: 'Wynn’s fever began on the night of the harvest feast — just after the crown left the vault.', kind: 'fact', source: 'Court register' },
  { id: 'wynn_words', text: 'Wynn wrote: “It is not Father’s fault. It is the crown’s.”', kind: 'quote', source: 'Wynn’s diary' },
  { id: 'tam_yes', text: 'Tam: “She asked me for my hours. I said yes. We all said yes.”', kind: 'quote', source: 'Tam, sleepwalking' },
  { id: 'register_hale', text: 'Caddoc’s register: a traveller named Hale carried a letter to the castle the week the archive was opened.', kind: 'fact', source: 'Ser Caddoc’s register' },
  { id: 'tongue_words', text: 'Decoded on the bell tongue: “Ring me at dawn and every sleeper will find the way home.” Signed S. R.', kind: 'quote', source: 'The bell tongue' },
] as ClueDef[]).map((c) => [c.id, c]));

export const QUESTS2: Record<string, QuestDef> = Object.fromEntries(([
  { id: 'q_city', title: 'Lower Ashenmoor', text: 'Find a way into the castle before the new moon (Day 4, 22:00). The city has its own ideas.', main: true },
  { id: 'q_warn_ilsa', title: 'A warrant for a Rook', text: 'Warn Ilsa Rook before the watch finds her (before Day 3, 22:00).' },
  { id: 'q_tongue', title: 'Who sold the tongue?', text: 'Find out how the Blackhollow bell tongue ended up in the woods.' },
] as QuestDef[]).map((q) => [q.id, q]));

export const LOCATIONS2: LocationDef[] = [
  { id: 'lower_ashenmoor', name: 'Lower Ashenmoor', x: 700, y: 390, description: 'The city under the castle rock: a market, a foundry, a chapel, a tavern and a watch-house, all of them listening.' },
];

export const DOCUMENTS2: Record<string, DocumentDef> = Object.fromEntries(([
  { id: 'doc_warrant', title: 'Warrant of the Watch', kind: 'notice', from: 'Nailed to the watch-house door',
    body: ['WANTED for questioning: ILSA ROOK, bell-founder, “a woman with burnt hands”. By request of the Lord Chancellor, on behalf of the Order of the Quiet Hour.', 'Reward: twenty silver.'] },
] as DocumentDef[]).map((d) => [d.id, d]));

export const SHOPS: Record<string, ShopDef> = {
  odo: { id: 'odo', npc: 'odo', name: 'Odo’s Cart of Useful Things', open: { timeBefore: 66 }, buysTags: ['all'],
    stock: [
      { item: 'potion_restoration', qty: 4 }, { item: 'minor_healing_potion', qty: 4 }, { item: 'mana_draught', qty: 3 }, { item: 'minor_mana_potion', qty: 4 },
      { item: 'herbal_tea', qty: 3 }, { item: 'antidote', qty: 2 }, { item: 'scroll_of_guidance', qty: 3 }, { item: 'scroll_of_elimination', qty: 2 },
      { item: 'scroll_of_resistance', qty: 2 }, { item: 'scroll_of_protection', qty: 2 }, { item: 'travellers_leather', qty: 1 }, { item: 'iron_longsword', qty: 1 },
      { item: 'worn_satchel', qty: 1 }, { item: 'ironbound_pack', qty: 1 }, { item: 'wild_herbs', qty: 6 }, { item: 'blank_parchment', qty: 4 }, { item: 'leather_scrap', qty: 4 },
      { item: 'ring_of_syntax', qty: 1, when: { reputationAtLeast: { faction: 'bellwrights', value: 1 } } },
      { item: 'potion_of_insight', qty: 1, when: { flag: 'odo_haggled' } },
    ] },
  bryony: { id: 'bryony', npc: 'bryony', name: 'Bryony’s Basket', buysTags: ['material', 'consumable'],
    stock: [{ item: 'wild_herbs', qty: 4 }, { item: 'herbal_tea', qty: 2 }, { item: 'antidote', qty: 2 }, { item: 'minor_healing_potion', qty: 2 }] },
};

export const ENCOUNTERS: Record<string, EncounterTable> = {
  woods: { id: 'woods', chance: 0.45, entries: [
    { id: 'e_bryony', node: 'e_bryony', weight: 3, once: true },
    { id: 'e_chest', node: 'e_chest', weight: 2, once: true },
    { id: 'e_lost', node: 'e_lost', weight: 3, once: true },
    { id: 'e_signpost', node: 'e_signpost', weight: 2, once: true, when: { notFlag: 'ladder_done' } },
  ] },
  city: { id: 'city', chance: 0.4, entries: [
    { id: 'e_pickpocket', node: 'e_pickpocket', weight: 3, cooldownHours: 6, when: { goldAtLeast: 5 } },
    { id: 'e_crier', node: 'e_crier', weight: 2, once: true },
    { id: 'e_pip', node: 'e_pip', weight: 2, once: true },
    { id: 'e_cache', node: 'e_cache', weight: 1, once: true },
    { id: 'e_sister', node: 'e_sister', weight: 2, once: true, when: { notFlag: 'heard_tavern' } },
  ] },
};

export const ENDINGS2: Record<string, EndingDef> = Object.fromEntries(([
  { id: 'freely_given', title: 'The Freely Given Hour', scene: 'dawn', tone: 'unexpected', secret: true,
    text: [
      'You do not ask the king to give anything up. You turn to the sleepers instead — to Tam, to the baker’s cousin, to seven strangers with lanterns — and you tell them the truth: that they agreed in a dream to something they did not understand, and that an agreement made in the dark can be taken back in the light.',
      'One by one, they take their hours back. The crown grows lighter, then empty, then simply a thin ring of pale gold. Then — because Elsabet was right, and only what is freely given stays — Tam steps forward, awake, and gives Wynn one hour. Freely. Then his mother does. Then the whole hall.',
      'The bells ring at dawn. It is not anyone’s magic. It is the Bellwrights, on every tower in the city, pulling ropes they carried up in the dark.',
    ],
    variants: [
      { when: { flag: 'king_shown' }, text: ['Aldric gives the last hour, and his is the one that wakes her.'] },
      { when: { flag: 'ilsa_warned' }, text: ['Ilsa Rook rings the castle bell herself. It has her family’s mark on the rim.'] },
    ] },
  { id: 'quiet_hour', title: 'The Quiet Hour', scene: 'throne', tone: 'ambiguous',
    text: [
      'You let the Chancellor take the crown “into safe keeping”. It seems wise. The king is not fit; the Order is calm, organised and kind to you.',
      'The sleepers go home the next morning. Wynn does not wake, but she does not die. She sleeps in the chapel now, beautifully cared for, under a sign that asks visitors to be silent.',
      'The bells are taken down for “repair”. They are never put back. Ashenmoor grows quiet, and orderly, and very, very calm. Every night, for one hour, nobody in the kingdom can remember what they were doing.',
      'You are given a small house and a pension. You never quite remember what for.',
    ] },
] as EndingDef[]).map((e) => [e.id, e]));

/** Conditional epilogue slides shown after any ending: what became of the people you met. */
export const EPILOGUES: EpilogueDef[] = [
  { id: 'ep_tam', subject: 'Tam Fenwick', portrait: NP('young-squire'), entries: [
    { when: { flag: 'rev_willing' }, text: 'Tam never forgets that he said yes. He becomes the first person in Blackhollow to read every contract twice.' },
    { when: { flag: 'tried_wake' }, text: 'Tam remembers a stranger holding his hand in the woods. He spends a year trying to find out who it was.' },
    { text: 'Tam goes home. He climbs the bell tower less often, and listens more.' },
  ] },
  { id: 'ep_ilsa', subject: 'Ilsa Rook', portrait: NP('the-stranger'), entries: [
    { when: { flag: 'ilsa_freed' }, text: 'You opened Ilsa’s cell. She casts a new bell for Blackhollow and writes your name inside it, where only the bell can see.' },
    { when: { flag: 'ilsa_warned' }, text: 'Warned in time, Ilsa reaches the Bellwrights. Within a year, Sabine Rook’s name is read aloud in the castle — as innocent.' },
    { when: { flag: 'ilsa_arrested' }, text: 'Ilsa spends the new moon in a cell. When she is released, she leaves Ashenmoor and does not come back.' },
    { text: 'Ilsa writes you one more letter. This one is signed with her full name.' },
  ] },
  { id: 'ep_gideon', subject: 'Old Gideon', portrait: NP('the-hermit'), entries: [
    { when: { allOf: [{ flag: 'rev_gideon' }, { flag: 'forgave_gideon' }] }, text: 'You kept Gideon’s secret. He rings the bell every morning until he dies, and every morning he rings it a little longer than he should.' },
    { when: { flag: 'rev_gideon' }, text: 'Gideon tells the village what he did before you can. They forgive him slowly — the bell faster than the people.' },
    { text: 'Gideon never learns who brought the bell’s tongue home. He thanks everyone, just in case.' },
  ] },
  { id: 'ep_caddoc', subject: 'Ser Caddoc', portrait: NP('knight-errant'), entries: [
    { when: { flag: 'knight_defeated' }, text: 'The bridge-knight was beaten, not answered. He stays on his bridge, awake, waiting for a better reason.' },
    { when: { flag: 'deceived_knight' }, text: 'Ser Caddoc works out your lie a week later. He is not angry. He is disappointed, which is worse, and he writes it down.' },
    { text: 'Ser Caddoc sleeps for three days. When he wakes, he asks for breakfast, and a new oath.' },
  ] },
  { id: 'ep_order', subject: 'The Order of the Quiet Hour', portrait: NP('the-high-priest'), entries: [
    { when: { flag: 'rev_order' }, text: 'With the 412 lie exposed, the Order’s chapel is closed. Prior Ambrose is not arrested; he simply leaves, smiling, for another kingdom.' },
    { when: { reputationAtLeast: { faction: 'order', value: 2 } }, text: 'The Order thanks you for your discretion with a letter in beautiful handwriting. You find it hard to remember reading it.' },
    { text: 'The Order of the Quiet Hour continues as before: respectable, generous, and everywhere.' },
  ] },
  { id: 'ep_odo', subject: 'Odo Penhallow', portrait: NP('merchant'), entries: [
    { when: { flag: 'odo_haggled' }, text: 'Odo tells the story of the customer who out-bargained him in perfect English in every market from here to the coast.' },
    { text: 'Odo leaves at dusk, as promised. His brass word machine is last seen on a ship heading south.' },
  ] },
];
