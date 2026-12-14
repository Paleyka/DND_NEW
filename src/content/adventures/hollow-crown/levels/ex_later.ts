import { SPEAKING_RUBRIC, WRITING_RUBRIC } from '../ex_ch1';
import type { LevelMap } from './ex_ch1';

/** A1–A2 and C1 versions of the Chapter II–V challenges (B1–B2 = the base in ex_later.ts). */
export const LV_EX_LATER: LevelMap = {
  // ───────── Chapter II ─────────
  ex_edict: {
    'A1-A2': {
      narrativeFrame: 'The King’s order is on the milestone. The soldier read the first line. You think he did not read the rest.',
      instructions: 'Read the order. Choose the best answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'What does a “guardian of fact” need?', options: [
          'Two people, not family, who say he looked after the child for a year',
          'A paper from a magistrate with the child’s name on it',
          'Proof that he has lived on the King’s Road for a year',
          'Two papers that show the child is part of his family'],
          answer: 0, explanation: '“Two other people must say this is true. These two people must not be family.”' },
        { prompt: 'Why did the soldier read only the first line, probably?', options: [
          'The first line is a simple rule. The rest needs more time and checking.',
          'The rest of the order is in a language he cannot read.',
          'The first line is new, and the rest is very old.',
          'The rest of the order says the same thing again.'],
          answer: 0, explanation: 'The first line is easy: no papers, no road. The exception needs witnesses and time.' },
      ] },
    },
    C1: {
      narrativeFrame: 'The edict is nailed to the milestone. The patrol officer has evidently absorbed its opening provision. Whether he has read as far as its final sentence is another matter.',
      instructions: 'Read the edict and choose the best answer. Attend closely to definitions, exceptions and qualifications.',
      body: { type: 'mcq', questions: [
        { prompt: 'Which of the following people could NOT act as one of the two witnesses for a guardian of fact?', options: [
          'The guardian’s sister, who has watched him raise the child for three years',
          'An unregistered carter who has seen the pair on the road every week',
          'A pilgrim who stayed with the family for most of last winter',
          'A registered innkeeper who has lodged them regularly for two years'],
          answer: 0, explanation: 'Witnesses “shall not be related by blood or marriage to the guardian”. Being unregistered (B) does not disqualify a witness.' },
        { prompt: 'What does the closing sentence of the edict implicitly acknowledge?', options: [
          'That some officers enforce only the opening rule and ignore its exceptions',
          'That officers are not expected to understand the legal definitions',
          'That the edict will be withdrawn once the Concordance is complete',
          'That magistrates have refused to hear cases brought by officers'],
          answer: 0, explanation: 'A duty “to acquaint himself with the whole of this edict and not merely with its opening provision” would be unnecessary unless officers were doing exactly that.' },
      ] },
    },
  },

  ex_kr_witness: {
    'A1-A2': {
      narrativeFrame: 'You need two people to say: “Tam has looked after his daughter for one year.” There are travellers at the next milestone.',
      instructions: 'Say (or write) what you would say to the travellers. Then check it with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 25, rubric: SPEAKING_RUBRIC,
        requirements: ['Say “Excuse me” and ask for help.', 'Say what the problem is.', 'Say what they must say.', 'Say what Lina told you (“Lina said that…”).'],
        model: 'Excuse me, can you help us? The soldiers want to take this girl from her father. He has no papers. Lina said that her father has looked after her for two years. You only need to say what you saw on this road.' },
    },
    C1: {
      narrativeFrame: 'You need two independent witnesses prepared to state that Tam Holloway has had the care of his daughter for at least a year. The pilgrims at the next milestone are wary; the carter who uses this road weekly is warier still.',
      instructions: 'Say (or note) how you would persuade two strangers to act as witnesses, then assess yourself.',
      body: { type: 'open', mode: 'speaking', minWords: 70, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Explain the situation concisely and without exaggeration.',
          'Specify precisely what they would be attesting to — and what they would not.',
          'Address their likely fears, drawing on what the edict actually says.',
          'Report what Tam or Lina told you, using varied reporting verbs (insisted, admitted, explained).',
        ],
        model: 'I’m sorry to impose on you, but a child is about to be separated from her father, and five minutes of your time could prevent it. The edict allows a man without papers to travel with a child if two independent witnesses confirm he has cared for her for a year. Lina explained that her mother died two winters ago, and Tam admitted he has never been registered. You would be confirming only what you yourselves have seen on this road — nothing more. The edict is explicit that witnesses need not be registered, so nobody can demand your papers for doing this.' },
    },
  },

  ex_hollowmere: {
    'A1-A2': {
      narrativeFrame: 'In the meeting house of Hollowmere, Corin Dask and Mother Wenna speak to everybody. They do not agree.',
      instructions: 'Read what they say. Then answer the questions.',
      audio: { title: 'The meeting house', lines: [
        { speaker: 'Dask', text: 'Bad people took you out of the record. We want to put you back. We need a list: your names, your families, where you live.' },
        { speaker: 'Dask', text: 'A record helps you. Without one, you cannot get your family’s house. You cannot speak in court. You cannot show who you are.' },
        { speaker: 'Wenna', text: 'Corin is kind. But a list of where we live is also a map for the soldiers.' },
        { speaker: 'Wenna', text: 'Some of us were taken out. Some of us left. Willem Crane came here and asked us to forget him. Is he on your list too?' },
        { speaker: 'Dask', text: 'If we ask everybody first, the King will close the record before we finish.' },
        { speaker: 'Wenna', text: 'Then the King will be wrong without our help.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'Why does Dask want a list?', options: [
          'With a record, people can have their rights again.',
          'He wants to help the soldiers find bad people.',
          'The village will get money for the list.',
          'Every other village already has a list.'],
          answer: 0, explanation: 'He says a record lets you get a house, speak in court and show who you are.' },
        { prompt: 'Why does Wenna talk about Willem Crane?', options: [
          'To show that some people did not want to be in the record',
          'To say that Willem works for Dask in secret',
          'To show that the soldiers already know the village',
          'To say that Willem should write the list'],
          answer: 0, explanation: 'Willem “asked us to forget him”. He chose to leave.' },
      ] },
    },
    C1: {
      narrativeFrame: 'In the meeting house of Hollowmere, Corin Dask of the Open Archive and Mother Wenna address the whole settlement. Both are scrupulously courteous. Neither has the slightest intention of conceding.',
      instructions: 'Read the exchange. The questions concern the structure of the arguments and what each speaker leaves unsaid.',
      audio: { title: 'The meeting house', lines: [
        { speaker: 'Dask', text: 'Every one of you was struck from the record by people who wanted you silent. The Open Archive exists to reverse that. All we ask for is a list — names, families, where you are living now.' },
        { speaker: 'Dask', text: 'A record is not a cage; it is a shield. Without one you cannot inherit, you cannot testify, you cannot so much as prove you exist when the soldiers come knocking.' },
        { speaker: 'Wenna', text: 'Corin means every word. But a list of where we live is, by the same token, a map for the very soldiers he mentions. A shield is only a shield in friendly hands.' },
        { speaker: 'Wenna', text: 'Not all of us were removed. Some of us walked away. Willem Crane came here a month ago and asked, quite deliberately, to be forgotten. Does Corin’s list have room for that choice?' },
        { speaker: 'Dask', text: 'If we wait for everyone’s blessing, the King will seal the record before we have half the names.' },
        { speaker: 'Wenna', text: 'Then the King will be in the wrong — and he will have managed it without our assistance.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'How does Wenna turn Dask’s “shield” metaphor against him?', options: [
          'She argues that protection depends entirely on who controls the record',
          'She claims that the settlement has never needed protection at all',
          'She suggests that the Open Archive is secretly allied to the Crown',
          'She points out that records cannot be used in a court of law'],
          answer: 0, explanation: '“A shield is only a shield in friendly hands” — the same list could serve the soldiers.' },
        { prompt: 'What does Dask’s penultimate line reveal about his priorities?', options: [
          'He would sacrifice individual consent for the sake of speed and completeness',
          'He believes the King will eventually support the Open Archive',
          'He is content with a partial list provided it is accurate',
          'He regards consent as the indispensable foundation of the list'],
          answer: 0, explanation: 'He rejects seeking “everyone’s blessing” because it would be too slow.' },
      ] },
    },
  },

  ex_list_speak: {
    'A1-A2': {
      narrativeFrame: 'Dask and Wenna look at you. “You are not on any list,” says Wenna. “What should we do?”',
      instructions: 'Say (or write) your idea. Then check it with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 30, rubric: SPEAKING_RUBRIC,
        requirements: ['Say one good thing about Dask’s idea.', 'Say one good thing about Wenna’s idea.', 'Give your plan.', 'Use “If…, …will…”.'],
        model: 'Corin is right: a record helps people. Wenna is right too: a list of houses is dangerous. My plan: people can give their own names, but not their address. If somebody does not want to be on the list, we will not write their name.' },
    },
    C1: {
      narrativeFrame: 'Both factions turn to you — the stranger who appears on no list whatsoever. “You have no stake in this,” Wenna observes. “Which, for once, may be an advantage. What would you have us do?”',
      instructions: 'Propose a course of action aloud (or in notes), then assess yourself.',
      body: { type: 'open', mode: 'speaking', minWords: 80, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Steelman each position before qualifying it.',
          'Propose a concrete mechanism, not just a principle.',
          'Address what becomes of those who refuse to be listed — and of those unable to be asked.',
          'Use at least one mixed or inverted conditional (Were we to…, Had we…, …would now…).',
        ],
        model: 'Corin is surely right that rights without a record are rights in name only; Mother Wenna is equally right that a register of addresses is an invitation to anyone with a warrant. What I would propose is a voluntary register of names, kept here rather than in the capital, with no locations recorded at all. Anyone may restore their own name; nobody may restore anyone else’s. Were we to compile a complete list, we would be overriding Willem and everyone like him. Had nobody been asked twenty-seven years ago, we would not be in this position now — so we should not repeat the mistake, even in the opposite direction.' },
    },
  },

  ex_willem_letter: {
    'A1-A2': {
      narrativeFrame: 'Willem will not go home. But he wants to write to his mother. “Please help me,” he says.',
      instructions: 'Write a short letter from Willem to his mother (40+ words). Then check it with the list.',
      body: { type: 'open', mode: 'writing', minWords: 40, rubric: WRITING_RUBRIC,
        requirements: ['Say he is safe.', 'Say he left because he wanted to.', 'Say sorry.', 'Do not say where he is. Finish with love.'],
        model: 'Dear Mother, I am safe. Nobody took me. I left because I wanted to. I did not want to be on a list. I am sorry I did not tell you. I cannot say where I am, but I will write again. With love, Willem.' },
    },
    C1: {
      narrativeFrame: 'Willem will neither go home nor be listed. He concedes, though, that he has never found the words for his mother. “You write it,” he says. “I’ll tell you if it sounds like me.”',
      instructions: 'Write a letter from Willem to his mother (110+ words), then assess it with the rubric.',
      body: { type: 'open', mode: 'writing', minWords: 110, rubric: WRITING_RUBRIC,
        requirements: [
          'Reassure her without making promises he cannot keep.',
          'Explain his decision in a way that takes responsibility rather than assigning blame.',
          'Acknowledge the pain his silence has caused, without self-pity.',
          'Maintain a register that is warm yet restrained, and give no clue to his whereabouts.',
        ],
        model: 'Dear Mother, Before you hear anything else from anyone, I want you to hear this from me: I am safe, and nobody forced me to go. I left because I could not bear to have the rest of my life decided by a list I had never agreed to. That decision was mine alone, and none of it is your doing. I know that my silence has been harder on you than any explanation could have been, and I am sorry I left without one. I cannot tell you where I am, and I will not pretend I am coming home soon. What I can promise is that I will write again. Please let the notices fade. Your loving son.' },
    },
  },

  ex_blueprint: {
    'A1-A2': {
      narrativeFrame: 'Ilse Marrow puts two drawings on her table: the first crown, and the crown after the war.',
      instructions: 'Read Ilse’s words in each question. Choose the best answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'Ilse: “After the war, they connected every bell to the crown. One choice in the capital changes every village.” What is the problem?', options: [
          'One person in the capital can change the record everywhere.',
          'The villages can never ring their bells again.',
          'The crown is too heavy for the King to wear.',
          'The bells now disagree with each other more often.'],
          answer: 0, explanation: 'Everything is connected to one place, so one decision changes everything.' },
        { prompt: 'Ilse: “We made a tool, not a judge.” What does she mean?', options: [
          'The crown keeps what people give it. It cannot decide what is true.',
          'The crown plays music at the King’s parties.',
          'The crown is better than any judge in the kingdom.',
          'Judges, not the King, should wear the crown.'],
          answer: 0, explanation: 'A tool does a job; a judge decides. The crown decides nothing alone.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Ilse Marrow unrolls two drawings: the crown as first conceived forty years ago, and the crown as it was re-engineered after the war. She lets you look for a long time before she says anything.',
      instructions: 'Read Ilse’s remarks in each question and choose the best interpretation.',
      body: { type: 'mcq', questions: [
        { prompt: 'Ilse: “The original design distributed authority; the revision concentrated it. We traded resilience for convenience and called it progress.” What is she criticising?', options: [
          'A redesign that created a single point at which the whole record could be altered',
          'A redesign that made the bells too expensive for most villages to maintain',
          'A redesign that slowed down the spread of information to remote villages',
          'A redesign that gave villages more control than the capital could tolerate'],
          answer: 0, explanation: 'Concentrated authority = one point of failure, or of abuse.' },
        { prompt: 'Ilse: “We built an instrument, not an arbiter. It was never meant to know what is true — only what it is told.” What follows from this?', options: [
          'Responsibility for the record lies with whoever decides what the crown is told',
          'The crown should be repaired so that it can distinguish truth from falsehood',
          'The crown is more reliable than any human institution could ever be',
          'The crown will eventually learn to judge the truth by itself'],
          answer: 0, explanation: 'An instrument has no judgement of its own; the people feeding it bear the responsibility.' },
      ] },
    },
  },

  // ───────── Chapter III ─────────
  ex_aldric_story: {
    'A1-A2': {
      narrativeFrame: 'Sir Aldric tells you the famous story of the bridge. He tells it well. He has told it for twenty-seven years.',
      instructions: 'Read what Aldric says. Then answer the questions.',
      audio: { title: 'Sir Aldric at the bridge', lines: [
        { speaker: 'Aldric', text: 'At the end of the war, the rebels had this bridge. My soldiers took it in one morning. The road to the capital was open, and the war ended that month.' },
        { speaker: 'Aldric', text: 'They gave me a medal. They cut my name over the bridge. Children come here to touch it.' },
        { speaker: 'Aldric', text: 'People ask, “How did it feel?” I say, “It felt like my duty.” That is what they want to hear.' },
        { speaker: 'Aldric', text: 'Nobody asks what happened the day before. Or where my soldiers slept that night. Or why I stay on this bridge. I could have a castle.' },
        { speaker: 'Aldric', text: 'People have called me a hero for twenty-seven years. Do you know how heavy that is, if it is not true?' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'What does nobody ask Aldric about?', options: ['The day before the battle', 'His medal and his name', 'Why the rebels had the bridge', 'The children at the bridge'], answer: 0, explanation: '“Nobody asks what happened the day before.”' },
        { prompt: 'Why does Aldric stay on the bridge, probably?', options: [
          'He feels guilty about something that happened near here.',
          'The King told him never to leave.',
          'He is waiting for the rebels to come back.',
          'He does not like castles or big houses.'],
          answer: 0, explanation: 'He could have a castle, but he stays. He says being a hero is heavy “if it is not true”.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Sir Aldric recounts the story everyone in Ashenmoor knows — the one carved into the bridge itself. He tells it superbly. He has had twenty-seven years to perfect it.',
      instructions: 'Read Aldric’s account. Attend to what he says, how he frames it — and what he conspicuously avoids.',
      audio: { title: 'Sir Aldric at the bridge', lines: [
        { speaker: 'Aldric', text: 'In the last days of the war the northern rebels held this crossing. My company took it in a single morning. The road to the capital lay open, and within the month it was over.' },
        { speaker: 'Aldric', text: 'There was a medal, naturally. They carved my name above the arch. Children are brought here to touch it, as if courage rubbed off.' },
        { speaker: 'Aldric', text: 'People ask what it felt like. I tell them it felt like duty. It is, I find, the answer that disappoints no one.' },
        { speaker: 'Aldric', text: 'What nobody asks is what happened the day before. Or where my company spent the night. Or why a man would stand guard over the same few yards of stone for twenty-seven years when he might have had a castle for the asking.' },
        { speaker: 'Aldric', text: 'I have worn the word “hero” for twenty-seven years. Have you any idea what it weighs, when it does not fit?' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'What does “It is, I find, the answer that disappoints no one” suggest about Aldric’s usual reply?', options: [
          'It is chosen to satisfy his listeners rather than to describe his experience',
          'It is an honest reflection of how he felt during the battle',
          'It is the answer his commanding officer ordered him to give',
          'It is a reply he has only recently begun to give'],
          answer: 0, explanation: 'He tailors the answer to the audience; it is not a confession.' },
        { prompt: 'By listing the questions “nobody asks”, what is Aldric most probably doing?', options: [
          'Inviting the listener to ask precisely the questions he cannot raise himself',
          'Complaining that visitors show too little interest in military history',
          'Implying that the official story is complete and needs no further inquiry',
          'Testing whether the listener has already heard the rumours about him'],
          answer: 0, explanation: 'He points to the gap — the day before, the night’s camp — without filling it: an indirect confession.' },
      ] },
    },
  },

  ex_aldric_question: {
    'A1-A2': {
      narrativeFrame: '“A promise was good when you made it,” says Aldric. “Now it hurts people. Is it right to break it?”',
      instructions: 'Answer his question (speak or write). There is no one right answer. Then check it with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 30, rubric: SPEAKING_RUBRIC,
        requirements: ['Say yes, no, or “it depends”.', 'Give one reason (“because…”).', 'Give an example.', 'Say what the other side thinks (“But some people think…”).'],
        model: 'I think yes, it is right to break it, because the promise hurts people now. For example, a promise to hide the truth about Graven. But some people think a promise is always a promise. I understand that, but people are more important.' },
    },
    C1: {
      narrativeFrame: '“Suppose a promise was made for the best of reasons,” Aldric says, “and keeping it now does harm. Is breaking it betrayal — or justice?” He has never accepted the same answer twice.',
      instructions: 'Answer aloud (or in notes). He is listening for honesty and the quality of your reasoning. Then assess yourself.',
      body: { type: 'open', mode: 'speaking', minWords: 90, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Take a nuanced position and state the conditions on which it depends.',
          'Support it with a reasoned example, ideally from what you have seen.',
          'Concede the strongest point against you (Granted…, Admittedly…, That said…).',
          'Distinguish between the moral standing of the promise and that of the person who made it.',
        ],
        model: 'I would say it turns on whom the promise now protects. A promise made to end a war had real moral weight at the time. Granted, breaking it risks reopening old wounds, and that is not a small thing. That said, once keeping it serves only to shield those who made it, while people like Thomas Reed are erased for telling the truth, the reason behind it has quietly expired. Breaking it openly, and accepting what follows, is not betrayal; concealing it for another generation would be. And the person best placed to break it is the one who made it — publicly, and in their own name.' },
    },
  },

  ex_aldric_diary: {
    'A1-A2': {
      narrativeFrame: 'You know Aldric’s story. You also know what Thomas Reed told you. Do the stories fit?',
      instructions: 'Read the two stories in each question. Choose the best answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'The King’s book says: “Graven was empty from the autumn.” Which fact shows this is wrong?', options: [
          'A page lists 212 people and grain for them that winter.',
          'Aldric did not want a castle after the war.',
          'Aldric’s name is cut over the bridge.',
          'People in the woods talk about lights in the hills.'],
          answer: 0, explanation: 'Grain for 212 people means people lived there.' },
        { prompt: 'Aldric attacked without the King’s order. Why did the King hide this and not punish him?', options: [
          'Punishing the hero of the war could start the war again.',
          'The King did not know about the attack.',
          'Aldric was the King’s brother.',
          'The law said soldiers cannot be punished.'],
          answer: 0, explanation: 'The Winter of Silence chose peace over the full truth.' },
      ] },
    },
    C1: {
      narrativeFrame: 'You have Aldric’s public account and the fragments gathered elsewhere — Thomas Reed’s testimony, the grain figures, the archivists’ hints. The question is whether they cohere.',
      instructions: 'Weigh the two accounts in each question and choose the best-supported answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'Official record: Graven had been “empty since the autumn”. Which evidence undermines this most directly?', options: [
          'A register recording grain issued for over two hundred residents that winter',
          'Aldric’s refusal of the castle he was offered after the war',
          'The carving of Aldric’s name above the arch of the bridge',
          'Persistent rumours in the woods of lights in the northern hills'],
          answer: 0, explanation: 'Grain issued for named numbers of residents is documentary evidence of habitation; the others are circumstantial at best.' },
        { prompt: 'Assuming the attack was unauthorised, why might the Crown have chosen erasure over prosecution?', options: [
          'Trying the man credited with ending the war might well have unravelled the peace',
          'The Crown had no legal means of prosecuting an officer of Aldric’s rank',
          'The King was unaware until much later that the attack had happened',
          'Aldric had already confessed privately and been pardoned by the King'],
          answer: 0, explanation: 'The Silence consistently traded accountability for stability; a hero’s trial would threaten that bargain.' },
      ] },
    },
  },

  ex_neris: {
    'A1-A2': {
      narrativeFrame: 'There is another prisoner in your cell: Neris, a courier. Neris is bored, so Neris talks.',
      instructions: 'Read what Neris says. Then answer the questions.',
      audio: { title: 'Neris, in the bridge cell', lines: [
        { speaker: 'Neris', text: 'I carry letters. I don’t open them. But this one opened in the rain, and I can read.' },
        { speaker: 'Neris', text: 'They were orders: “Take this name out of the record.” But the Winter of Silence ended twenty-seven years ago. The newest order is from last spring.' },
        { speaker: 'Neris', text: 'There were forty-one orders. The same person signed all of them. Not the King.' },
        { speaker: 'Neris', text: 'Some had papers that said “I agree to be forgotten.” Some look real. Some look like the same hand wrote the order and the “I agree”.' },
        { speaker: 'Neris', text: 'There is a hole at the back of this cell. The knight doesn’t know. I need someone to help me lift the cover.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'Why are the orders strange?', options: [
          'They are new, but the Winter of Silence ended long ago.',
          'They are in a language Neris cannot read.',
          'They are all for the knight of the bridge.',
          'The King signed all of them in one week.'],
          answer: 0, explanation: 'The newest is from last spring — 27 years after the Winter of Silence.' },
        { prompt: 'What does Neris think about the “I agree” papers?', options: [
          'Some may be real, but some may be false.',
          'All of them are real and true.',
          'Neris wrote them for the senders.',
          'Prisoners in this cell signed them.'],
          answer: 0, explanation: '“Some look real. Some look like the same hand wrote the order and the ‘I agree’.”' },
      ] },
    },
    C1: {
      narrativeFrame: 'Your cellmate is a courier named Neris, detained “for carrying the wrong envelope”. Neris is profoundly bored, and boredom is a reliable loosener of tongues.',
      instructions: 'Read Neris’s account and answer the questions.',
      audio: { title: 'Neris, in the bridge cell', lines: [
        { speaker: 'Neris', text: 'I carry envelopes; I don’t read them. Professional discretion. This one, though, came unsealed in a downpour, and I’m not in the habit of closing my eyes.' },
        { speaker: 'Neris', text: 'Exclusion orders — “strike this name from the Concordance, for the tranquillity of the realm”. Lovely phrase. Except the Winter of Silence wound up twenty-seven years ago, and the most recent of these is dated last spring.' },
        { speaker: 'Neris', text: 'Forty-one of them. One signature throughout. And it isn’t the King’s, whatever the seal suggests.' },
        { speaker: 'Neris', text: 'Some had consent forms pinned to them — “I agree to be forgotten”, signed and witnessed. A few look perfectly genuine. Others look as though the same pen, and the same hand, produced both the order and the consent.' },
        { speaker: 'Neris', text: 'Meanwhile there’s a drain at the back of this cell our gallant knight has never noticed. I’ve been waiting for someone with a strong back.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'What does Neris imply with “whatever the seal suggests”?', options: [
          'The orders bear royal authority in appearance but not in fact',
          'The seal has been damaged by the rain and cannot be read',
          'The King personally sealed every one of the orders',
          'The seal belongs to the knight who guards the bridge'],
          answer: 0, explanation: 'The seal suggests the King; the signature is someone else’s.' },
        { prompt: 'Which conclusion about the consent forms is best supported by Neris’s account?', options: [
          'The claim that the excluded consented cannot be true of all of them',
          'None of the excluded ever genuinely consented to their removal',
          'Every consent form was signed under duress in the bridge cells',
          'The forms prove beyond doubt that the exclusions were lawful'],
          answer: 0, explanation: 'Some appear genuine, some forged — so a blanket claim of consent fails, while some genuine consents may exist.' },
      ] },
    },
  },

  // ───────── Chapter IV ─────────
  ex_gate: {
    'A1-A2': {
      narrativeFrame: 'The captain at the city gate lets in only people with papers, or with important business.',
      instructions: 'Say (or write) why you want to come in. Be polite. Then check it with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 20, rubric: SPEAKING_RUBRIC,
        requirements: ['Say “Good morning, Captain.”', 'Say why you are here.', 'Say who knows about it.', 'Ask politely (“Could you…, please?”).'],
        model: 'Good morning, Captain. I have important business at the Hall of Witnesses. I am bringing the words of a man from Blackhollow. Magistrate Hale knows about it. Could you let me in, please?' },
    },
    C1: {
      narrativeFrame: 'The gate captain’s orders admit only registered persons and “those with legitimate business before the Final Concordance”. He has heard every story twice.',
      instructions: 'State your business aloud (or in notes) in an appropriately formal register, then assess yourself.',
      body: { type: 'open', mode: 'speaking', minWords: 60, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Open formally and establish your standing despite having no papers.',
          'Frame your business in the language of his own orders.',
          'Cite corroboration he could, in principle, verify.',
          'Close with a request that leaves him a dignified way to agree.',
        ],
        model: 'Good morning, Captain. I appreciate that your orders are strict, and I shan’t pretend to papers I do not have. I am, however, here on precisely the kind of business your orders provide for: I carry testimony intended for the Hall of Witnesses before the Final Concordance, on behalf of a man from Blackhollow who is unable to travel. Magistrate Hale is aware of the matter, and the Hall’s clerk will expect it to be registered. I would be grateful if you would note my name and the purpose of my visit, so that the decision is properly recorded either way.' },
    },
  },

  ex_graven: {
    'A1-A2': {
      narrativeFrame: 'Three papers in the Royal Archive. They tell different stories about Graven.',
      instructions: 'Read papers A, B and C. Choose the best answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'What do the papers show about the people of Graven?', options: [
          'People lived in Graven until a short time before the fire.',
          'Nobody lived in Graven from the autumn before.',
          'People left Graven slowly over many years.',
          'We cannot know anything about the people of Graven.'],
          answer: 0, explanation: 'Paper B: grain for 212 and 209 people in the weeks before the road closed.' },
        { prompt: 'Which paper should we trust LEAST?', options: [
          'Paper A, because the King wanted people to forget what happened',
          'Paper B, because it only has numbers in it',
          'Paper C, because it came back to the archive later',
          'Paper B, because it is the shortest paper'],
          answer: 0, explanation: 'The King’s announcement had a reason to hide the truth.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Three documents from the Royal Archive: a proclamation, a grain register, and an envoys’ letter that was expunged and has now resurfaced. Their accounts are irreconcilable.',
      instructions: 'Read documents A, B and C. Each question asks for the BEST-supported conclusion; several options may be partly defensible.',
      body: { type: 'mcq', questions: [
        { prompt: 'What does the note “three deaths from fever” in Document B contribute to the evidence?', options: [
          'It explains the fall from 212 to 209 and confirms the clerk was recording a living population',
          'It suggests that disease, not the attack, was the main cause of death at Graven',
          'It proves that the settlement was being evacuated in the weeks before the fire',
          'It casts doubt on the clerk’s accuracy, since deaths were not his concern'],
          answer: 0, explanation: 'The detail accounts for the change in numbers — the mark of a clerk tracking real residents week by week.' },
        { prompt: 'Why should Document A carry the least evidential weight of the three?', options: [
          'It was issued by the authority with the strongest motive to have the events forgotten',
          'It is the briefest of the three and provides no dates whatsoever',
          'It was written by the commander who led the attack on Graven',
          'It survived in the archive only in a badly damaged state'],
          answer: 0, explanation: 'A proclamation designed to secure peace, which also withholds names and forbids dispute, has every reason to simplify.' },
      ] },
    },
  },

  ex_vale: {
    'A1-A2': {
      narrativeFrame: 'Chancellor Vale gives you tea. He does not shout. He explains.',
      instructions: 'Read what Vale says in each question. Choose the best answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'Vale: “Freedom is a nice word. Bread in winter is a nice word too.” What does he mean?', options: [
          'Food is more important than ideas like freedom.',
          'He does not like the word “freedom”.',
          'He will give bread to his friends only.',
          'Freedom and bread are the same thing.'],
          answer: 0, explanation: 'He puts a basic need next to an idea to make the idea sound less important.' },
        { prompt: 'Vale: “The old bells broke once. My new book can never break.” What is he forgetting?', options: [
          'A book that never breaks can still be unfair.',
          'The old bells always worked very well.',
          'The King likes bells more than books.',
          'People cannot read books in the dark.'],
          answer: 0, explanation: 'Strong is not the same as fair.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Chancellor Vale receives you with tea and a map of the kingdom’s grain reserves. He does not threaten. He has no need to.',
      instructions: 'Read each extract from Vale’s argument and choose the most accurate analysis.',
      body: { type: 'mcq', questions: [
        { prompt: '“I am not opposed to truth. I am opposed to truth arriving faster than bread.” What rhetorical move is Vale making?', options: [
          'Recasting his opposition to disclosure as a matter of practical sequencing',
          'Conceding that his register will suppress some inconvenient facts',
          'Arguing that truth and bread are, at bottom, the same kind of need',
          'Promising that disclosure will follow once the harvest is secured'],
          answer: 0, explanation: 'He reframes suppression as mere timing — making his position sound pragmatic rather than hostile.' },
        { prompt: '“The Concordance has failed once; it will fail again. I offer a register that cannot fail.” Which unstated premise does the argument rely on?', options: [
          'That a register immune to failure is, by that fact, a just one',
          'That the Concordance has never once functioned as intended',
          'That the King has already agreed to abandon the bells',
          'That ordinary people prefer paper records to bells'],
          answer: 0, explanation: 'Reliability is silently equated with legitimacy; an infallible register could be infallibly unjust.' },
      ] },
    },
  },

  ex_mara: {
    'A1-A2': {
      narrativeFrame: 'Mara Veyne lives above a bookbinder’s shop, with many boxes of paper. She does not lie. She was waiting for someone to ask.',
      instructions: 'Read what Mara says. Then answer the questions.',
      audio: { title: 'Mara Veyne, above the bindery', lines: [
        { speaker: 'Mara', text: 'Yes. I let the old records come back. I knew the bells could not keep two stories. I wanted the King to ask the people.' },
        { speaker: 'Mara', text: 'I kept about a third of them. Some “I agree” papers that looked real. Some that put people in danger. And some about my friends — I am not proud of that.' },
        { speaker: 'Mara', text: 'Then Corin Dask copied my keys. He let out everything. Even the ones I promised to protect.' },
        { speaker: 'Mara', text: 'And the Chancellor knew. He had a spy in my office. He could stop it, but he did not. A broken Concordance helps his plan.' },
        { speaker: 'Mara', text: 'People say the truth will hurt good people. They are right. But they only say it when the truth is about them.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'Why did Mara keep some records?', options: [
          'To protect some people — and also her friends',
          'Because the rain had damaged them badly',
          'Because the Chancellor told her to keep them',
          'To sell them to Corin Dask later'],
          answer: 0, explanation: 'Real “I agree” papers, dangerous records — “and some about my friends”.' },
        { prompt: 'What does Mara mean in her last sentence?', options: [
          'People worry about the truth most when it is about themselves.',
          'The truth must never hurt anybody.',
          'She does not believe in the truth any more.',
          'Only the Chancellor tells her the truth.'],
          answer: 0, explanation: 'People say “the truth hurts” mainly when it is their truth.' },
      ] },
    },
    C1: {
      narrativeFrame: 'Mara Veyne occupies two rooms above a bindery in the Lower Quarter, walled in by boxes of paper. She does not dissemble. She has, if anything, been waiting for someone to ask.',
      instructions: 'Read Mara’s account and answer the questions.',
      audio: { title: 'Mara Veyne, above the bindery', lines: [
        { speaker: 'Mara', text: 'Yes, I released them. I knew perfectly well what the bells would make of two versions of the same night. I gambled that the shock would compel the King to consult the people concerned.' },
        { speaker: 'Mara', text: 'I withheld roughly a third — consents that struck me as genuine, records that would have put people in harm’s way, and, I won’t pretend otherwise, a handful that would have embarrassed my own allies.' },
        { speaker: 'Mara', text: 'Then Corin Dask had my keys copied and released the remainder. All of it — including what I had given my word to protect.' },
        { speaker: 'Mara', text: 'And the Chancellor knew. He’d had a man in my office for the best part of a year. He could have put a stop to it in an afternoon. He chose not to, because nothing makes the case for his register like a Concordance in pieces.' },
        { speaker: 'Mara', text: 'Everyone assures me the truth will hurt the innocent. They’re quite right. I merely observe that the concern tends to surface when the truth in question is their own.' },
      ] },
      body: { type: 'mcq', questions: [
        { prompt: 'What is notable about the way Mara accounts for the records she withheld?', options: [
          'She volunteers a self-interested motive alongside her principled ones',
          'She insists that every withheld record was withheld for others’ safety',
          'She blames the Chancellor for forcing her to withhold them',
          'She claims the withheld records were too damaged to be read'],
          answer: 0, explanation: '“I won’t pretend otherwise, a handful that would have embarrassed my own allies” — an unprompted admission.' },
        { prompt: 'What is the implicature of Mara’s final sentence?', options: [
          'Her critics’ concern for the innocent is selective and partly self-serving',
          'Innocent people must never be harmed by the release of records',
          'She has come to doubt that the truth was worth releasing at all',
          'The Chancellor is the only person who has been honest with her'],
          answer: 0, explanation: 'She grants the harm is real but suggests the objection is raised mainly in self-defence.' },
      ] },
    },
  },

  ex_kings_draft: {
    'A1-A2': {
      narrativeFrame: 'In the King’s room there is an open drawer. Inside is a page with many crossed-out lines. You know these words.',
      instructions: 'Read the page and the note you carry. Then answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'Who wrote the old note, probably?', options: ['The King, many years ago', 'Old Absalom, last week', 'A soldier at Graven', 'Mara Veyne, in the archive'], answer: 0, explanation: 'The same words, crossed out and written again in the King’s handwriting.' },
        { prompt: 'What does the note tell us about the King today?', options: [
          'Long ago, he was afraid he would become the man he is now.',
          'He always wanted to break the crown.',
          'He forgot everything about the Winter of Silence.',
          'He wants the Final Concordance to fail.'],
          answer: 0, explanation: '“I am afraid of the man I will be then.” He warned against himself.' },
      ] },
    },
    C1: {
      narrativeFrame: 'In the King’s private study a drawer stands open. Inside lies a sheet dense with crossed-out lines. You know those words; you have been carrying them for four days.',
      instructions: 'Compare the draft with the note you carry, and answer.',
      body: { type: 'mcq', questions: [
        { prompt: 'Which detail most strongly establishes when the note was written?', options: [
          'The watermark of the year of the Silence on the draft’s paper',
          'The fact that the draft was found in the King’s own desk',
          'The courier’s claim to have carried the note for many years',
          'The hurried handwriting of the final line of the draft'],
          answer: 0, explanation: 'The watermark dates the paper; the location only shows who kept it.' },
        { prompt: 'What does the existence of the note reveal about the King today?', options: [
          'He once foresaw that he might come to defend what he then regarded as a temporary evil',
          'He has secretly intended all along to destroy the crown at the ceremony',
          'He has entirely forgotten the circumstances of the Winter of Silence',
          'He wants the Final Concordance to fail but cannot say so in public'],
          answer: 0, explanation: '“I may well defend as principle what I am doing today as a regrettable compromise” — he warned against his future self.' },
      ] },
    },
  },

  ex_hall_form: {
    'A1-A2': {
      narrativeFrame: 'Clerk Iris Penn takes only correct forms. “Good grammar shows you mean it,” she says.',
      instructions: 'Complete each sentence with the right form of the word in brackets.',
      body: { type: 'gapfill', items: [
        { before: 'The witness', after: '(live) in Blackhollow now.', answers: ['lives'], hint: 'Present simple, he/she.', explanation: 'He lives — present simple with -s.' },
        { before: 'Twenty-seven years ago he', after: '(see) the fire at Graven.', answers: ['saw'], hint: 'Past simple, irregular verb.', explanation: 'see – saw – seen.' },
        { before: 'Since then, he', after: '(not / be) in the record.', answers: ['has not been', "hasn't been", 'hasn’t been'], hint: 'Present perfect, negative.', explanation: '“Since then” → present perfect: has not been.' },
        { before: 'Tomorrow he', after: '(speak) in the Hall.', answers: ['will speak', 'is going to speak', 'is speaking'], hint: 'Future.', explanation: 'A future plan: will speak / is going to speak.' },
        { before: 'The Hall is', after: '(big) than the chapel.', answers: ['bigger'], hint: 'Comparative.', explanation: 'big → bigger (double the g).' },
      ] },
    },
    C1: {
      narrativeFrame: 'Clerk Iris Penn accepts only forms completed without a single error. “Syntax,” she remarks, “is how the Hall knows you meant precisely what you wrote.”',
      instructions: 'Complete each sentence of the witness form with the correct form of the words in brackets. Several items require inversion or a less common structure.',
      body: { type: 'gapfill', items: [
        { before: 'Not until the records returned', after: '(anyone / question) the official account.', answers: ['did anyone question'], hint: 'Negative adverbial → inversion.', explanation: '“Not until…” at the front triggers auxiliary inversion: did anyone question.' },
        { before: 'Had his testimony not been withdrawn, he', after: '(be) a free man today.', answers: ['would be'], hint: 'Mixed conditional: past condition, present result.', explanation: 'Past condition (had… not been withdrawn) + present result: would be.' },
        { before: '', after: '(remove) from the record, he had no means of proving his marriage.', answers: ['having been removed', 'removed', 'being removed'], hint: 'Passive participle clause.', explanation: 'A participle clause with passive meaning: Having been removed / Removed.' },
        { before: 'The Hall insists that every witness', after: '(be) heard in person.', answers: ['be', 'should be'], hint: 'Mandative subjunctive.', explanation: 'After “insist that”: the base form be (or should be).' },
        { before: 'So grave', after: '(be) the omission that the bells could not reconcile the two accounts.', answers: ['was'], hint: 'So + adjective at the front → inversion.', explanation: '“So grave was the omission that…” — inversion after fronted so + adjective.' },
      ] },
    },
  },

  ex_procedure: {
    'A1-A2': {
      narrativeFrame: 'Master Durn can fix the bells. “But what do we do when two records disagree?” he asks. “Write simple rules.”',
      instructions: 'Write short rules (40+ words) for when two records disagree. Then check them with the list.',
      body: { type: 'open', mode: 'writing', minWords: 40, rubric: WRITING_RUBRIC,
        requirements: ['Write at least four numbered rules.', 'Say who must hear about the problem.', 'Say what happens if someone does not want to be in the record.', 'Use “must”, “can” and “can’t”.'],
        model: '1. The bell must keep both records. 2. We must tell all the people in the records. 3. They can come and speak, but nobody must make them speak. 4. Three bells decide together. 5. If a person does not want to be in the record, we can’t write their name.' },
    },
    C1: {
      narrativeFrame: 'Master Durn and Ilse Marrow can rebuild the bells; what they cannot do is decide how people should use them. “A procedure,” says Durn. “Concise, fair, and robust enough that a clerk can apply it at three in the morning without consulting anyone.”',
      instructions: 'Write a procedure (120+ words) for resolving disputed records, then assess it with the rubric.',
      body: { type: 'open', mode: 'writing', minWords: 120, rubric: WRITING_RUBRIC,
        requirements: [
          'At least five numbered steps, with conditions and exceptions where needed.',
          'Specify who must be notified, who may decide, and how impartiality is secured.',
          'Make provision for those who do not wish to be recorded and for those who cannot be consulted.',
          'Use precise modal and formal language (shall, may, need not, in the event that, provided that).',
        ],
        model: '1. In the event that two records conflict, the local bell shall not choose between them; both shall be retained and marked as disputed. 2. Every person named in either record shall be notified within one month, provided that they can be traced without endangering them. 3. Those notified may testify in person or in writing; no one shall be compelled to testify. 4. A panel of three neighbouring bells — one nominated by each party and one chosen by lot — shall hear the evidence and record its finding together with any dissent. 5. A person who does not wish to be recorded need not appear, and their absence shall not be construed against any party. 6. Where a person cannot be consulted, their record shall remain disputed rather than resolved on their behalf. 7. Any finding may be reopened on the production of new evidence.' },
    },
  },

  ex_king_speak: {
    'A1-A2': {
      narrativeFrame: 'King Edmund holds the crown. “Tell me why I should stop,” he says.',
      instructions: 'Speak (or write) to the King. Then check your answer with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 35, rubric: SPEAKING_RUBRIC,
        requirements: ['Say something good about the peace.', 'Give one fact you found.', 'Say what he should do (“You should…”).', 'Remind him of his old note.'],
        model: 'Your Majesty, your peace saved many people. But the record is not fair. Some people were taken out last spring, not only in the war. You wrote: “Ask who was never asked.” Please do not close the record today. You should listen to the people first.' },
    },
    C1: {
      narrativeFrame: 'King Edmund stands with the crown in his hands. “You talk of truth as though it fed children,” he says. “Give me one reason I should not finish this.”',
      instructions: 'Make your case to the King aloud (or in notes), then assess yourself.',
      body: { type: 'open', mode: 'speaking', minWords: 100, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Acknowledge the legitimacy of his original choice without endorsing its continuation.',
          'Marshal at least two pieces of evidence you have gathered.',
          'Propose a concrete alternative to sealing the record today.',
          'Invoke his own words in a way that appeals to his better judgement rather than shaming him.',
        ],
        model: 'Your Majesty, I don’t doubt that the Silence kept people alive; had you chosen otherwise, the war might never have ended. But a measure taken to end a war has since been put to quite different uses. Exclusion orders were still being issued last spring, under a signature that is not yours, and some of the consents attached to them were plainly written by the same hand as the orders. You once wrote that before anyone is asked to forget, someone should ask what was removed, who agreed, and who was never consulted. Those questions remain unanswered. I would ask you not to seal the record today, but to let the Hall hear those it concerns first. The man who wrote that note was right — and he is still here to be listened to.' },
    },
  },

  ex_testimony: {
    'A1-A2': {
      narrativeFrame: 'You stand where witnesses stand. The bells, the King and everybody you met can hear you.',
      instructions: 'Give your testimony (speak or write). Then check it with the list.',
      body: { type: 'open', mode: 'speaking', minWords: 35, rubric: SPEAKING_RUBRIC,
        requirements: ['Say who you are speaking for.', 'Say two things you saw or read.', 'Say “I saw…” for facts and “I think…” for ideas.', 'Use the past simple correctly.'],
        model: 'I am speaking for Thomas Reed from Blackhollow. He cannot be here. I read the grain book in the archive. It said 212 people lived in Graven. I saw Thomas’s marriage in the chapel book, but it was fading. I think the official record is wrong.' },
    },
    C1: {
      narrativeFrame: 'You stand where witnesses stand. Whatever you say will be heard by the bells, by the King, and by everyone you have met on the road here.',
      instructions: 'Give testimony aloud (or in notes): what you saw, read or were told, and on whose behalf. Then assess yourself.',
      body: { type: 'open', mode: 'speaking', minWords: 100, rubric: SPEAKING_RUBRIC,
        requirements: [
          'Establish clearly in what capacity you speak.',
          'Present at least two specific pieces of evidence, with their sources.',
          'Calibrate your certainty explicitly (I can state…, I have reason to believe…, I cannot confirm…).',
          'Handle narrative tenses precisely, including the past perfect and at least one participle clause.',
        ],
        model: 'I speak on behalf of Thomas Reed of Blackhollow, who is unable to be present. Twenty-seven years ago he testified that Graven was inhabited when it was attacked; that testimony had been withdrawn “in the interests of the peace”, and it returned only three weeks ago. I can state that the grain register in the Royal Archive records supplies issued for more than two hundred residents in the weeks preceding the fire, every entry written in the same clerk’s hand. Having read the envoys’ letter, I have reason to believe the attack was not ordered by the Crown. I cannot confirm who signed the later exclusion orders, but I can confirm that the signature is not the King’s.' },
    },
  },
};
