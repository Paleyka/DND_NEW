import type { SceneNode, RouteInfo } from '../../../../types';

/**
 * Lower Ashenmoor (chapter IV, first half) — a small hub between the bridge
 * and the archive. World time matters here:
 *   Day 3 08:00 arrival · Odo leaves at dusk (18:00 = hour 66) ·
 *   the watch arrests Ilsa at 22:00 (hour 70) unless she is warned ·
 *   the audience gate closes at nightfall (hour 68).
 * Every route into the castle converges on c4_start with different state.
 */
const walk = (hours: number, notes: string[], risk: RouteInfo['risk'] = 'low'): RouteInfo => ({ hours, risk, notes, encounters: 'city' });

export const LOWER: SceneNode[] = [
  {
    id: 'lx_arrive', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'The City Under the Rock', checkpoint: true,
    text: [
      'You follow the sleepers’ trail down from the bridge in the grey before dawn — and lose it in the streets of Lower Ashenmoor, a city built on the castle’s shoulders. Shutters open. Smoke rises. Nobody looks up at the silent bell towers; everybody notices that nobody does.',
      'A market fills the square. Down by the river a foundry chimney stands cold. A chapel with no bell faces a tavern with a drowned lantern on its sign, and on the watch-house door someone is nailing up a fresh notice.',
      'The castle gate is at the top of the hill. You have until the new moon — tomorrow night — but the city will not wait for you.',
    ],
    onEnter: { location: 'lower_ashenmoor', unlockLocations: ['lower_ashenmoor'], advanceTo: 56, objectives: { add: ['q_city'] }, rumours: ['r_odo_dusk', 'r_watch_rook'], documents: ['doc_warrant'] },
    next: 'lx_hub',
  },
  {
    id: 'lx_hub', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'Lower Ashenmoor',
    text: ['The city goes about its business under the silent towers. Where will you spend your hours? (Each visit takes time. The clock is in the top bar.)'],
    choices: [
      { id: 'market', label: 'The market — Odo’s cart', intent: 'Buy, sell, craft; hear the gossip', when: { notFlag: 'odo_gone' }, next: 'lx_market', route: walk(1, ['Odo says he leaves at dusk.']) },
      { id: 'foundry', label: 'The Bellwrights’ foundry', intent: 'Founders know bells — and who buys them', when: { notFlag: 'foundry_done' }, next: 'lx_foundry', ability: 'VOC', route: walk(2, ['The founders do not like strangers.', 'Ilsa’s seal showed a rook: a founders’ mark?']) },
      { id: 'chapel', label: 'The Chapel of the Quiet Hour', intent: 'The Order is everywhere — find out why', when: { notFlag: 'chapel_done' }, next: 'lx_chapel', ability: 'VOC', route: walk(2, ['Visitors must keep silent inside.']) },
      { id: 'tavern', label: 'The Drowned Lantern tavern', intent: 'Listen to what people say when they think no one is listening', when: { notFlag: 'heard_tavern' }, next: 'lx_tavern', ability: 'LIST', route: walk(2, ['Wick the informant drinks here.', 'Smugglers use the back booths.'], 'moderate') },
      { id: 'watch', label: 'The watch-house', intent: 'Look at the notices — and the people in the cells', when: { notFlag: 'watch_done' }, next: 'lx_watch', ability: 'GRM', route: walk(1, ['There is a warrant on the door.', 'Asking questions here gets you noticed.'], 'moderate') },
      { id: 'docks', label: 'Find Ilsa Rook at the docks', intent: 'Warn her before the watch does', when: { allOf: [{ flag: 'knows_warrant_plan' }, { notFlag: 'ilsa_warned' }, { notFlag: 'ilsa_arrested' }, { timeBefore: 70 }] }, next: 'lx_ilsa', route: walk(1, ['The Sister said: first the candles, then the girl.'], 'moderate') },
      { id: 'rest', label: 'Take a room at the Drowned Lantern and sleep', intent: 'Recover fully — but lose the night', when: { notFlag: 'lx_rested' }, next: 'lx_rest' },
      { id: 'gate', label: 'Go up to the castle gate', intent: 'You have seen enough of the city', next: 'lx_gate', route: { hours: 1, risk: 'moderate', notes: ['The audience gate closes at nightfall.', 'Captain Holt commands the gate.'] } },
    ],
  },
  {
    id: 'lx_market', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'Odo’s Cart', speaker: 'odo', shop: 'odo', craft: true, present: ['odo'],
    text: [
      '“Potions, scrolls, packs, and one slightly haunted word machine,” says Odo, slapping the brass contraption on his cart. “Everything must go. I leave at dusk — bells or no bells.”',
      'He lets customers use his workbench for crafting, “for a small consideration”. The word machine, he says, gives a discount to anyone who can beat it.',
    ],
    onEnter: { meet: ['odo'], rumours: ['r_chancellor'] },
    choices: [
      { id: 'machine', label: 'Try Odo’s Word Building Machine', intent: 'Beat the machine for a discount', when: { notFlag: 'odo_haggled' }, next: 'lx_machine', ability: 'VOC' },
      { id: 'leave', label: 'Back to the square', intent: 'Shop and craft from the Pack (Bag) at any time while you are here', next: 'lx_hub' },
    ],
  },
  {
    id: 'lx_machine', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'The Word Building Machine', speaker: 'odo', present: ['odo'],
    text: ['The machine clanks. Three brass wheels: a prefix, a root, a suffix. “Make the right word,” says Odo, “and I knock a little off. Make them all, and I show you the good shelf.”'],
    exercise: 'mg_wordbuild',
    check: { ability: 'VOC', dc: 12, label: 'Vocabulary check — out-bargain the merchant' },
    success: { text: ['Odo laughs until he coughs. “The good shelf it is.” He pulls a velvet cloth off a small row of bottles.'], effects: { setFlags: ['odo_haggled'], xp: 20, gold: 5 }, next: 'lx_market' },
    failure: { text: ['“Close,” says Odo. “The machine is a hard teacher. Here — a consolation.” He hands you a herb bundle.'], effects: { setFlags: ['odo_haggled'], addItems: [{ id: 'wild_herbs', qty: 2 }] }, next: 'lx_market' },
  },
  {
    id: 'lx_foundry', chapter: 4, location: 'lower_ashenmoor', scene: 'belltower', title: 'The Bellwrights’ Foundry', speaker: 'hob', present: ['hob'],
    text: [
      'The foundry is cold and full of people who are not working. Master Hob Tallow looks at your hands, then at your face. “Founders’ hall. Members only. Unless you can read a founder’s blueprint — which you can’t.”',
      'He nods at a blueprint pinned over the cold furnace, its words cut out.',
    ],
    onEnter: { meet: ['hob'], setFlags: ['foundry_done'] },
    exercise: 'mg_crossword',
    check: { ability: 'VOC', dc: 13, label: 'Vocabulary check — earn the founders’ trust',
      advantage: [{ label: 'You carry the Blackhollow bell tongue', when: { item: 'bell_tongue' } }] },
    tiers: {
      critical: { text: ['Hob reads your finished blueprint and laughs out loud. “Sabine would have liked you.” He opens the sales book without being asked — and goes pale at one line.', '“One bell-tongue, Blackhollow pattern, bought from G. — for the Quiet Hour. Thirty silver.” He looks up. “G. Old Gideon sold it. He’d never have known what it was for.”'],
        effects: { reputation: [{ faction: 'bellwrights', delta: 2 }], clues: ['gideon_sold'], revelation: 'gideon', setFlags: ['rev_gideon', 'bellwright_friend'], objectives: { add: ['q_tongue'], complete: ['q_tongue'] }, xp: 40, loot: { source: 'hidden', tags: ['road', 'combat'] } }, next: 'lx_foundry_talk' },
    },
    success: { text: ['“Huh,” says Hob. He shows you the sales book — one line in particular: a bell-tongue of the Blackhollow pattern, “bought from G. for the Quiet Hour.” Gideon. The old bell-ringer sold it.'],
      effects: { reputation: [{ faction: 'bellwrights', delta: 1 }], clues: ['gideon_sold'], revelation: 'gideon', setFlags: ['rev_gideon', 'bellwright_friend'], objectives: { add: ['q_tongue'], complete: ['q_tongue'] }, xp: 30 }, next: 'lx_foundry_talk' },
    failure: { text: ['Hob shakes his head, but not unkindly. “You tried. That counts for something with founders.” He says no more — except that the Order of the Quiet Hour has been buying bell parts “for the chapel museum”.'],
      effects: { reputation: [{ faction: 'bellwrights', delta: 0 }], rumours: ['r_bellwrights'], xp: 10 }, next: 'lx_hub' },
  },
  {
    id: 'lx_foundry_talk', chapter: 4, location: 'lower_ashenmoor', scene: 'belltower', title: 'Ropes in the Dark', speaker: 'hob', present: ['hob'],
    text: ['“Here’s a secret for a friend,” says Hob. “Every tower in the city has a rope going up it tonight. On the new moon, when the Order lights its candles, the Bellwrights will ring. All of us. If someone up in that castle can ring one bell first.”', '“There’s an old founders’ tunnel under the river. It comes up in the castle cellars. If you need it — say my name.”'],
    onEnter: { rumours: ['r_bellwrights'], remember: ['hob:tunnel'], unlockLocations: ['ashenmoor_castle'] },
    next: 'lx_hub',
  },
  {
    id: 'lx_chapel', chapter: 4, location: 'lower_ashenmoor', scene: 'archive', title: 'The Chapel of the Quiet Hour', speaker: 'ambrose', present: ['ambrose', 'lisbet'],
    text: [
      'The chapel is beautiful: white stone, no bell, and a silence so complete you can hear the candles. Prior Ambrose Vell greets you with a finger to his lips and a smile. “All are welcome in the quiet. Will you read our hymn board? Most visitors find it… restful.”',
      'Sixteen words hang on the board in neat rows.',
    ],
    onEnter: { meet: ['ambrose', 'lisbet'], setFlags: ['chapel_done'] },
    exercise: 'mg_connections',
    check: { ability: 'INF', dc: 13, label: 'Inferencing check — see what the board is really saying' },
    success: { text: ['Sorted properly, the board is a confession hiding in plain sight: “crown” belongs with “seize” and “claim”, not with the parts of a bell. Someone in this chapel thinks about the crown as something to take.', 'Prior Ambrose watches you finish. “Restful?” he asks. You smile. He smiles. Neither of you means it.'],
      effects: { reputation: [{ faction: 'order', delta: -1 }], setFlags: ['suspects_order'], xp: 25 }, next: 'lx_hub' },
    failure: { text: ['The board stays a pleasant puzzle. Prior Ambrose presses a small blessed candle into your hand. “Come back on the new moon,” he says. “Everyone will be here.”'],
      effects: { reputation: [{ faction: 'order', delta: 1 }], xp: 10 }, next: 'lx_hub' },
  },
  {
    id: 'lx_tavern', chapter: 4, location: 'lower_ashenmoor', scene: 'inn', title: 'The Drowned Lantern', present: ['wick'],
    text: ['The Drowned Lantern is dark at any hour. Wick the informant offers you a seat in the corner booth for the price of a drink — “best seat in the house; you can hear everything”. He is right. Two voices are talking in the next booth.'],
    onEnter: { meet: ['wick'], setFlags: ['heard_tavern'], gold: -1, rumours: ['r_candles'] },
    exercise: 'mg_listening',
    check: { ability: 'LIST', dc: 13, label: 'Listening check — catch every detail' },
    tiers: {
      partial: { text: ['You catch most of it: candles, the water-gate, midnight — and something about “the Rook woman” and the watch-house. You are not sure when.'], effects: { clues: ['order_candles'], setFlags: ['knows_candles', 'knows_warrant_plan'], objectives: { add: ['q_warn_ilsa'] }, xp: 15 }, next: 'lx_hub' },
    },
    success: { text: ['You hear all of it. Black candles through the water-gate at midnight. The chapel dark on the new moon. And Ilsa Rook — the letter-writer — is to be arrested tonight.', 'When the voices leave, Wick leans over. “The Sister,” he whispers, “is from the chapel. You didn’t hear it from me.”'],
      effects: { clues: ['order_candles'], setFlags: ['knows_candles', 'knows_warrant_plan', 'suspects_order'], objectives: { add: ['q_warn_ilsa'] }, xp: 30 }, next: 'lx_hub' },
    failure: { text: ['The voices are too low, the tavern too loud. You hear “candles” and “midnight” and nothing else that makes sense. Wick shrugs: “Water-gate business. Always is.”'], effects: { setFlags: ['knows_candles'], xp: 5 }, next: 'lx_hub' },
  },
  {
    id: 'lx_ilsa', chapter: 4, location: 'lower_ashenmoor', scene: 'bridge', title: 'The Woman with Burnt Hands', speaker: 'ilsa', present: ['ilsa'],
    text: ['You find her mending a net on the docks, hood up. She knows you at once. “You read my letter,” she says. “And you came anyway.”', 'You tell her about the warrant and the Sister’s plan. Ilsa is quiet for a moment. “Then I won’t be where they look,” she says. “And you won’t go up to that castle alone.”'],
    onEnter: { meet: ['ilsa'], setFlags: ['ilsa_warned', 'met_ilsa_city', 'companion:Ilsa'], revelation: 'ilsa', objectives: { complete: ['q_warn_ilsa'] }, trust: [{ npc: 'ilsa', delta: 2 }], reputation: [{ faction: 'bellwrights', delta: 1 }], xp: 30 },
    next: 'lx_hub',
  },
  {
    id: 'lx_watch', chapter: 4, location: 'lower_ashenmoor', scene: 'castle', title: 'The Watch-House Door', present: ['reyna'],
    text: [
      'On the watch-house door: the warrant for Ilsa Rook, and beside it six fresh copies of the Proclamation of 412, “by order of the Lord Chancellor, so that the people may remember”.',
      'The ink is barely dry. Someone wants the old lie read again — this week of all weeks. And whoever copied it did not write like a royal scribe of 412.',
    ],
    onEnter: { setFlags: ['watch_done'], documents: ['doc_warrant', 'doc_proclamation'] },
    exercise: 'mg_detective',
    check: { ability: 'GRM', dc: 13, label: 'Grammar check — prove the copies are new' },
    success: { text: ['Six copies, five modern mistakes. No scribe of 412 wrote these. They were made this month, on the Chancellor’s order — and the Chancellor’s seal sits next to the Order’s.', 'Captain Reyna Holt, coming off duty, stops to see what you are frowning at. She reads your corrections, and her face goes still. “Huh,” she says. “I’ll remember that.”'],
      effects: { clues: ['forged_copies'], setFlags: ['proved_forgery'], remember: ['reyna:forgery'], reputation: [{ faction: 'crown', delta: 1 }, { faction: 'order', delta: -1 }], xp: 30 }, next: 'lx_cells' },
    failure: { text: ['Something about the copies bothers you, but you cannot prove it. A watchman tells you to move along.'], effects: { xp: 5 }, next: 'lx_hub' },
  },
  {
    id: 'lx_cells', chapter: 4, location: 'lower_ashenmoor', scene: 'castle', title: 'The Old Man in the Cells', speaker: 'tobias', present: ['tobias'],
    text: ['Through the barred window of the cells, an old man has been listening. “Forged,” he says, delighted. “Of course they are. I was an archivist of the Order for forty years. I found the first draft of that proclamation in our own library — in the hand of our founder.”', '“They locked me up for refusing to give them the archive’s second key.” He taps his chest. “I still have it. I keep it somewhere they will never look.”'],
    onEnter: { meet: ['tobias'], revelation: 'order', setFlags: ['rev_order'], remember: ['tobias:met'], xp: 20 },
    choices: [
      { id: 'free', label: 'Promise to get him out', intent: 'Compassion — and he knows the archive', next: 'lx_hub', effects: { setFlags: ['promised_tobias'], trust: [{ npc: 'tobias', delta: 2 }] } },
      { id: 'key', label: 'Ask for the key', intent: 'Pragmatism — the archive matters more than one old man', next: 'lx_hub', effects: { setFlags: ['asked_tobias_key'], trust: [{ npc: 'tobias', delta: -1 }] } },
    ],
  },
  {
    id: 'lx_rest', chapter: 4, location: 'lower_ashenmoor', scene: 'inn', title: 'A Room Above the River', rest: 'long', checkpoint: true,
    text: ['You sleep. Outside, the city keeps working without you: the cart in the square packs up, the watch makes its rounds, and somewhere a door is kicked in.'],
    onEnter: { setFlags: ['lx_rested'], advanceTo: 80 },
    next: 'lx_hub',
  },
  // ── the castle gate: one negotiation, many outcomes ──────────────
  {
    id: 'lx_gate', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'The Castle Gate', speaker: 'reyna', present: ['reyna'],
    text: [
      'The road ends at a gatehouse cut into the rock. Captain Reyna Holt stands in the arch with her arms folded. “The castle is closed. By order of the Lord Chancellor. State your business or go home.”',
    ],
    onEnter: { location: 'ashenmoor_castle', meet: ['reyna'] },
    choices: [
      { id: 'audience', label: 'Request an audience with the king’s adviser', intent: 'The front door — talk your way in', when: { timeBefore: 68 }, showLocked: true, lockedHint: 'The audience gate closes at nightfall.', next: 'lx_audience', ability: 'SPK' },
      { id: 'evidence', label: 'Show the Captain the forged proclamations', intent: 'Turn the guard against the Chancellor with proof', when: { remembers: 'reyna:forgery' }, next: 'lx_reyna_ally' },
      { id: 'postern', label: 'Use Ser Caddoc’s token at the old postern', intent: 'A knight’s word still opens doors', when: { item: 'oath_token' }, next: 'lx_postern' },
      { id: 'tunnel', label: 'Take the founders’ tunnel under the river', intent: 'Hob’s secret way — he told you to say his name', when: { remembers: 'hob:tunnel' }, next: 'lx_tunnel' },
      { id: 'candles', label: 'Slip in with the candle smugglers through the water-gate', intent: 'Risky — but it goes exactly where the sleepers went', when: { flag: 'knows_candles' }, next: 'lx_watergate', ability: 'INF' },
      { id: 'climb', label: 'Climb the castle rock at night', intent: 'Ranger / rogue — no doors, no questions', when: { anyOf: [{ tag: 'ranger' }, { tag: 'rogue' }] }, next: 'lx_climb' },
    ],
  },
  {
    id: 'lx_audience', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'Talking Through the Gate', speaker: 'reyna', present: ['reyna'],
    text: ['“The adviser sees no one,” says the Captain. “The king sees no one. The Chancellor sees everyone, and I would not recommend it.” She waits. She has heard every reason; she would like to hear a good one.'],
    exercise: 'c3_negotiate',
    check: { ability: 'SPK', dc: 14, label: 'Speaking check — persuade the Captain of the Gate',
      advantage: [{ label: 'The adviser met you at the inn', when: { anyOf: [{ flag: 'did_cloak' }, { clue: 'grey_cloak' }] } }],
      situational: [{ label: 'The guard is wary of strangers after dark', value: -2, when: { timeAtLeast: 64 } }, { label: 'You carry the bell tongue', value: 1, when: { item: 'bell_tongue' } }] },
    tiers: {
      critical: { text: ['The Captain listens to the end, then sends a runner. The man who comes down the stair wears a neat grey coat — the grey-cloaked man from the inn at Blackhollow. “Corvin Ashe,” he says. “Royal Adviser. I hoped you would come.” He takes you in through the front door, past the Chancellor’s own guards.'],
        effects: { setFlags: ['met_corvin', 'castle_main', 'companion:Corvin'], meet: ['corvin'], reputation: [{ faction: 'crown', delta: 2 }], xp: 40 }, next: 'lx_adviser' },
      partial: { text: ['“Fine,” says the Captain. “You go in. With an escort. Everywhere.” Two guards fall in behind you. They will report every step to someone.'],
        effects: { setFlags: ['castle_watched'], addConditions: ['hurried'], xp: 15 }, next: 'lx_watched' },
      complication: { text: ['The Captain’s eyes narrow. “Wait. A stranger asking for the adviser, the week of the warrant?” She signals. You are seized, searched and marched to the cells.'],
        effects: { setFlags: ['detained'], reputation: [{ faction: 'crown', delta: -1 }] }, next: 'lx_detained' },
    },
    success: { text: ['The Captain looks at you for a long moment. Then she steps aside. “The adviser’s office is on the second stair. If anyone asks, you are a scribe.”'], effects: { setFlags: ['castle_main'], reputation: [{ faction: 'crown', delta: 1 }], xp: 30 }, next: 'lx_adviser' },
    failure: { text: ['“No,” says the Captain. “Go home.” She is not unkind. She is just not moving.'], effects: { setFlags: ['gate_refused'] }, next: 'lx_gate_refused' },
  },
  {
    id: 'lx_gate_refused', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'Turned Away',
    text: ['The gate is shut. But a castle has more than one door, and you have heard about some of them.'],
    choices: [
      { id: 'postern', label: 'Use Ser Caddoc’s token at the old postern', intent: 'A knight’s word still opens doors', when: { item: 'oath_token' }, next: 'lx_postern' },
      { id: 'tunnel', label: 'Take the founders’ tunnel', intent: 'Hob’s secret way', when: { remembers: 'hob:tunnel' }, next: 'lx_tunnel' },
      { id: 'candles', label: 'Join the candle smugglers at the water-gate', intent: 'Risky, but certain', when: { flag: 'knows_candles' }, next: 'lx_watergate' },
      { id: 'wait', label: 'Wait for the gate to change shifts, then try again with a new story', intent: 'Persistence — loses time, gains nothing else', next: 'lx_detained', effects: { hours: 3 } },
    ],
  },
  {
    id: 'lx_reyna_ally', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'The Captain Chooses', speaker: 'reyna', present: ['reyna'],
    text: ['You hand the Captain the corrected copies. She reads them again, here, in the gate’s lamplight. “Forged on the Chancellor’s order. Posted on my door.” She folds them carefully into her coat. “My orders came from the same man.”', '“Go in. Go up. If anyone stops you, they answer to me.”'],
    onEnter: { setFlags: ['castle_main', 'reyna_ally', 'companion:Reyna'], reputation: [{ faction: 'crown', delta: 2 }], xp: 30 },
    next: 'lx_adviser',
  },
  {
    id: 'lx_adviser', chapter: 4, location: 'ashenmoor_castle', scene: 'archive', title: 'The Adviser’s Office', speaker: 'corvin', present: ['corvin'],
    text: ['The man from the inn — the grey cloak, now a grey coat — closes the door behind you. “Corvin Ashe. I hold the office Halvard Quill once held. I have read his letter.” He looks very tired. “The king will not listen to me. The Chancellor watches everything I do. You, however…”', 'He gives you a heavy key with a bell for a bow. “The archive’s service door. Go down before the Chancellor knows you are here.”'],
    onEnter: { meet: ['corvin'], setFlags: ['met_corvin'], addItems: [{ id: 'castle_key' }], remember: ['corvin:ally'], objectives: { complete: ['q_city'] }, xp: 20 },
    next: 'c4_start',
  },
  {
    id: 'lx_watched', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'Under Escort',
    text: ['Your escorts walk you to the archive stair and wait at the top, chatting. They are not going down there — nobody goes down there. But they will be waiting when you come up, and they will report.'],
    onEnter: { reputation: [{ faction: 'order', delta: -1 }], objectives: { complete: ['q_city'] } },
    next: 'c4_start',
  },
  {
    id: 'lx_detained', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'The Cells', present: ['tobias'],
    text: ['The cell is cold and the straw is old. In the next cell, an old man sits up. “Ah. A new face.”'],
    onEnter: { setFlags: ['detained'], hours: 2 },
    choices: [
      { id: 'ilsa', label: '“Ilsa?” — the woman in the third cell has burnt hands', intent: 'She was arrested after all', when: { flag: 'ilsa_arrested' }, next: 'lx_captive_ilsa' },
      { id: 'tobias', label: 'Talk to the old man', intent: 'Everyone in a cell has a story', next: 'lx_captive' },
    ],
  },
  {
    id: 'lx_captive', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'The Captive Archivist', speaker: 'tobias', present: ['tobias'],
    text: ['“Brother Tobias,” he says. “Formerly of the Order of the Quiet Hour. Formerly archivist. Currently furniture.” He studies you. “You want the archive. So does the Order. I have the second key — and these locks are older than the guards.”', 'With a bent spoon and forty years of patience, he opens both cells. “Down, not up,” he says. “Always down.”'],
    onEnter: { meet: ['tobias'], setFlags: ['freed_tobias', 'companion:Tobias'], revelation: 'order', remember: ['tobias:met'], trust: [{ npc: 'tobias', delta: 2 }], addItems: [{ id: 'torn_archive_page' }], objectives: { complete: ['q_city'] }, xp: 30 },
    next: 'c4_start',
  },
  {
    id: 'lx_captive_ilsa', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'Two Prisoners', speaker: 'ilsa', present: ['ilsa', 'tobias'],
    text: ['It is Ilsa. They took her at the docks at ten o’clock, she says, exactly as the Sister promised. “If I had known you were coming, I would have waited somewhere else.”', 'The old man in the next cell clears his throat. “If the two of you are finished,” says Brother Tobias, holding up a bent spoon, “I have been waiting nine days for someone worth escaping with.”'],
    onEnter: { meet: ['ilsa', 'tobias'], setFlags: ['ilsa_freed', 'met_ilsa_city', 'companion:Ilsa', 'freed_tobias'], revelation: 'ilsa', trust: [{ npc: 'ilsa', delta: 3 }], objectives: { complete: ['q_city'] }, xp: 40 },
    next: 'c4_start',
  },
  {
    id: 'lx_postern', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'The Old Postern',
    text: ['The postern on the river side is overgrown and forgotten — but there is a closed eye carved above it. Caddoc’s token grows warm. The bolt slides back on its own. On the inside, someone has hung a key on a nail, as if waiting for a knight who never came back.'],
    onEnter: { addItems: [{ id: 'castle_key' }], setFlags: ['castle_postern'], objectives: { complete: ['q_city'] }, xp: 25 },
    next: 'c4_start',
  },
  {
    id: 'lx_tunnel', chapter: 4, location: 'ashenmoor_castle', scene: 'archive_gate', title: 'The Founders’ Tunnel', present: ['hob'],
    text: ['“Tallow sent me,” you tell the boy at the foundry’s back door, and he takes you down a ladder into a brick tunnel that smells of river and old smoke. It runs under the water and up into the castle cellars — right beside the archive stair.', 'Ropes run along the tunnel roof. Every one of them goes up to a bell.'],
    onEnter: { setFlags: ['castle_tunnel'], reputation: [{ faction: 'bellwrights', delta: 1 }], objectives: { complete: ['q_city'] }, loot: { source: 'hidden', tags: ['road'] }, xp: 25 },
    next: 'c4_start',
  },
  {
    id: 'lx_watergate', chapter: 4, location: 'ashenmoor_castle', scene: 'sleepers', title: 'Black Candles', speaker: 'lisbet', present: ['lisbet'],
    text: ['At the water-gate a boat is unloading crates. Sister Lisbet counts them under her breath. You take a crate on your shoulder and walk in behind the smugglers as if you had always been there.'],
    check: { ability: 'INF', dc: 14, label: 'Inferencing check — act like you belong' },
    success: { text: ['Nobody looks twice. Inside, the sleepers are walking up a long stair, lanterns raised. Their faces are calm. Tam passes so close you could touch him. You hear him murmur: “I said yes. We all said yes.”'], effects: { setFlags: ['castle_water', 'heard_tam_yes'], clues: ['tam_yes'], objectives: { complete: ['q_city'] }, xp: 30 }, next: 'c4_start' },
    failure: { text: ['Sister Lisbet looks at you, then at the crate, then at you. She says nothing — and later you realise she was frightened too. But the Order now knows your face.'], effects: { setFlags: ['castle_water'], reputation: [{ faction: 'order', delta: -2 }], objectives: { complete: ['q_city'] } }, next: 'c4_start' },
  },
  {
    id: 'lx_climb', chapter: 4, location: 'ashenmoor_castle', scene: 'castle', title: 'The Castle Rock',
    text: ['You wait for the dark side of the rock and climb. Old mortar, ivy, a drainpipe that should not hold your weight and does.'],
    save: { ability: 'UND', dc: 13, kind: 'save', label: 'Understanding saving throw — read the rock and keep your nerve',
      success: { text: ['You come over the wall by the archive chimney without a sound.'], effects: { setFlags: ['castle_climb'], objectives: { complete: ['q_city'] }, xp: 25 }, next: 'c4_start' },
      failure: { text: ['A handhold breaks. You fall the last few metres into a pile of old sacks — bruised, but in.'], effects: { hp: '-1d6', setFlags: ['castle_climb'], objectives: { complete: ['q_city'] } }, next: 'c4_start' } },
  },

  // ── contextual random encounters (side scenes; they return to the journey) ──
  {
    id: 'e_bryony', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'A Herbalist at Night', speaker: 'bryony', side: true, shop: 'bryony', present: ['bryony'],
    text: ['An old woman is picking herbs by lantern-light — a real lantern, held in a real hand. “They’re more honest in the dark,” she says of the herbs. “Unlike some lights round here.” She offers you a cup of tea and a look at her basket.'],
    onEnter: { meet: ['bryony'], rumours: ['r_paths'], addItems: [{ id: 'herbal_tea' }] },
    next: '$return',
  },
  {
    id: 'e_chest', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'Roots and Iron', side: true,
    text: ['A traveller’s chest lies half-swallowed by the roots of an oak, its owner long gone. The lock has rusted through.'],
    onEnter: { loot: { source: 'ordinary', tags: ['road', 'forest'] }, hours: 1 },
    next: '$return',
  },
  {
    id: 'e_lost', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'A Lost Lantern-Bearer', side: true,
    text: ['A young woman in a nightdress stands in the bracken, holding a dead lantern, awake and very frightened. “I was walking,” she says. “I don’t know where.” She is one of the first sleepers — the one who woke up.'],
    check: { ability: 'UND', dc: 11, label: 'Understanding check — calm her and get her story' },
    success: { text: ['She tells you the voice asked her a question in the dream, and she said no. Then she woke up here. You point her toward Blackhollow.'], effects: { xp: 15, trust: [{ npc: 'maud', delta: 1 }], setFlags: ['heard_said_no'] }, next: '$return' },
    failure: { text: ['She is too frightened to talk. You give her your cloak and the road home.'], effects: { xp: 5 }, next: '$return' },
  },
  {
    id: 'e_signpost', chapter: 2, location: 'whispering_woods', scene: 'woods', title: 'The Moving Signposts', side: true,
    text: ['A signpost says LOST. You blink and it still says LOST. Somewhere nearby, a second signpost says HOME. Between them, the path is very confused.'],
    exercise: 'mg_ladder',
    check: { ability: 'VOC', dc: 11, label: 'Vocabulary check — keep the path’s word' },
    success: { text: ['The path straightens, ashamed of itself. You lose no time — and you find someone’s dropped satchel by the last signpost.'], effects: { setFlags: ['ladder_done'], loot: { source: 'hidden', tags: ['road'] }, xp: 20 }, next: '$return' },
    failure: { text: ['The signposts win. You find your way back to the main path eventually, an hour later.'], effects: { setFlags: ['ladder_done'], hours: 1 }, next: '$return' },
  },
  {
    id: 'e_pickpocket', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'A Light Touch', side: true,
    text: ['Someone bumps into you in the crowd — politely, twice.'],
    save: { ability: 'INF', dc: 12, kind: 'save', label: 'Inferencing saving throw — notice the second bump',
      success: { text: ['You catch the thief’s wrist with your purse still in it. A boy, very thin. You let him go with a coin. He tells you, unasked, that the Bellwrights pay well for messengers.'], effects: { rumours: ['r_bellwrights'], gold: -1 }, next: '$return' },
      failure: { text: ['By the time you check, your purse is lighter.'], effects: { gold: -5 }, next: '$return' } },
  },
  {
    id: 'e_crier', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'The Town Crier', side: true,
    text: ['“HEAR YE! By order of the Lord Chancellor, the chapel of the Quiet Hour invites ALL citizens to a night of holy silence on the new moon! Lanterns will be provided!”', 'Lanterns. Of course they will.'],
    onEnter: { rumours: ['r_chancellor'], setFlags: ['heard_crier'] },
    next: '$return',
  },
  {
    id: 'e_pip', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'Pip on the Foundry Steps', side: true,
    text: ['A small girl with soot on her nose is coiling rope on the foundry steps. “Ropes for the towers,” she says. “Secret. Don’t tell the chapel.” She hands you a bit of spare leather “for luck”.'],
    onEnter: { rumours: ['r_bellwrights'], addItems: [{ id: 'leather_scrap' }], reputation: [{ faction: 'bellwrights', delta: 1 }] },
    next: '$return',
  },
  {
    id: 'e_cache', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'Behind the Loose Brick', side: true,
    text: ['A chalk mark on a wall — a little bell — points to a loose brick. Behind it, a founder’s cache: supplies hidden for the night of the new moon. There is a note: “For anyone who will ring.”'],
    onEnter: { loot: { source: 'hidden', tags: ['road', 'defence'] } },
    next: '$return',
  },
  {
    id: 'e_sister', chapter: 4, location: 'lower_ashenmoor', scene: 'village', title: 'A Sister in a Hurry', side: true, present: ['lisbet'],
    text: ['A young Sister of the Quiet Hour hurries past with a list in her hand. It slips from her fingers. “Five crates — water-gate — midnight — the Rook woman.” She snatches it back, white-faced, and is gone.'],
    onEnter: { setFlags: ['knows_candles', 'knows_warrant_plan'], clues: ['order_candles'], objectives: { add: ['q_warn_ilsa'] } },
    next: '$return',
  },
];
