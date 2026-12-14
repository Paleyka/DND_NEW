import type { Cefr, DocumentDef } from '../../../../types';

/**
 * Level versions of the documents used by challenges. Every version reveals the same facts
 * (names, dates, numbers, who did what); only the language changes.
 * `b1` replaces the B1–B2 body where the original was shorter than the 150-word minimum.
 */
type L = { b1?: string[]; 'A1-A2': { title?: string; body: string[] }; C1: { title?: string; body: string[] } };

export const DOC_LEVELS: Record<string, L> = {
  doc_note: {
    'A1-A2': { body: [
      'To the person the bells do not know,',
      'This winter we took names out of the record to stop the war. I think it was right. But in twenty years I may think differently. I am afraid of the man I will be then.',
      'One day someone will want a Final Concordance. Then the names can never come back.',
      'Please do not let the king put on the crown. Ask: What was taken out? Who agreed? Who was never asked?',
      'I cannot sign my name.',
    ] },
    C1: { body: [
      'To whoever the bells do not know,',
      'If this has reached you, the courier has honoured a promise that I, in all likelihood, have not. I write in the last week of a winter that history will doubtless call necessary, and I am inclined, for now, to agree with it. What troubles me is not the present but the future. I have watched sensible men grow attached to their own expedients, and I see no reason to suppose I shall be the exception. Twenty years from now I may well defend as principle what I am doing today as a regrettable compromise. I do not trust the man I am likely to become.',
      'We have removed from the record whatever kept the two sides at each other’s throats: names, testimonies, the inconvenient arithmetic of who did what to whom. It was meant to be temporary — a bandage, not an amputation. Yet bandages have a way of becoming permanent when the wound beneath them is embarrassing to look at.',
      'Sooner or later someone will propose a Final Concordance, after which nothing that has been taken out could ever be restored. It will not be called erasure. It will be called closure, healing, the end of the argument — and those who object will be made to sound as though they want the war back.',
      'Whatever happens, do not let the king put on the crown. Before anyone is asked to agree to forgetting, ask what was removed, who consented to its removal, and — above all — who was never consulted at all.',
      'I cannot sign this. Should you come to know who I am, you will understand why; should you not, it will no longer matter.',
    ] },
  },

  doc_register: {
    b1: [
      'Room 2 — A. Penrose, wool buyer. Paid in coin, two nights. Asked for an early breakfast and complained about the stairs.',
      'Room 3 — Brother Cael, pilgrim. One night, paid in bread and a blessing. Left before dawn, as pilgrims do.',
      'Room 4 — Sorrel Vane, “musician”. Payment deferred until the duel winnings arrive. Elara has written “we will see” beside it.',
      'Room 5 — Corporal Lisle, Royal Concord. Paid by warrant. Requested a list of all guests since the first of the month; request noted, not answered.',
      'Room 6 — vacant. Window broken by the storm last week; to be repaired when the glazier remembers us.',
      'Room 7 — ledger payment, monthly, as usual. Bread and broth taken up at seven and at six. No name entered.',
      'Room 9 — Mrs. Hester Crane. Paid by the week, in advance, “until Willem comes home”.',
      'Note at the foot of the page, in a different hand: “Do not let the corporal see this page.”',
    ],
    'A1-A2': { body: [
      'Room 2 — Mr A. Penrose. He buys wool. He paid for two nights.',
      'Room 4 — Sorrel Vane, a singer. He has not paid yet.',
      'Room 5 — Corporal Lisle, a soldier. He asked for a list of all the guests. Elara did not give it to him.',
      'Room 6 — Nobody. The window is broken.',
      'Room 7 — Paid every month. Bread and soup go up at seven in the morning and at six in the evening. No name.',
      'Room 9 — Mrs Hester Crane. She paid for the week. She is waiting for her son, Willem.',
      'At the bottom, in different writing: “Do not show this page to the soldier.”',
    ] },
    C1: { body: [
      'Room 2 — A. Penrose, buyer for a wool house in the capital. Two nights, settled in coin on arrival — a rarity worth recording. Requested breakfast before first light and remarked, at some length, upon the gradient of the stairs.',
      'Room 3 — Brother Cael, pilgrim. One night, paid in bread and a blessing, both of which Elara accepted with better grace than she accepts most currencies. Asked whether there was a chapel where a man might speak to a bell; was directed to it. Gone before dawn.',
      'Room 4 — Sorrel Vane, describing himself as a musician. Settlement deferred “pending the outcome of certain contests of skill”. Elara’s marginal note, “we shall see”, conveys roughly as much confidence as the arrangement deserves.',
      'Room 5 — Corporal Lisle, Royal Concord. Charges met by warrant. Has asked, with every courtesy, for a full list of guests since the first of the month. The request is entered, dated and initialled — and nothing further is written beside it.',
      'Room 6 — unlet. The storm took the window; repair awaits a glazier whose memory appears to be as unreliable as everyone else’s this week.',
      'Room 7 — account settled monthly from the ledger, “as usual”. Bread and broth carried up at seven and again at six. The column for the guest’s name has been left conspicuously empty.',
      'Room 9 — Mrs Hester Crane. Paid weekly and in advance, “until Willem comes home”, in coins that have plainly been saved for some time.',
      'In a second hand, pressed hard into the paper at the foot of the page: “On no account is the corporal to see this.”',
    ] },
  },

  doc_statement: {
    'A1-A2': { body: [
      'My name is Elara Fenwick. I have the Old Lantern Inn.',
      'On the night the bells stopped, I worked in the inn until midnight. It rained, so there were not many customers. I went to bed at one o’clock. The silence woke me up.',
      'Thomas Reed did not come to the inn that night. Sometimes he came for a drink after work. I did not see him for some days. I thought he was busy with the chapel clock. It was slow.',
      'Room Seven is empty. It has been empty since the spring. My stable boy, Pell, says he saw nothing.',
      'I do not know where Thomas is now.',
    ] },
    C1: { body: [
      'I, Elara Fenwick, licensee of the Old Lantern Inn, Blackhollow, make the following statement at the magistrate’s request and to the best of my recollection.',
      'On the night in question I was serving in the common room until shortly after midnight. Trade was lighter than one would expect for the end of the week, the rain having kept the carters on the far side of the moor. I retired at around one. I did not hear the bells stop; I was, if the magistrate will forgive the absurdity, woken by their absence.',
      'Thomas Reed was not at the inn that evening. He was in the habit of calling in now and again after ringing the evening bell, but I had not seen him for some days, and I took it — without, I confess, any particular reason — that the chapel clock, which had been losing time all spring, was keeping him busy.',
      'Room Seven has been unoccupied since the spring, and there is no guest on the upper floor who could have observed anything from the windows. My stable-hand, Pell, was in the village until late. He assures me he saw nothing out of the ordinary, and I have only his word for it, since I was abed by then.',
      'I have no knowledge of Thomas Reed’s present whereabouts, nor of anyone who might. I would ask the magistrate to bear in mind that his wife, Lysa, is in a pitiable state, and to treat her with the consideration that her situation calls for.',
    ] },
  },

  doc_contract: {
    'A1-A2': { body: [
      'An agreement between Osric Mott and Edwin Molle, a cloth seller. Made on the ninth day of Thaw, one year before the Winter of Silence.',
      'Osric gives Edwin forty silver crowns. Edwin will buy wool with the money. He must pay it back, and four crowns more, before the harvest.',
      'If Edwin does not pay, Osric can take his market stall — but not more than the money.',
      'If Edwin dies, the new owner of the stall must pay or give Osric the stall.',
      'Osric can write “You do not have to pay.” Both men sign it, and it goes into the Concordance. Then Osric cannot change his mind.',
      'Signed: ninth day of Thaw, two years after the Winter of Silence.',
    ] },
    C1: { body: [
      'This instrument is entered into on the ninth day of Thaw, in the year preceding the Winter of Silence, by and between Osric Mott of the capital (hereinafter “the Lender”) and Edwin Molle, cloth merchant of Blackhollow (hereinafter “the Borrower”).',
      'The Lender has advanced to the Borrower the sum of forty silver crowns, to be applied solely to the purchase of wool. The Borrower undertakes to repay the principal in full, together with interest at the rate of one crown in every ten, no later than the first day of Harvest in the same year.',
      'By way of security, the Borrower pledges his stall in Blackhollow market together with its stock. In the event of default, the Lender shall be entitled to take possession of the stall and stock to the value of the outstanding debt and to no greater value; any surplus shall remain the property of the Borrower or his estate.',
      'Should the Borrower die before repayment is made, liability shall pass to whosoever inherits the stall, who may elect either to repay on the terms set out above or to relinquish the stall in full and final settlement.',
      'The Lender may at any time waive the debt, provided that the waiver is made in writing, signed by both parties and registered with the Concordance. A waiver so registered shall be irrevocable, and no subsequent claim may be founded upon the debt it extinguishes.',
      'Nothing in this instrument shall be construed as conferring on the Lender any right over the Borrower’s house, person or family.',
      'Signed and registered on the ninth day of Thaw, in the second year after the Winter of Silence.',
    ] },
  },

  doc_house_a: {
    'A1-A2': { body: [
      'Dear M.,',
      'Your mother is well. I planted the blue flowers by the door, like you asked. The soldiers have gone and the village is quiet. Don’t worry about the house. Nobody will take it while I am here. Come home when you can.',
      'Love, Aunt J.',
    ] },
    C1: { body: [
      'Dear M.,',
      'Your mother is keeping well — better, in truth, than the garden, which has had to make do with my attentions rather than hers. I have put the blue flowers in by the step, as you asked, though I maintain they have no business trying to outlive a moorland frost. The village has gone quiet since the soldiers left. People have taken to saying “the winter” where they used to say “the war”, as though the weather had done it all and nobody need answer for anything.',
      'I know the capital keeps you busy, and that your work matters more than my letters. Put the house out of your mind. Nobody will lay a finger on it while I am living in it, and I shall write the moment anything changes. Come home when you can — and only when you can.',
      'With love, your aunt, J.',
    ] },
  },
  doc_house_b: {
    'A1-A2': { body: [
      'M.,',
      'Men came about the house again. They said the house has no owner in the record. I showed them your mother’s paper. They said it was “not in the record”. They said you agreed. I did not believe them. But I signed, because they said the others would be in trouble.',
      'I left the flowers. Somebody should.',
    ] },
    C1: { body: [
      'M.,',
      'They came about the house again today, and this time they did not trouble to be impolite. They brought a paper declaring that the house had “no registered owner”. When I set your mother’s deed in front of them, they studied it for a long while, as if out of respect, and then informed me that it was “not in the record” — which, I gathered, was meant to settle the matter.',
      'I was told you had consented to all of it, that it was “for the best”, and that I should not expect you back. I did not believe a word. I signed what they put in front of me nonetheless, since they were at pains to make clear what would become of the others if I did not.',
      'I have left the flowers. Somebody should.',
    ] },
  },

  doc_report: {
    'A1-A2': { body: [
      'Three nights ago, at 3:17, all the bells stopped. All the clocks in Blackhollow stopped too. Now two people are missing: Thomas Reed, the bell-ringer, and Willem Crane, a worker.',
      'Gareth Moss, a carter, says he saw soldiers with a cart on the north road that night.',
      'I am sure that the Uncounted took these men. The Uncounted do not like records. The house on Wick Lane has no owner, so it must be their meeting place. Someone puts fresh flowers there.',
      'Thomas Reed’s name is not in the chapel book now. So he was never really married, and his wife is wrong.',
      'Help Corporal Lisle. Close the Wick Lane house. Keep all people without papers until the Final Concordance.',
    ] },
    C1: { body: [
      'Three nights ago, at seventeen minutes past three, every bell in the district fell silent, and every clock in Blackhollow stopped at that same minute. In the period since, two residents have been reported missing: Thomas Reed, bell-ringer of this parish, and Willem Crane, labourer.',
      'Willem Crane was observed leaving the village on the night of the new month. The carter Gareth Moss, in answer to my question, has confirmed that he saw soldiers with a cart on the north road at or about that hour.',
      'It is beyond reasonable doubt that both disappearances are the work of Uncounted agitators intent upon unsettling the village. Persons of that kind have always resented lawful record-keeping, and it would be naive to imagine otherwise. The house on Wick Lane, which has no registered owner, has self-evidently served as their meeting place; fresh flowers have repeatedly been observed upon its step.',
      'Thomas Reed’s name no longer appears in the chapel register. It follows that he was never properly registered in the first place, and that his wife, however sincere, is labouring under a misapprehension as to the marriage.',
      'I accordingly recommend that Corporal Lisle be afforded every assistance, that the Wick Lane house be sealed forthwith, and that all persons unable to produce papers be detained until the Final Concordance has been completed. I see no merit in further inquiry, the facts being, in my judgement, sufficiently clear.',
    ] },
  },

  doc_records: {
    b1: [
      'Sister Agnes has marked five entries, each from a different register. Some of the ink is fresh; some is so old that it has turned brown.',
      'A. — Births, Year 3 after the Winter. A son to R. Child baptised in the chapel. Margin: “mother uncounted — name withheld at the request of C.H.”',
      'B. — Marriages, Year 12 after the Winter. Thomas Reed, soldier retired, to Lysa Penhallow. Witnessed by E. Fenwick. [The entry has faded to an outline of the words.]',
      'C. — Deaths, the Winter of Silence. “Seventeen persons of Graven, names withheld by royal decree.” No names follow, and the rest of the page has been left blank.',
      'D. — Property, Year 2 after the Winter. The house on Wick Lane: “ownership removed from the record by consent of the family.”',
      'E. — Repairs, this spring. New rope for the great bell. Clock cleaned by T. Reed. “Running slow; he says it is the bell, not the clock.” Nobody has written anything after it.',
    ],
    'A1-A2': { body: [
      'A. Births, 3 years after the Winter. A baby boy. The mother’s name is not here. A note says: “C.H. asked us not to write her name.”',
      'B. Marriages, 12 years after the Winter. Thomas Reed, an old soldier, married Lysa Penhallow. E. Fenwick saw it. The words are fading.',
      'C. Deaths, the Winter of Silence. “Seventeen people from Graven. The King said: do not write their names.”',
      'D. Houses, 2 years after the Winter. The house on Wick Lane: “The family agreed to take it out of the record.”',
      'E. Repairs, this spring. Thomas Reed cleaned the clock. “It is slow. Thomas says the problem is the bell, not the clock.”',
    ] },
    C1: { body: [
      'Sister Agnes has opened five registers at pages marked with strips of altar cloth. The entries span nearly thirty years, and the hands that wrote them range from the careful copperplate of a novice to the impatient scrawl of a priest with too many duties.',
      'A. — Births, Year 3 after the Winter. A son born to R. and baptised in this chapel. In the margin, in a different and more deliberate hand: “mother uncounted — name withheld at the request of C.H.” The initials are those of the magistrate.',
      'B. — Marriages, Year 12 after the Winter. Thomas Reed, soldier retired, to Lysa Penhallow, both of this parish; witnessed by E. Fenwick. The ink has not smudged or run. It has simply thinned, letter by letter, until only the ghost of the words remains.',
      'C. — Deaths, the Winter of Silence. “Seventeen persons of Graven, names withheld by royal decree.” Beneath it, seventeen lines have been ruled, as if in expectation of the names, and left empty.',
      'D. — Property, Year 2 after the Winter. The house on Wick Lane: “ownership removed from the record by consent of the family.” Whose consent, given to whom, and in what circumstances, the entry does not trouble to say.',
      'E. — Repairs, this spring. New rope for the great bell; clock cleaned by T. Reed. A brief note follows: “Still losing time — he maintains the fault lies with the bell rather than the clock.” Nobody, it seems, thought the remark worth following up, and the next entry concerns the price of candles.',
    ] },
  },

  doc_diary: {
    'A1-A2': { body: ['(The diary is torn into pieces. Put the pieces in order to read it.)'] },
    C1: { body: ['(Torn into fragments, apparently on purpose. Reconstruct it to read it.)'] },
  },

  doc_edict: {
    b1: [
      'BY ORDER OF THE CROWN. To be displayed at every milestone and read aloud at every inn on the King’s Road.',
      'Until the Final Concordance is completed, no person may travel on the King’s Road without a record of registration.',
      'A registered child under fourteen may travel only in the company of a guardian of record or a guardian of fact.',
      'A guardian of fact is any adult who can show, by two independent witnesses, that they have cared for the child for one year or more. Witnesses need not be registered themselves, but they may not be related to the guardian.',
      'Officers shall separate any traveller who cannot satisfy these conditions and send them to the nearest magistrate, who will decide the matter within three days of their arrival.',
      'Nothing in this edict permits an officer to take payment, in coin or in goods, for allowing a traveller to pass.',
    ],
    'A1-A2': { body: [
      'ORDER OF THE KING.',
      'You cannot travel on the King’s Road without registration papers.',
      'A child under fourteen can travel only with a guardian. There are two kinds of guardian: a guardian in the record, or a “guardian of fact”.',
      'A guardian of fact is an adult who has looked after the child for one year or more. Two other people must say this is true. These two people must not be family.',
      'If travellers cannot do this, soldiers will separate them and take them to a magistrate.',
    ] },
    C1: { body: [
      'BY ORDER OF THE CROWN, to be posted at every milestone on the King’s Road and read aloud at every licensed inn.',
      'Pending completion of the Final Concordance, no person shall travel upon the King’s Road unless in possession of a valid record of registration.',
      'Notwithstanding the foregoing, a registered child under the age of fourteen may travel in the company of a guardian of record or, failing such a guardian, of a guardian of fact.',
      'For the purposes of this edict, a guardian of fact is any adult who can demonstrate, by the testimony of two independent witnesses, that he or she has had the care of the child for a continuous period of not less than one year. Witnesses need not themselves be registered, but shall not be related by blood or marriage to the guardian, nor to each other.',
      'Officers shall separate any traveller unable to satisfy the foregoing conditions and convey him or her to the nearest magistrate, who shall determine the matter within three days. Pending that determination, the child shall remain in the custody of the Concord.',
      'Nothing in this edict shall be taken to authorise any officer to demand or accept payment, in coin or in kind, as a condition of passage; any officer so doing shall be liable to dismissal.',
      'It is the duty of every officer to acquaint himself with the whole of this edict and not merely with its opening provision. Ignorance of its later clauses shall not be accepted as an excuse.',
    ] },
  },

  doc_graven_a: {
    b1: ['By order of King Edmund: the northern settlement of Graven, having been empty since the autumn, was destroyed by fire during the final campaign. No loss of life is recorded. The names of those who served there are withheld so that peace may be kept. Let no subject dispute this account, for the sake of the peace that has been won at such cost.'],
    'A1-A2': { title: 'Document A — The King’s announcement', body: ['From King Edmund: Graven was empty from the autumn. It burned in the last battle. Nobody died. We will not write the soldiers’ names, to keep the peace.'] },
    C1: { title: 'Document A — Royal Proclamation at the close of hostilities', body: ['By order of His Majesty King Edmund. Be it known that the northern settlement of Graven, having stood empty since the preceding autumn, was consumed by fire in the course of the final campaign. No loss of life is recorded. In the interests of a lasting peace, the names of those who served in that place are withheld, and His Majesty trusts that no loyal subject will see fit to dispute an account so necessary to the healing of the realm.'] },
  },
  doc_graven_b: {
    b1: ['Graven: grain delivered for 212 persons, first week of Frost. Graven: grain delivered for 209 persons, second week of Frost. Graven: no delivery, third week of Frost — “road closed by the army”. Graven: removed from the register by decree. (Entries in the same clerk’s hand throughout.)'],
    'A1-A2': { title: 'Document B — Grain book', body: ['Graven: bread grain for 212 people, first week of Frost. Graven: grain for 209 people, second week of Frost. Graven: no grain, third week of Frost — “the army closed the road”. Later: Graven taken out of the book by the King’s order.'] },
    C1: { title: 'Document B — Grain register, northern district', body: ['Graven: grain issued for 212 persons, first week of Frost. Graven: grain issued for 209 persons, second week of Frost (three deaths from fever noted). Graven: no issue, third week of Frost — “road closed by order of the army”. Graven: struck from the register by decree. Every entry is in the hand of the same clerk, and none shows signs of later correction or erasure, although the final line is written in a noticeably different ink.'] },
  },
  doc_graven_c: {
    'A1-A2': { title: 'Document C — Letter from the King’s messenger', body: ['Your Majesty, we came to Graven in the morning with your white flag. The village was burning. The captain at the bridge said he attacked at dawn. He did not have your order. We counted seventeen dead. They told us not to write this. We are writing it.'] },
    C1: { title: 'Document C — Letter from the royal envoys (restored record)', body: ['Your Majesty, we reached Graven on the morning appointed, under your flag of truce, only to find the settlement already burning. The commander of the bridge company informed us that he had attacked at first light because he “could not wait for words”. He held no order of yours, and did not pretend otherwise. We counted seventeen dead, most of them neither young nor armed, and some of them still in their nightclothes. We have since been advised, in the strongest terms, that it would be unwise to commit any of this to paper. We are committing it to paper.'] },
  },
  doc_kings_letter: {
    'A1-A2': { body: ['The same words as the old note, crossed out and written three times in the King’s handwriting. At the bottom: “Give it to someone not in the record. Only they can say no.”'] },
    C1: { body: ['The very words of Old Absalom’s note, struck through and rewritten three times over in the King’s own hand, each version a little less certain than the last. The paper carries the watermark of the year of the Silence. At the foot, in a hurried line: “Give it to someone who is not in the record. They are the only ones who will be in a position to refuse.”'] },
  },
};

export function applyDocLevels(docs: Record<string, DocumentDef>): Record<string, DocumentDef> {
  const out: Record<string, DocumentDef> = { ...docs };
  for (const [id, l] of Object.entries(DOC_LEVELS)) {
    const d = out[id];
    if (!d) throw new Error(`Level text for unknown document ${id}`);
    const levels: Partial<Record<Cefr, { title?: string; body: string[] }>> = { 'A1-A2': l['A1-A2'], C1: l.C1 };
    out[id] = { ...d, body: l.b1 ?? d.body, levels };
  }
  return out;
}
