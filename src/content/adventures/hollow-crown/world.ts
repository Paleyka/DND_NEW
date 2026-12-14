import type { ChapterDef, ClueDef, DocumentDef, EncounterTable, EndingDef, EpilogueDef, FactionDef, LocationDef, NpcDef, QuestDef, RevelationDef, ShopDef } from '../../../types';

/**
 * The Curse of the Hollow Crown — world definitions (version 2.1 narrative rewrite).
 *
 * Premise: Ashenmoor's Concordance is a web of bells linked to a crown. It keeps a shared,
 * magical record of oaths, contracts and testimony. Twenty-seven years ago, at the end of the
 * civil war people now call “the Winter of Silence”, young King Edmund and his scholars removed
 * testimony, names and links from that shared memory to make peace. The people removed are the
 * Uncounted. Three weeks ago an archivist returned the excluded records all at once. The system
 * choked on the contradictions; three nights ago the bells fell silent and the clocks stopped.
 * The King plans a “Final Concordance” at dawn on Day 5, which would fix one version of history
 * for ever. The player is an outsider who is not registered in the Concordance at all.
 */

const NP = (id: string) => `assets/npcs/${id}.webp`;

export const CHAPTERS: ChapterDef[] = [
  { number: 1, title: 'Blackhollow', location: 'blackhollow', focus: ['READ', 'INF', 'LIST', 'VOC'], start: 'bh_arrival',
    summary: 'A village where the clocks stopped at 03:17, a missing bell-ringer, a debt nobody remembers, and a house that is on nobody’s map. Explore in any order.' },
  { number: 2, title: 'Three Roads', location: 'crossroads', focus: ['READ', 'SPK', 'INF', 'UND'], start: 'c2_road_choice',
    summary: 'The King’s Road, the Whispering Woods or the Forgotten Pass. What you learned in Blackhollow decides which roads are open to you.' },
  { number: 3, title: 'The Bridge', location: 'bridge_of_oaths', focus: ['LIST', 'INF', 'SPK', 'GRM'], start: 'c3_bridge',
    summary: 'Sir Aldric Voss has guarded the bridge for twenty-seven years. He has been called a hero for all of them.' },
  { number: 4, title: 'The Capital', location: 'ashenmoor', focus: ['READ', 'INF', 'UND', 'LIST'], start: 'c4_gate',
    summary: 'Nine places in the capital, three documents about Graven, and two people who knew exactly what they were starting.' },
  { number: 5, title: 'The Final Concordance', location: 'hall_of_witnesses', focus: ['SPK', 'WRT', 'INF', 'GRM'], start: 'c5_dawn',
    summary: 'Dawn on the fifth day. Everyone you met is coming to the Hall of Witnesses. One version of history is about to become permanent.' },
];

// ───────────────────────────── NPCs ─────────────────────────────
export const NPCS: Record<string, NpcDef> = Object.fromEntries(([
  // Blackhollow
  { id: 'elara', name: 'Elara Fenwick', title: 'Keeper of the Old Lantern Inn', tint: '#B99A58', voice: 'low', portrait: NP('innkeeper'), role: 'Innkeeper', race: 'Human', faction: 'uncounted', homeLocation: 'blackhollow',
    description: 'Quick hands, a careful smile, and a ledger she never lets anyone read.', personality: 'Warm with guests, cold with questions, loyal to the people she hides.',
    goals: 'Keep the people in her back rooms alive until the bells ring again.', fears: 'That one honest stranger will undo three generations of careful lies.',
    secret: 'Her family has sheltered the Uncounted for three generations. Room Seven is not empty.', revealWhen: { flag: 'thomas_found' },
    relationships: [{ npc: 'thomas', text: 'Hiding him in Room Seven.' }, { npc: 'rowan', text: 'Treats him like a younger brother.' }] },
  { id: 'thomas', name: 'Thomas Reed', title: 'Bell-ringer of Blackhollow (missing)', tint: '#5a5a62', voice: 'low', portrait: NP('the-captive'), role: 'Bell-ringer, former soldier', race: 'Human', faction: 'none', homeLocation: 'blackhollow',
    alias: 'The missing bell-ringer', revealWhen: { flag: 'thomas_found' },
    description: 'Thin, unshaven, and very tired of being told he does not exist.', personality: 'Precise, guilty, stubborn.',
    goals: 'Testify about Graven once, properly, before anyone else forgets his face.', fears: 'That his wife will stop remembering him before he can go home.',
    secret: 'He served under Sir Aldric at Graven. His testimony was removed in the Winter of Silence and came back three weeks ago.', relationships: [{ npc: 'lysa', text: 'His wife. She can no longer picture his face.' }, { npc: 'aldric', text: 'His old commander.' }] },
  { id: 'lysa', name: 'Lysa Reed', title: 'Waiting on the chapel steps', tint: '#77766F', voice: 'high', portrait: NP('the-lady-in-waiting'), role: 'Thomas Reed’s wife', race: 'Human', faction: 'none', homeLocation: 'blackhollow',
    description: 'She is waiting for her husband, and she cannot remember what he looks like.', personality: 'Patient, frightened, sharper than she seems.', goals: 'Find Thomas.' },
  { id: 'rowan', name: 'Rowan Ashford', title: 'Bookbinder', tint: '#4f6a4f', voice: 'young', portrait: NP('scribe'), role: 'Bookbinder (a name he chose)', race: 'Human', faction: 'uncounted', homeLocation: 'blackhollow',
    description: 'Ink on his fingers, glue on his sleeves, and a habit of leaving any room a soldier walks into.', personality: 'Quick, private, funny when he forgets to be careful.',
    goals: 'To decide for himself who he becomes.', fears: 'Being returned to a record he never agreed to.',
    secret: 'Rowan Ashford is not the name in the chapel register. His birth entry has a note in the margin.', revealWhen: { flag: 'margin_read' } },
  { id: 'agnes', name: 'Sister Agnes', title: 'Keeper of Names, Blackhollow Chapel', tint: '#4b4258', voice: 'old', portrait: NP('sister'), role: 'Keeper of Names', race: 'Human', faction: 'keepers', homeLocation: 'blackhollow',
    description: 'She has written every birth, marriage and death in Blackhollow for thirty years, and she has started to doubt her own handwriting.',
    personality: 'Exact, kind, quietly furious.', goals: 'Keep the registers honest, even when honesty hurts someone.', fears: 'That the registers were never honest in the first place.' },
  { id: 'hale', name: 'Magistrate Corvin Hale', title: 'Magistrate of Blackhollow', tint: '#6C2927', voice: 'low', portrait: NP('the-informant'), role: 'Magistrate', race: 'Human', faction: 'royal', homeLocation: 'blackhollow',
    description: 'Grey, upright, and certain that a village without order is a village waiting for a fire.', personality: 'Dutiful, proud, honest about everything except himself.',
    goals: 'Restore order before the Concord soldiers arrive and do it for him.', fears: 'That the rules he enforced for twenty-seven years were built on a lie he signed.',
    secret: 'His initials are in the margin of a chapel register: he once asked for a child’s name to be withheld.', revealWhen: { flag: 'margin_hale' } },
  { id: 'beatrice', name: 'Beatrice Molle', title: 'Cloth merchant', tint: '#A83224', voice: 'high', portrait: NP('tavern-keeper'), role: 'Merchant', race: 'Human', faction: 'none', homeLocation: 'blackhollow',
    description: 'Red hair, a loud laugh, and a stall full of good wool that someone now says she does not own.', personality: 'Generous, proud, terrible at paperwork.', goals: 'Keep her stall and her late husband’s good name.' },
  { id: 'osric', name: 'Osric Mott', title: 'Creditor', tint: '#3a3048', voice: 'low', portrait: NP('fence'), role: 'Moneylender', race: 'Human', faction: 'royal', homeLocation: 'blackhollow',
    description: 'Polite, patient, and holding a contract that came back from the Concordance three weeks ago.', personality: 'Legalistic, not cruel, very interested in what is his.',
    goals: 'Collect a debt the Concordance says he is owed.', secret: 'His cousin works as a clerk in the Chancellor’s office.' },
  { id: 'gareth', name: 'Gareth Moss', title: 'Carter and witness', tint: '#8a5a2a', voice: 'low', portrait: NP('farmer'), role: 'Witness', race: 'Human', faction: 'none', homeLocation: 'blackhollow',
    description: 'He saw something on the night Willem Crane left. He has told the story two different ways.', personality: 'Honest, easily led, embarrassed by both.' },
  { id: 'hester', name: 'Hester Crane', title: 'Looking for her son', tint: '#77766F', voice: 'old', portrait: NP('herbalist'), role: 'Widow', race: 'Human', faction: 'none', homeLocation: 'blackhollow',
    description: 'Every morning she pins a new notice to the board. Every morning she checks whether the old one is still legible.', goals: 'Find her son Willem.' },
  { id: 'fenn', name: 'Garrick Fenn', title: 'Alchemist', tint: '#2f5d50', voice: 'low', portrait: NP('alchemist'), role: 'Alchemist and bell-metal expert', race: 'Human', faction: 'keepers', homeLocation: 'blackhollow',
    description: 'Burnt eyebrows, a tidy workbench, and the only person in the village who has melted down a piece of a Concord bell to see what was inside.',
    personality: 'Curious, impatient, honest to the point of rudeness.', goals: 'Understand the alloy before somebody important misunderstands it.',
    secret: 'He knows the bell-alloy does not respond to truth. It responds to agreement.', revealWhen: { clue: 'alloy_agreement' } },
  { id: 'absalom', name: 'Old Absalom', title: 'The man under the chapel clock', tint: '#5a5a62', voice: 'old', portrait: NP('the-hermit'), role: 'Former royal courier', race: 'Human', faction: 'none', homeLocation: 'blackhollow',
    description: 'He has been waiting under the stopped clock with a folded note for twenty-seven years. He says he was told to give it to “someone the bells do not know”.' },
  { id: 'sorrel', name: 'Sorrel Vane', title: 'Travelling bard', tint: '#3d6b5a', voice: 'young', portrait: NP('half-elf'), role: 'Bard', race: 'Half-elf', faction: 'none', homeLocation: 'blackhollow',
    description: 'Challenges everyone to word duels and loses on purpose to people who look hungry.' },
  { id: 'pell', name: 'Pell', title: 'Stable-hand and informant', tint: '#3a3048', voice: 'young', portrait: NP('thief'), role: 'Informant', race: 'Human', faction: 'none', homeLocation: 'blackhollow',
    description: 'Knows who sleeps where, who pays whom, and the price of both.' },
  { id: 'brask', name: 'Sergeant Brask', title: 'Road warden', tint: '#5a5a62', voice: 'low', portrait: NP('castle-guard'), role: 'Guard at the north road', race: 'Human', faction: 'royal', homeLocation: 'blackhollow',
    description: 'Has orders to let nobody leave without papers. Has no idea what to do with someone who has never had any.' },
  { id: 'lisle', name: 'Corporal Lisle', title: 'Concord soldier', tint: '#6C2927', voice: 'high', portrait: NP('royal-knight'), role: 'Concord investigator', race: 'Human', faction: 'royal', homeLocation: 'blackhollow',
    description: 'Clean boots, a list of names, and orders to bring every “restored witness” to the capital for their own protection.' },
  { id: 'children', name: 'Pip and Moll', title: 'Children by the well', tint: '#DDA748', voice: 'young', portrait: NP('child'), role: 'Children', race: 'Human', faction: 'none', homeLocation: 'blackhollow',
    description: 'They say the old well hums when nobody is talking. They are right.' },
  // the roads
  { id: 'willem', name: 'Willem Crane', title: 'The man who refused to be found', tint: '#4f6a4f', voice: 'low', portrait: NP('the-exile'), role: 'One of the Uncounted', race: 'Human', faction: 'uncounted', homeLocation: 'whispering_woods',
    description: 'Hester’s son. He left Blackhollow willingly and has no intention of going back on anybody’s list.' },
  { id: 'wenna', name: 'Mother Wenna', title: 'Elder of Hollowmere', tint: '#77766F', voice: 'old', portrait: NP('the-regent'), role: 'Elder of an Uncounted settlement', race: 'Human', faction: 'uncounted', homeLocation: 'whispering_woods',
    description: 'She has lived for twenty-seven years without a single record, and she considers it the best decision of her life.' },
  { id: 'dask', name: 'Corin Dask', title: 'Open Archive organiser', tint: '#A83224', voice: 'high', portrait: NP('fanatic'), role: 'Radical archivist', race: 'Human', faction: 'archive', homeLocation: 'whispering_woods',
    description: 'Believes that every hidden record is a crime. Believes it so completely that he stopped asking whose records they are.',
    secret: 'When Mara Veyne released the excluded records, Dask added thousands more she had chosen to hold back.', revealWhen: { flag: 'rev_mara' } },
  { id: 'ilse', name: 'Ilse Marrow', title: 'Keeper of the Observatory', tint: '#23454A', voice: 'high', portrait: NP('astrologer'), role: 'Astronomer and former crown artificer', race: 'Human', faction: 'keepers', homeLocation: 'forgotten_pass',
    description: 'She helped design the crown forty years ago and has spent twenty-seven of them on a mountain, refusing to explain why.' },
  { id: 'holloway', name: 'Tam Holloway', title: 'A father on the King’s Road', tint: '#8a5a2a', voice: 'low', portrait: NP('the-stranger'), role: 'Unregistered father', race: 'Human', faction: 'uncounted', homeLocation: 'kings_road',
    description: 'His daughter is registered. He is not. The patrol says that means they travel separately.' },
  // the bridge
  { id: 'aldric', name: 'Sir Aldric Voss', title: 'Knight of the North Bridge', tint: '#77766F', voice: 'low', portrait: NP('veteran-soldier'), role: 'Knight, hero of the war', race: 'Human', faction: 'royal', homeLocation: 'bridge_of_oaths',
    description: 'Twenty-seven years on the same bridge. He keeps a diary that nobody has ever been allowed to read.', personality: 'Disciplined, honest about small things, silent about large ones.',
    goals: 'To be judged once, fairly, for Graven — and not to have to ask for it.', fears: 'That the record will call him a hero for ever.',
    secret: 'At Graven he disobeyed the King’s order to wait, because he believed he knew better. A settlement burned.', revealWhen: { flag: 'aldric_confessed' } },
  { id: 'neris', name: 'Neris', title: 'Courier', tint: '#3a3048', voice: 'young', portrait: NP('spy'), role: 'Courier (and prisoner)', race: 'Human', faction: 'none', homeLocation: 'bridge_of_oaths',
    description: 'Arrested for carrying the wrong envelope. Still has it, sewn into a sleeve.' },
  // the capital
  { id: 'mara', name: 'Mara Veyne', title: 'Archivist (excluded)', tint: '#23454A', voice: 'old', portrait: NP('librarian'), role: 'Archivist of the Open Archive', race: 'Human', faction: 'archive', homeLocation: 'ashenmoor',
    alias: 'The archivist nobody remembers', revealWhen: { anyOf: [{ flag: 'met_mara' }, { flag: 'rev_mara' }] },
    description: 'Her name was removed from the Concordance twenty-seven years ago. She remembers every name she was ordered to forget.', personality: 'Patient, exact, merciless with herself.',
    goals: 'Return the record to the people it was taken from.', fears: 'That the truth she released will only be used against the weak.',
    secret: 'She started the crisis knowingly. Her own archive contains evidence against her allies.' },
  { id: 'vale', name: 'Chancellor Severin Vale', title: 'Lord Chancellor of Ashenmoor', tint: '#6C2927', voice: 'low', portrait: NP('the-chancellor'), role: 'Chancellor', race: 'Human', faction: 'royal', homeLocation: 'ashenmoor',
    description: 'Calm, courteous, and in possession of every grain report in the kingdom.', personality: 'Rational, patient, never lies when the truth will do.',
    goals: 'Replace the fragile Concordance with a central register that cannot fail.', fears: 'Famine. Civil war. Sentiment.',
    secret: 'He knew the excluded records were being released and let it happen, to prove the old system could not survive.', revealWhen: { flag: 'rev_mara' } },
  { id: 'edmund', name: 'King Edmund V', title: 'King of Ashenmoor', tint: '#A83224', voice: 'low', portrait: NP('the-king'), role: 'King', race: 'Human', faction: 'royal', homeLocation: 'ashenmoor',
    description: 'Tired, intelligent, and twenty-seven years older than the young man who chose peace over truth.', personality: 'Careful, guilty, still capable of surprise.',
    goals: 'Fix history in place so the war cannot return.', fears: 'That his peace was only a delay.',
    secret: 'He wrote the warning note Old Absalom has carried for twenty-seven years.', revealWhen: { flag: 'rev_king' } },
  { id: 'durn', name: 'Master Durn', title: 'Master of the Artificers’ Guild', tint: '#8a5a2a', voice: 'low', portrait: NP('dwarf-smith'), role: 'Artificer', race: 'Dwarf', faction: 'keepers', homeLocation: 'ashenmoor',
    description: 'He maintains the crown’s mechanism and has privately disagreed with its design for thirty years.' },
  { id: 'iris', name: 'Clerk Iris Penn', title: 'Clerk of the Hall of Witnesses', tint: '#4b4258', voice: 'high', portrait: NP('scholar'), role: 'Clerk', race: 'Human', faction: 'keepers', homeLocation: 'hall_of_witnesses',
    description: 'Decides who may speak in the Hall. Has read the rules more often than the King has.' },
] as NpcDef[]).map((n) => [n.id, n]));

export const FACTIONS: Record<string, FactionDef> = {
  royal: { id: 'royal', name: 'The Royal Concord', description: 'The King, the Chancellor, the magistrates and the Concord soldiers.', goals: 'One stable record of the past, fixed for ever at the Final Concordance.' },
  archive: { id: 'archive', name: 'The Open Archive', description: 'Archivists and their supporters, led in public by Corin Dask and in secret by Mara Veyne.', goals: 'Return every excluded record, whatever it costs.' },
  uncounted: { id: 'uncounted', name: 'The Uncounted', description: 'People removed from the Concordance, and those who chose to leave it.', goals: 'The right to decide whether — and how — they are remembered.' },
  keepers: { id: 'keepers', name: 'The Keepers of Names', description: 'Chapel registrars, artificers and scholars who maintain the bells.', goals: 'A record that is accurate, and a system that can survive disagreement.' },
};

export function standingWord(v: number): string {
  if (v >= 4) return 'They would risk a great deal for you.';
  if (v >= 2) return 'They trust you.';
  if (v >= 1) return 'They have heard good things about you.';
  if (v <= -3) return 'They want you gone — or worse.';
  if (v <= -1) return 'They are wary of you.';
  return 'They do not know you yet.';
}

export const REVELATIONS: Record<string, RevelationDef> = {
  records: { id: 'records', title: 'The missing were not taken', text: 'The disappearances are about changed records, not kidnapping. When a restored record contradicts the official one, the Concordance drops the person — and memory of them fades.',
    foreshadowing: ['Lysa Reed cannot picture her husband’s face.', 'A missing-person notice whose ink has faded to nothing.', 'Thomas Reed’s name is missing from a register in Agnes’s own handwriting.'] },
  three_causes: { id: 'three_causes', title: 'Three causes, not one', text: 'People are vanishing for three different reasons: some are dropped by the overloaded Concordance, some are taken into “protective custody” by Concord soldiers, and some — like Willem Crane — left by choice.',
    foreshadowing: ['Gareth’s two versions of Willem’s departure.', 'Corporal Lisle’s list of “restored witnesses”.', 'Room Seven: someone hiding, not someone taken.'] },
  altered: { id: 'altered', title: 'The crown was altered', text: 'The crown was rebuilt after the war so that it enforces agreement rather than truth — and some of the excluded consented to their own removal.',
    foreshadowing: ['Garrick Fenn: “The alloy responds to agreement, not truth.”', 'The well inscription: “Agreement is not truth.”', 'The observatory blueprints show a different crown.'] },
  mara: { id: 'mara', title: 'Who started it', text: 'Mara Veyne released the excluded records knowingly. Corin Dask widened the release far beyond what she intended. Chancellor Vale saw it coming and let it run.',
    foreshadowing: ['The ledger page in Room Seven is initialled “M.V.”', 'The name plate in the abandoned house: “M. VEYNE — ARCHIVIST”.', 'Neris’s envelope: exclusion orders signed by the Chancellor.'] },
  king: { id: 'king', title: 'The King’s own warning', text: 'The note Old Absalom carried — “Whatever happens, do not let the king put on the crown” — was written by Edmund himself, twenty-seven years ago, about his future self.',
    foreshadowing: ['The note carries the royal watermark of the year of the Winter of Silence.', 'Absalom was a royal courier.', 'The King keeps the original draft in his desk.'] },
  no_will: { id: 'no_will', title: 'The crown has no will', text: 'The crown does not want anything. It is a mirror of agreement. Whatever the Hall agrees at dawn, it will make permanent — including a lie.',
    foreshadowing: ['The bells reject contradictory testimony.', 'Ilse Marrow: “We built an instrument, not a judge.”', 'Master Durn’s maintenance logs.'] },
};

export const MYSTERIES = [
  { id: 'm_thomas', question: 'Where is Thomas Reed — and why can his wife not picture his face?', resolvedBy: 'records' },
  { id: 'm_causes', question: 'Are all the disappearances the same kind of disappearance?', resolvedBy: 'three_causes' },
  { id: 'm_alloy', question: 'What does the bell-alloy actually respond to?', resolvedBy: 'altered' },
  { id: 'm_started', question: 'Who returned the excluded records — and who benefited?', resolvedBy: 'mara' },
  { id: 'm_note', question: 'Who wrote “Do not let the king put on the crown”?', resolvedBy: 'king' },
  { id: 'm_crown', question: 'What will the crown do at dawn?', resolvedBy: 'no_will' },
];

// ───────────────────────────── Locations ─────────────────────────────
export const LOCATIONS: LocationDef[] = [
  { id: 'blackhollow', name: 'Blackhollow', x: 180, y: 520, description: 'A slate-roofed village at the edge of the moor. The chapel clock has said 03:17 for three days.' },
  { id: 'crossroads', name: 'The North Crossroads', x: 330, y: 420, description: 'Three roads leave Blackhollow: the King’s Road, the Whispering Woods and the Forgotten Pass.' },
  { id: 'kings_road', name: 'The King’s Road', x: 470, y: 470, description: 'The patrolled road to the capital. Papers are checked at every milestone.' },
  { id: 'whispering_woods', name: 'The Whispering Woods', x: 400, y: 320, description: 'Old forest. Somewhere inside it, settlements that appear on no list.' },
  { id: 'forgotten_pass', name: 'The Forgotten Pass', x: 560, y: 160, description: 'A mountain path to an observatory nobody officially maintains.' },
  { id: 'bridge_of_oaths', name: 'The North Bridge', x: 630, y: 330, description: 'The only bridge over the Ashen river for twenty miles. Sir Aldric Voss guards it.' },
  { id: 'ashenmoor', name: 'Ashenmoor (the capital)', x: 760, y: 420, description: 'The Royal Archive, the Chancellor’s Office, the Lower Quarter, the Cathedral and the Palace.' },
  { id: 'hall_of_witnesses', name: 'The Hall of Witnesses', x: 840, y: 330, description: 'Where the Final Concordance will be sealed at dawn on the fifth day.' },
];

// ───────────────────────────── Quests ─────────────────────────────
export const QUESTS: Record<string, QuestDef> = Object.fromEntries(([
  { id: 'main_concord', title: 'The Final Concordance', text: 'At dawn on Day 5 the King will seal one version of history for ever. Find out what really happened before then — and decide what should be remembered.', main: true },
  { id: 'q_room7', title: 'Room Seven', text: 'Room Seven at the Old Lantern is paid for every month, but nobody is ever seen there. Find out who is inside — any way you like.' },
  { id: 'q_debt', title: 'A Debt That Never Existed', text: 'Osric Mott says Beatrice Molle inherited a debt. Beatrice says it was cancelled years ago. Only one of them can keep the stall.' },
  { id: 'q_house', title: 'The House That Isn’t There', text: 'Half the village says the house on Wick Lane does not exist. Someone puts fresh flowers on its step.' },
  { id: 'q_margin', title: 'The Name in the Margin', text: 'Sister Agnes found a note in the margin of an old register. It is about someone in Blackhollow who chose a new name.' },
  { id: 'q_hester', title: 'Hester’s Son', text: 'Hester Crane’s son Willem left Blackhollow a month ago. Gareth Moss saw him go — but his story keeps changing.' },
  { id: 'q_well', title: 'The Humming Well', text: 'The children say the old well hums. There is a mechanism at the bottom.' },
  { id: 'q_alloy', title: 'What the Bells Hear', text: 'Garrick Fenn has a theory about the bell-alloy. He will share it with someone who is useful in his workshop.' },
  { id: 'q_hale', title: 'The Magistrate’s Report', text: 'Magistrate Hale has written a report on the disappearances. It is confident. It may also be wrong.' },
  { id: 'q_hunt', title: 'The Village Treasure Hunt', text: 'A rhyme pinned to the noticeboard promises “a prize for the patient”. Follow the clues around Blackhollow.' },
  { id: 'q_leave', title: 'Leaving Blackhollow', text: 'Sergeant Brask lets no one through the north road without papers. There are other ways out — if you have found them.' },
  // later chapters
  { id: 'q_road', title: 'The Separated', text: 'On the King’s Road, a patrol wants to send a registered daughter one way and her unregistered father another.' },
  { id: 'q_list', title: 'The List of Hollowmere', text: 'The Open Archive wants a full list of the people of Hollowmere. The people of Hollowmere do not.' },
  { id: 'q_willem', title: 'The Man Who Refused to Be Found', text: 'Willem Crane is alive, in the woods, and does not want his mother to know where.' },
  { id: 'q_blueprint', title: 'The Observatory', text: 'Ilse Marrow kept the original crown blueprints. They show a different design.' },
  { id: 'q_bridge', title: 'The Knight of the Bridge', text: 'Sir Aldric Voss asks every traveller one question before he lets them cross.' },
  { id: 'q_graven', title: 'What Happened at Graven', text: 'Three documents in the Royal Archive disagree about the northern settlement of Graven. Decide which conclusion the evidence supports.' },
  { id: 'q_mara', title: 'The Archivist', text: 'Find the woman who returned the excluded records.' },
  { id: 'q_witnesses', title: 'Witnesses for the Hall', text: 'Anyone who will speak in the Hall at dawn must be registered with Clerk Iris Penn before the doors close.' },
  { id: 'q_promise_elara', title: 'A Promise to Elara', text: 'You promised Elara Fenwick that Thomas Reed’s hiding place would stay secret.' },
] as QuestDef[]).map((q) => [q.id, q]));

// ───────────────────────────── Clues ─────────────────────────────
// kind: fact (checkable), claim (what someone says), rumour, contradiction, quote
export const CLUES: Record<string, ClueDef> = Object.fromEntries(([
  // arrival
  { id: 'clock_317', text: 'Every clock in Blackhollow stopped at 03:17, three nights ago — the same minute the bells fell silent.', kind: 'fact', source: 'Your own eyes' },
  { id: 'note_text', text: 'Old Absalom’s note: “Whatever happens, do not let the king put on the crown.”', kind: 'quote', source: 'The warning note' },
  { id: 'note_watermark', text: 'The note’s paper carries the royal household watermark used only in the year of the Winter of Silence, twenty-seven years ago.', kind: 'fact', source: 'The warning note' },
  { id: 'blank_notice', text: 'A missing-person notice on the board has faded to blank paper — name, description and all — while the notices around it are still legible.', kind: 'fact', source: 'The noticeboard' },
  { id: 'lysa_face', text: 'Lysa Reed: “I know I am married. I know his name is Thomas. I cannot see his face.”', kind: 'quote', source: 'Lysa Reed' },
  { id: 'house_argument', text: 'Two villagers argued about whether the house on Wick Lane exists. One of them walked into its fence while insisting it did not.', kind: 'fact', source: 'Overheard in the square' },
  // the inn
  { id: 'r7_paid', text: 'Room Seven is paid for every month by “a ledger payment” — never in coin, never by a named guest.', kind: 'fact', source: 'The Old Lantern guest register' },
  { id: 'r7_voices', text: 'Two voices in Room Seven: Elara’s, and a man’s, asking whether “the bells still refuse him”.', kind: 'claim', source: 'Overheard on the inn stairs' },
  { id: 'elara_lie', text: 'Elara’s written statement says Room Seven “has stood empty since the spring”. The register shows it paid for, and bread taken up, every day this week.', kind: 'contradiction', source: 'Elara’s statement vs. the register' },
  { id: 'thomas_alive', text: 'Thomas Reed is alive and hiding in Room Seven. He has not been kidnapped. His name has disappeared from the records.', kind: 'fact', source: 'Thomas Reed' },
  { id: 'bells_reject', text: 'Thomas discovered that the bells reject contradictory testimony: when two records disagree, the Concordance drops one of them — and the person attached to it.', kind: 'claim', source: 'Thomas Reed / the clock diary' },
  { id: 'thomas_graven', text: 'Thomas Reed served under Sir Aldric Voss at Graven. His testimony about it was removed in the Winter of Silence and returned three weeks ago.', kind: 'fact', source: 'Thomas Reed' },
  { id: 'ledger_mv', text: 'The “ledger payments” for Room Seven are drawn on an account initialled M.V.', kind: 'fact', source: 'Thomas’s ledger page' },
  { id: 'rowan_fled', text: 'When you pressed Elara too hard, the bookbinder Rowan slipped out of the back door — and chalked a small lantern on the gatepost as he went.', kind: 'fact', source: 'The inn yard' },
  { id: 'lisle_list', text: 'Corporal Lisle carries a list of “restored witnesses” to be taken to the capital “for their own protection”.', kind: 'fact', source: 'Corporal Lisle' },
  // market
  { id: 'debt_restored', text: 'Osric’s contract came back from the Concordance three weeks ago. The cancellation Beatrice remembers did not come back with it.', kind: 'fact', source: 'The debt dispute' },
  { id: 'contract_rewritten', text: 'Osric’s copy of the contract uses forms no clerk used twenty-seven years ago, and two of its dates cannot both be true. It was copied recently.', kind: 'contradiction', source: 'The contract' },
  { id: 'gareth_v1', text: 'Gareth (first version): “Soldiers took Willem Crane away in the night.”', kind: 'claim', source: 'Gareth Moss' },
  { id: 'gareth_v2', text: 'Gareth (second version): “Willem walked to the soldiers’ cart, spoke to them, then walked past it into the woods. Alone.”', kind: 'claim', source: 'Gareth Moss' },
  { id: 'willem_willing', text: 'Willem Crane left Blackhollow willingly. Nobody took him.', kind: 'fact', source: 'Gareth Moss (corrected)' },
  // house
  { id: 'house_dates', text: 'Three documents in the Wick Lane house give three different years for the same family leaving. Two of the years were written in the same ink.', kind: 'contradiction', source: 'The abandoned house' },
  { id: 'left_pressure', text: 'The hidden letter says: “If they ask whether I left willingly, tell them that I did. If they ask whether I had a choice, tell them nothing.” She left under pressure.', kind: 'quote', source: 'The letter beneath the letter' },
  { id: 'name_plate', text: 'Behind the hearth stone: a brass plate reading “M. VEYNE — ARCHIVIST”.', kind: 'fact', source: 'The abandoned house' },
  { id: 'flowers_rowan', text: 'The fresh flowers on the Wick Lane step are tied with bookbinder’s thread.', kind: 'fact', source: 'The abandoned house' },
  // chapel
  { id: 'thomas_erased', text: 'Thomas Reed’s marriage entry has disappeared from the chapel register — although Sister Agnes remembers writing it.', kind: 'fact', source: 'Sister Agnes' },
  { id: 'margin_note', text: 'A margin note in the register of births: “Child of R. — mother uncounted — name withheld at the request of C.H.”', kind: 'fact', source: 'The chapel register' },
  { id: 'margin_hale', text: 'C.H. — the only official with those initials twenty years ago was Corvin Hale.', kind: 'fact', source: 'The chapel records' },
  { id: 'clock_diary', text: 'Thomas’s clock diary: the chapel bell “refused” his testimony on the night his old statement was restored — and the clock stopped at that minute.', kind: 'fact', source: 'The clockmaker’s diary' },
  // alchemist & well
  { id: 'alloy_agreement', text: 'Garrick Fenn: the bell-alloy does not respond to truth. It responds to agreement. Enough people agreeing makes a record “true” to the bells.', kind: 'claim', source: 'Garrick Fenn' },
  { id: 'well_inscription', text: 'Under the well: “A name is not a person. A record is not a memory. Agreement is not truth.”', kind: 'quote', source: 'The archivists’ room' },
  { id: 'tunnel_route', text: 'The archivists’ tunnel under the well runs north, under the fields, to the foot of the Forgotten Pass.', kind: 'fact', source: 'The archivists’ map' },
  // magistrate
  { id: 'hale_report', text: 'Magistrate Hale’s report blames “Uncounted agitators” for the disappearances. It offers no witness for that claim.', kind: 'claim', source: 'The magistrate’s report' },
  { id: 'hale_unsupported', text: 'Three claims in Hale’s report are unsupported by any evidence it cites.', kind: 'contradiction', source: 'Your reading of the report' },
  // roads
  { id: 'edict_clause', text: 'The Registration Edict allows a registered child to travel with “a guardian of record or a guardian of fact”. Nobody reads the second half.', kind: 'fact', source: 'The Registration Edict' },
  { id: 'list_danger', text: 'A full list of Hollowmere’s residents would also be a list for the Concord soldiers.', kind: 'claim', source: 'Mother Wenna' },
  { id: 'blueprint_decentral', text: 'The original crown design had no single crown at all: every bell would hold its own record and the bells would have to agree in groups.', kind: 'fact', source: 'The observatory blueprints' },
  { id: 'custody', text: 'Concord soldiers are taking restored witnesses into “protective custody” in the capital.', kind: 'fact', source: 'Several sources' },
  // bridge
  { id: 'aldric_order', text: 'Aldric’s diary: the King’s order at Graven was to wait for the envoys. Aldric attacked before they arrived.', kind: 'fact', source: 'Sir Aldric’s diary' },
  { id: 'vale_orders', text: 'Neris’s envelope contains exclusion orders from the last ten years, all signed by Chancellor Vale — long after the Winter of Silence ended.', kind: 'fact', source: 'Neris the courier' },
  { id: 'consented', text: 'Some of the excluded signed consent forms. They asked to be forgotten.', kind: 'fact', source: 'Several sources' },
  // capital
  { id: 'graven_conclusion', text: 'The Graven documents best support this: the settlement was inhabited, the attack was not ordered, and the record of it was removed by royal decree.', kind: 'fact', source: 'Royal Archive, documents A–C' },
  { id: 'kings_draft', text: 'In the King’s desk: the draft of the warning note, in his own hand, dated the last week of the Winter of Silence.', kind: 'fact', source: 'The Royal Palace' },
  { id: 'durn_logs', text: 'Master Durn’s logs: the crown has no “preference”. It seals whatever the Hall agrees, contradictions removed.', kind: 'fact', source: 'Artificers’ Guild' },
  { id: 'mara_admits', text: 'Mara Veyne: “I released them. I knew what would happen to the bells. I did not know Dask would add the rest.”', kind: 'quote', source: 'Mara Veyne' },
] as ClueDef[]).map((c) => [c.id, c]));

export const RUMOURS: Record<string, ClueDef> = Object.fromEntries(([
  { id: 'r_soldiers', text: 'Concord soldiers are coming to Blackhollow “to collect witnesses”.', kind: 'rumour', source: 'Talk at the market' },
  { id: 'r_house', text: 'They say the Wick Lane house belonged to a witch who “wrote people out of the world”.', kind: 'rumour', source: 'Children by the well' },
  { id: 'r_well', text: 'The old well hums at night. Pip says it hums words.', kind: 'rumour', source: 'Pip' },
  { id: 'r_refuge', text: 'If you need to disappear, look for a lantern chalked on a gatepost.', kind: 'rumour', source: 'Pell' },
  { id: 'r_bridge', text: 'The knight at the North Bridge asks every traveller the same question and has never accepted the same answer twice.', kind: 'rumour', source: 'Sorrel the bard' },
  { id: 'r_chancellor', text: 'The Chancellor has been buying grain all winter, “in case the records fail”.', kind: 'rumour', source: 'Osric Mott' },
  { id: 'r_king', text: 'The King has not slept since the bells stopped. They say he writes letters and burns them.', kind: 'rumour', source: 'A courier' },
] as ClueDef[]).map((c) => [c.id, c]));

// ───────────────────────────── Documents ─────────────────────────────
// Lengths follow the Chapter I reading plan (B1–B2).
export const DOCUMENTS: Record<string, DocumentDef> = Object.fromEntries(([
  { id: 'doc_note', title: 'The Warning Note', kind: 'letter', from: 'Given to you by Old Absalom',
    body: [
      'To whoever the bells do not know,',
      'If this has reached you, then the courier kept his promise and I have failed to keep mine. I am writing while I still believe that what we did this winter was necessary. I am not certain I will believe it in twenty years, and I do not trust the man I will be by then.',
      'We have taken things out of the record so that people could stop killing each other. One day someone will ask for a Final Concordance, so that nothing taken out can ever come back. It will sound like peace. It will be presented as the end of the argument.',
      'Whatever happens, do not let the king put on the crown. Ask what was removed, who agreed to it, and who was never asked.',
      'I cannot sign this. You will understand why, or you will not need to.',
    ] },
  { id: 'doc_register', title: 'The Old Lantern Guest Register (this week)', kind: 'book', from: 'The bar of the Old Lantern Inn',
    body: [
      'Room 2 — A. Penrose, wool buyer. Paid in coin, two nights. Asked for an early breakfast and complained about the stairs.',
      'Room 4 — Sorrel Vane, “musician”. Payment deferred until the duel winnings arrive. Elara has written “we will see” beside it.',
      'Room 5 — Corporal Lisle, Royal Concord. Paid by warrant. Requested a list of all guests since the first of the month; request noted, not answered.',
      'Room 6 — vacant. Window broken by the storm; to be repaired when the glazier remembers us.',
      'Room 7 — ledger payment, monthly, as usual. Bread and broth taken up at seven and at six. No name entered.',
      'Room 9 — Mrs. Hester Crane. Paid by the week, in advance, “until Willem comes home”.',
      'Note at the foot of the page, in a different hand: “Do not let the corporal see this page.”',
    ] },
  { id: 'doc_statement', title: 'Written Statement of Elara Fenwick', kind: 'scroll', from: 'Collected by Magistrate Hale',
    body: [
      'I, Elara Fenwick, keeper of the Old Lantern Inn, make this statement at the request of the magistrate.',
      'On the night the bells stopped, I was serving in the common room until a little after midnight. The inn was quieter than usual because the rain had kept the carters away. I went to bed at about one. I did not hear the bells stop, but I was woken by the silence, which I know sounds foolish.',
      'Thomas Reed did not come to the inn that night. He sometimes came for a drink after ringing the evening bell, but I had not seen him for several days and I assumed he was busy with the chapel clock, which had been running slow.',
      'Room Seven at my inn has stood empty since the spring, and I have no guest who could have seen anything from the upper floor. My stable-hand, Pell, was in the village until late, but he tells me he saw nothing unusual.',
      'I have no knowledge of where Thomas Reed is now. I would like to add that his wife, Lysa, has been in a terrible state, and that I hope the magistrate will treat her kindly.',
    ] },
  { id: 'doc_contract', title: 'Contract of Debt (Osric Mott’s copy)', kind: 'scroll', from: 'Osric Mott',
    body: [
      'This agreement is made on the ninth day of Thaw, in the year before the Winter of Silence, between Osric Mott, lender, and Edwin Molle, cloth merchant of Blackhollow.',
      'The lender has advanced forty silver crowns to the borrower for the purchase of wool. The borrower agrees to repay the full sum, together with interest of one crown in ten, no later than the first day of Harvest in the same year.',
      'As collateral, the borrower pledges his stall in Blackhollow market and its stock. If the debt is not repaid, the lender may seize the stall and the stock to the value of the debt, and no more.',
      'Should the borrower die before repayment, the debt shall pass to whoever inherits the stall, who may repay it on the same terms or give up the stall.',
      'The lender may waive the debt in writing at any time. A waiver must be signed by both parties and registered with the Concordance; it cannot be withdrawn once registered.',
      'Signed and registered on the ninth day of Thaw, in the second year after the Winter of Silence.',
    ] },
  { id: 'doc_house_a', title: 'Letter found on the table (Wick Lane)', kind: 'letter', from: 'Addressed to “M.”',
    body: [
      'Dear M.,',
      'Your mother is well, and the garden is better than it has been for years. I planted the blue flowers by the step, as you asked, although I still think they will not survive the frost. The village is quiet now that the soldiers have gone. People have started to say “the war” less and “the winter” more, as if it was the weather that did it.',
      'I know you are busy with your work in the capital. Do not worry about the house. Nobody will take it while I am here, and I will write if anything changes. Come home when you can — but only when you can.',
      'With love, your aunt, J.',
    ] },
  { id: 'doc_house_b', title: 'Letter found in the hearth (Wick Lane)', kind: 'letter', from: 'Unsigned, half burned',
    body: [
      'M.,',
      'They came about the house again today. They were polite. They had a paper which said the house had “no registered owner”, and when I showed them your mother’s deed, they looked at it for a long time and then said it was not in the record.',
      'I was told that you had agreed to all this, and that it was “for the best”. I was told that you would not be coming back. I did not believe them, but I signed what they gave me, because they made it clear what would happen to the others if I did not.',
      'I have left the flowers. Somebody should.',
    ] },
  { id: 'doc_report', title: 'Report of the Magistrate of Blackhollow', kind: 'scroll', from: 'Magistrate Corvin Hale',
    body: [
      'Three nights ago, at seventeen minutes past three, every bell in the district fell silent and every clock in Blackhollow stopped. Since that night, two residents have been reported missing: Thomas Reed, bell-ringer, and Willem Crane, labourer.',
      'Willem Crane was seen leaving the village on the night of the new month. The carter Gareth Moss states that he saw soldiers with a cart on the north road at about that hour.',
      'It is clear that both disappearances are the work of Uncounted agitators who wish to frighten the village. Such people have always resented lawful records. The house on Wick Lane, which has no registered owner, has certainly been used as their meeting place, and fresh flowers have been seen on its step.',
      'Thomas Reed’s name no longer appears in the chapel register. This shows that he was never properly registered in the first place, and that his wife has been mistaken about the marriage.',
      'I recommend that Corporal Lisle be given every assistance, that the Wick Lane house be sealed, and that all persons without papers be held until the Final Concordance has been completed.',
    ] },
  { id: 'doc_records', title: 'From the Chapel Registers', kind: 'book', from: 'Sister Agnes',
    body: [
      'A. — Births, Year 3 after the Winter. A son to R. Child baptised in the chapel. Margin: “mother uncounted — name withheld at the request of C.H.”',
      'B. — Marriages, Year 12 after the Winter. Thomas Reed, soldier retired, to Lysa Penhallow. Witnessed by E. Fenwick. [The entry has faded to an outline of the words.]',
      'C. — Deaths, the Winter of Silence. “Seventeen persons of Graven, names withheld by royal decree.” No names follow.',
      'D. — Property, Year 2 after the Winter. The house on Wick Lane: “ownership removed from the record by consent of the family.”',
      'E. — Repairs, this spring. New rope for the great bell. Clock cleaned by T. Reed. “Running slow; he says it is the bell, not the clock.”',
    ] },
  { id: 'doc_diary', title: 'Thomas Reed’s Clock Diary', kind: 'diary', from: 'The chapel clock tower',
    body: ['(Torn into fragments. Reconstruct it to read it.)'] },
  { id: 'doc_edict', title: 'The Registration Edict (extract)', kind: 'notice', from: 'Nailed to every milestone on the King’s Road',
    body: [
      'Until the Final Concordance is completed, no person may travel on the King’s Road without a record of registration.',
      'A registered child under fourteen may travel only in the company of a guardian of record or a guardian of fact.',
      'A guardian of fact is any adult who can show, by two independent witnesses, that they have cared for the child for one year or more.',
      'Officers shall separate any traveller who cannot satisfy these conditions and send them to the nearest magistrate.',
    ] },
  { id: 'doc_graven_a', title: 'Document A — Royal Proclamation, end of the war', kind: 'scroll', from: 'Royal Archive',
    body: [
      'By order of King Edmund: the northern settlement of Graven, having been empty since the autumn, was destroyed by fire during the final campaign. No loss of life is recorded. The names of those who served there are withheld so that peace may be kept.',
    ] },
  { id: 'doc_graven_b', title: 'Document B — Grain register of the northern district', kind: 'book', from: 'Royal Archive',
    body: [
      'Graven: grain delivered for 212 persons, first week of Frost. Graven: grain delivered for 209 persons, second week of Frost. Graven: no delivery, third week of Frost — “road closed by the army”. Graven: removed from the register by decree.',
    ] },
  { id: 'doc_graven_c', title: 'Document C — Envoy’s letter', kind: 'letter', from: 'Royal Archive (restored record)',
    body: [
      'Your Majesty, we arrived at Graven on the morning agreed, under your flag of truce, to find the settlement burning. The commander of the bridge company told us he had attacked at dawn because he “could not wait for words”. He did not have your order to do so. We counted seventeen dead. We have been told not to write this down. We are writing it down.',
    ] },
  { id: 'doc_kings_letter', title: 'The King’s Draft', kind: 'letter', from: 'The King’s desk',
    body: ['The same words as Old Absalom’s note, crossed out and rewritten three times, in the King’s own hand. At the bottom: “Give it to someone who is not in the record. They are the only ones who will be able to say no.”'] },
] as DocumentDef[]).map((d) => [d.id, d]));

// ───────────────────────────── Shops ─────────────────────────────
export const SHOPS: Record<string, ShopDef> = {
  beatrice: { id: 'beatrice', npc: 'beatrice', name: 'Beatrice’s Cloth and Sundries', buysTags: ['all'], open: { notFlag: 'stall_seized' },
    discounts: [
      { when: { flag: 'beatrice_won' }, pct: 25, label: 'Beatrice’s gratitude' },
      { when: { flag: 'apprentice_done' }, pct: 10, label: 'Merchant’s apprentice' },
    ],
    stock: [
      { item: 'rations', qty: 6 }, { item: 'minor_healing_potion', qty: 3 }, { item: 'potion_restoration', qty: 2 }, { item: 'travellers_leather', qty: 1 },
      { item: 'worn_satchel', qty: 1 }, { item: 'leather_scrap', qty: 4 }, { item: 'silver_thread', qty: 2 }, { item: 'blank_parchment', qty: 4 },
      { item: 'scroll_of_guidance', qty: 2 }, { item: 'ironbound_pack', qty: 1, when: { flag: 'beatrice_won' } },
    ] },
  fenn: { id: 'fenn', npc: 'fenn', name: 'Fenn’s Alchemical Supplies', buysTags: ['material', 'consumable'],
    discounts: [{ when: { flag: 'fenn_trust' }, pct: 15, label: 'Fenn’s assistant' }],
    stock: [
      { item: 'wild_herbs', qty: 6 }, { item: 'alchemical_dust', qty: 3 }, { item: 'minor_mana_potion', qty: 3 }, { item: 'herbal_tea', qty: 3 }, { item: 'antidote', qty: 2 },
      { item: 'potion_of_focus', qty: 1 }, { item: 'scroll_of_elimination', qty: 2 }, { item: 'moonstone', qty: 1, when: { flag: 'fenn_trust' } },
      { item: 'potion_of_insight', qty: 1, when: { clue: 'alloy_agreement' } },
    ] },
  quarter: { id: 'quarter', npc: 'neris', name: 'Lower Quarter Market', buysTags: ['all'],
    stock: [
      { item: 'potion_restoration', qty: 4 }, { item: 'greater_healing_potion', qty: 2 }, { item: 'mana_draught', qty: 3 }, { item: 'scroll_of_resistance', qty: 2 },
      { item: 'scroll_of_protection', qty: 2 }, { item: 'scroll_of_recollection', qty: 2 }, { item: 'wayfarers_pack', qty: 1 }, { item: 'enchanted_ink', qty: 2 },
    ] },
};

// ───────────────────────────── Encounters (d20-style tables) ─────────────────────────────
export const ENCOUNTERS: Record<string, EncounterTable> = {
  road: { id: 'road', chance: 0.4, entries: [
    { id: 'e_pilgrims', node: 'e_pilgrims', weight: 5, once: true },
    { id: 'e_milestone', node: 'e_milestone', weight: 4, once: true },
    { id: 'e_cart', node: 'e_cart', weight: 3, once: true },
    { id: 'e_bandits', node: 'e_bandits', weight: 3, once: true, when: { notFlag: 'escorted' } },
  ] },
  woods: { id: 'woods', chance: 0.45, entries: [
    { id: 'e_herbs', node: 'e_herbs', weight: 5, once: true },
    { id: 'e_marker', node: 'e_marker', weight: 4, once: true },
    { id: 'e_lost_child', node: 'e_lost_child', weight: 3, once: true },
    { id: 'e_cache', node: 'e_cache', weight: 2, once: true },
  ] },
  pass: { id: 'pass', chance: 0.45, entries: [
    { id: 'e_echo', node: 'e_echo', weight: 4, once: true },
    { id: 'e_shrine', node: 'e_shrine', weight: 4, once: true },
    { id: 'e_rockfall', node: 'e_rockfall', weight: 3, once: true },
  ] },
  capital: { id: 'capital', chance: 0.35, entries: [
    { id: 'e_crier', node: 'e_crier', weight: 4, once: true },
    { id: 'e_pickpocket', node: 'e_pickpocket', weight: 3, cooldownHours: 8, when: { goldAtLeast: 5 } },
    { id: 'e_returned', node: 'e_returned', weight: 3, once: true },
  ] },
};

// ───────────────────────────── Endings (seven, each with prerequisites) ─────────────────────────────
export const ENDINGS: Record<string, EndingDef> = Object.fromEntries(([
  { id: 'price_of_peace', title: 'The Price of Peace', scene: 'crowned', tone: 'bittersweet',
    text: [
      'The King puts on the crown. The Hall agrees one version of the past, and the bells — for the first time in three days — ring together. Contradictions are removed. So are a number of people.',
      'You made sure the agreement carried protections: no one may be arrested for what the old record said, and anyone who wishes may ask to be forgotten. It is not justice. It is peace, with a price written into it.',
      'The war does not come back. That is not nothing.',
    ],
    variants: [
      { when: { flag: 'margin_respected' }, text: ['A month later, a letter arrives from Rowan Ashford, written in a careful bookbinder’s hand: “I am still Rowan. I chose it twice now. Thank you for letting the second time be mine.”'] },
      { when: { flag: 'rowan_exposed' }, text: ['Rowan Ashford is not in Blackhollow when you return. The bindery is closed. Someone has chalked a lantern on its door.'] },
    ] },
  { id: 'weight_of_truth', title: 'The Weight of Truth', scene: 'shatter', tone: 'dark',
    text: [
      'Every record is returned — every name, every testimony, every signed consent and every order. The Hall reads Graven aloud. It reads the exclusion orders. It reads things nobody in the room wanted to hear about themselves.',
      'The bells ring wildly for a week. Old quarrels come back with their evidence attached. Some people are finally believed. Some are finally punished. Some are punished for things they were promised would stay forgotten.',
      'At the end of the week a child at the back of the Hall asks the question nobody else will: “Were we the good people or the bad people?” Nobody answers quickly enough.',
    ],
    variants: [{ when: { promiseBroken: 'p_elara' }, text: ['Elara Fenwick’s name is on the list of those who hid the Uncounted. She does not run. She sends you a short note: “You were honest. I hope it was worth it.”'] }] },
  { id: 'kingdom_without_memory', title: 'A Kingdom Without Memory', scene: 'shatter', tone: 'ambiguous',
    text: [
      'You break the crown. The bells crack one by one across the kingdom, and every magical contract, oath and registered testimony goes with them.',
      'In the morning nobody owes anyone anything — except what they choose to remember. Debts, marriages, treaties, sentences: all of them must be agreed again, face to face.',
      'In the market at Blackhollow, Beatrice and Osric argue for an hour. Then, to everyone’s surprise, they shake hands.',
    ] },
  { id: 'new_concord', title: 'The New Concord', scene: 'throne', tone: 'ambiguous',
    text: [
      'You accept the Chancellor’s offer. The crown is retired. In its place, Severin Vale builds a central register: efficient, guarded, impossible to overload. It does not fail. It does not forget. It does not ask.',
      'Grain arrives on time. Courts are quick. Contradictions are resolved by clerks before anybody notices them.',
      'Years later, a teacher in Blackhollow asks a pupil where her grandfather came from. The girl checks the register on the chapel wall and reads the answer aloud: “No verified record.”',
    ] },
  { id: 'many_voices', title: 'The Agreement of Many Voices', scene: 'dawn', tone: 'hopeful', secret: true,
    text: [
      'You do not let anyone put on the crown. Instead, using Ilse Marrow’s blueprints, the artificers, the archivists, the officials and the Uncounted rebuild the Concordance as it was first designed: many bells, each holding its own record, each needing the agreement of its neighbours.',
      'It is slow. It is argumentative. Every disputed record must be heard by the people it concerns, and anyone may choose to stay out of it.',
      'At dawn the bells ring — unevenly, out of time with each other, like a village that has not yet agreed on anything. Nobody has ever heard a more beautiful sound.',
    ],
    variants: [
      { when: { flag: 'aldric_testified' }, text: ['Sir Aldric Voss is the first to be heard. He asks not to be called a hero. The Hall agrees.'] },
      { when: { flag: 'willem_message' }, text: ['Willem Crane does not join the new record. His mother receives one letter a year from him, unregistered, delivered by hand.'] },
    ] },
  { id: 'right_to_remain', title: 'The Right to Remain Forgotten', scene: 'dawn', tone: 'unexpected', secret: true,
    text: [
      'Before the Hall decides anything about the Uncounted, you ask the Uncounted. Mother Wenna stands. Willem Crane stands. Hundreds of people who appear on no list stand at the back of the Hall.',
      'They do not ask to be restored. They ask for something nobody had thought to offer: the right to remain outside the record, safely, with no one punished for helping them.',
      'The King looks at them for a long time. “When,” he asks, “would you like this to begin?” Mother Wenna answers for all of them: “It is now.”',
    ] },
  { id: 'unfinished_kingdom', title: 'The Unfinished Kingdom', scene: 'dawn', tone: 'hopeful',
    text: [
      'The ceremony is postponed. Not cancelled: postponed, until the people the record concerns have been asked. The King takes off the crown before he has put it on and leaves it on the table, where everybody can see it.',
      'Nothing is solved. Every argument is still open. But for the first time in twenty-seven years, they are open in public.',
      'In Blackhollow, Thomas Reed climbs the tower and rings the chapel bell by hand. It is not a Concord bell any more — just an ordinary bell, telling an ordinary village that it is morning.',
    ] },
] as EndingDef[]).map((e) => [e.id, e]));

export const EPILOGUES: EpilogueDef[] = [
  { id: 'ep_thomas', subject: 'Thomas Reed', portrait: NP('the-captive'), entries: [
    { when: { flag: 'thomas_testified' }, text: 'Thomas Reed testifies about Graven in the Hall. Lysa is there. Halfway through, she says his name, and then she says, “Oh — there you are.”' },
    { when: { flag: 'thomas_custody' }, text: 'Thomas spends the winter in “protective custody”. When he is released, his wife recognises him at once. It is the only good news of the year.' },
    { text: 'Thomas goes home to Blackhollow. He resets the chapel clock, and for a while he checks it every hour.' },
  ] },
  { id: 'ep_elara', subject: 'Elara Fenwick', portrait: NP('innkeeper'), entries: [
    { when: { allOf: [{ promise: 'p_elara' }, { flag: 'elara_route' }] }, text: 'You kept your promise to Elara. Her back rooms stay full. Now and then a traveller arrives at the Old Lantern with your name and asks for Room Seven.' },
    { when: { promiseBroken: 'p_elara' }, text: 'Elara never mentions the promise you broke. She also never again lets you past the bar.' },
    { text: 'The Old Lantern stays open. Elara keeps two ledgers, as she always has.' },
  ] },
  { id: 'ep_rowan', subject: 'Rowan Ashford', portrait: NP('scribe'), entries: [
    { when: { flag: 'margin_respected' }, text: 'Rowan binds the new register of Blackhollow. On the first page, in very small letters, is the name he chose.' },
    { when: { flag: 'rowan_exposed' }, text: 'Rowan leaves Blackhollow under his old name, which he still does not consider his.' },
    { text: 'Rowan stays a bookbinder. He refuses, politely, every request to bind a register.' },
  ] },
  { id: 'ep_hale', subject: 'Magistrate Corvin Hale', portrait: NP('the-informant'), entries: [
    { when: { varAtLeast: { id: 'hale_doubt', value: 3 } }, text: 'Corvin Hale withdraws his own report. In the Hall, he asks for the margin note to be read aloud — and adds his name to it.' },
    { text: 'Magistrate Hale keeps order in Blackhollow, as he always has. He reads his old reports more carefully now.' },
  ] },
  { id: 'ep_beatrice', subject: 'Beatrice and Osric', portrait: NP('tavern-keeper'), entries: [
    { when: { flag: 'beatrice_won' }, text: 'Beatrice keeps her stall and gives you a scarf of the best grey wool she has. Osric’s cousin in the capital takes a sudden interest in her taxes.' },
    { when: { flag: 'debt_compromise' }, text: 'Beatrice and Osric split the debt and complain about each other in the same tavern every Friday.' },
    { when: { flag: 'osric_won' }, text: 'Osric takes the stall, then rents it back to Beatrice at a price that embarrasses even him.' },
    { text: 'The debt case goes to court in the spring. Nobody wins, but everybody gets a very long document.' },
  ] },
  { id: 'ep_aldric', subject: 'Sir Aldric Voss', portrait: NP('veteran-soldier'), entries: [
    { when: { flag: 'aldric_testified' }, text: 'Aldric gives up the bridge. He spends the rest of his life in the north, helping to rebuild a village that is now, at last, on the map.' },
    { when: { flag: 'aldric_exposed' }, text: 'Aldric’s diary is read aloud without him. He does not defend himself. He was not asked.' },
    { text: 'Sir Aldric stays on his bridge. He asks fewer questions of travellers now.' },
  ] },
  { id: 'ep_willem', subject: 'Hester and Willem Crane', portrait: NP('herbalist'), entries: [
    { when: { flag: 'willem_message' }, text: 'Hester stops pinning notices to the board. Once a year, a letter arrives with no name on it. She reads it, smiles, and burns it.' },
    { when: { flag: 'willem_revealed' }, text: 'You told Hester where Willem was. She went to find him. He had already moved on.' },
    { text: 'Hester keeps looking. She is very good at it now.' },
  ] },
];

export const GLOSSARY: Record<string, string> = {
  concordance: 'The magical network of bells and the crown that stores a shared record of oaths, contracts and testimony.',
  uncounted: 'People removed from the Concordance — or who chose to leave it.',
  testimony: 'A formal statement of what someone saw or knows, often given in court.',
  collateral: 'Property you promise to give a lender if you cannot repay a loan.',
  waive: 'To choose not to demand something you have a right to (e.g. to waive a debt).',
  inherit: 'To receive money, property or a debt from someone who has died.',
  seize: 'To take something by force or by legal power.',
  compensation: 'Money paid to someone because they have suffered loss or harm.',
  claim: 'To say that something is true or belongs to you, usually without proof yet.',
  register: 'An official list or record (of guests, births, owners…).',
  ledger: 'A book in which money paid and received is recorded.',
  alloy: 'A metal made by mixing two or more metals.',
  custody: 'Being kept by the authorities, often in prison or under guard.',
  guardian: 'A person legally responsible for a child.',
  exclusion: 'The act of keeping something or someone out.',
  consent: 'Permission or agreement to do something.',
  unsupported: '(of a claim) not backed by any evidence.',
  watermark: 'A faint design made in paper that you can see when you hold it up to the light.',
};

/** One example sentence per glossary term (B1–B2; other levels in narrative/world_lore.ts). */
export const GLOSSARY_EXAMPLES: Record<string, string> = {
  concordance: 'When the bells fell silent, the Concordance stopped recording anything.',
  uncounted: 'The Uncounted live in the woods, where nobody writes down their names.',
  testimony: 'His testimony about Graven was removed and returned years later.',
  collateral: 'Her stall was the collateral for the loan.',
  waive: 'The lender agreed to waive the debt, so nothing was owed.',
  inherit: 'Did she inherit the debt along with the stall?',
  seize: 'Osric threatened to seize the stall by noon.',
  compensation: 'The family never received any compensation for their house.',
  claim: 'The report claims that agitators are responsible, but gives no proof.',
  register: 'The marriage had disappeared from the chapel register.',
  ledger: 'Elara writes every payment in her ledger.',
  alloy: 'The bells are cast from a special alloy.',
  custody: 'Witnesses are being taken into “protective custody”.',
  guardian: 'A child may travel with a guardian.',
  exclusion: 'The exclusion orders removed names from the record.',
  consent: 'Some of the excluded gave their consent; others did not.',
  unsupported: 'Three claims in the report are unsupported.',
  watermark: 'Hold the note up to the window and you can see the watermark.',
};
