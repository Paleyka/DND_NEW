import type { ExerciseDef } from '../../../types';

/**
 * The workbench word machine used by crafting (not placed in the story). Each recipe takes a slice of
 * these items. Three genuine level versions with separate word banks; crafting is practice only.
 */
export const MG_CRAFT: ExerciseDef = {
  id: 'mg_craft', title: 'Workbench', setting: 'workbench', ability: 'VOC', skillTags: ['prefixes and suffixes', 'word formation'],
  narrativeFrame: 'The workbench only accepts materials labelled with exactly the right word.',
  instructions: 'Choose a prefix (or none) and a suffix (or none) so that the word fits the sentence.',
  body: { type: 'wordbuild', items: [
    { sentence: 'Test the ______ of the metal before you shape it.', root: 'hard', prefixes: ['un', 'over'], suffixes: ['ness', 'en', 'ly'], answers: ['hardness'], explanation: 'hard + -ness: the quality of being hard.' },
    { sentence: 'Use the stone to ______ the blade.', root: 'sharp', prefixes: ['un', 're'], suffixes: ['en', 'ness', 'ly'], answers: ['sharpen'], explanation: 'sharp + -en: to make sharp.' },
    { sentence: 'This alloy is almost ______; even a hammer will not crack it.', root: 'break', prefixes: ['un', 're'], suffixes: ['able', 'er', 'age'], answers: ['unbreakable'], explanation: 'un- + break + -able.' },
    { sentence: 'Add an iron band to ______ the frame.', root: 'strength', prefixes: ['un', 're'], suffixes: ['en', 'less', 'ful'], answers: ['strengthen'], explanation: 'strength + -en: to make stronger.' },
    { sentence: 'A small charge, but a surprisingly ______ one.', root: 'power', prefixes: ['em', 'over'], suffixes: ['ful', 'less', 'ed'], answers: ['powerful'], explanation: 'power + -ful.' },
    { sentence: 'Keep the case: it is ______.', root: 'use', prefixes: ['re', 'mis', 'dis'], suffixes: ['able', 'ful', 'less'], answers: ['reusable'], explanation: 're- + use + -able (the e drops).' },
    { sentence: 'Wear ______ gloves when you handle the acid.', root: 'protect', prefixes: ['un', 'over'], suffixes: ['ive', 'ion', 'or'], answers: ['protective'], explanation: 'protect + -ive (adjective).' },
    { sentence: 'Heated too long, the wax becomes ______.', root: 'shape', prefixes: ['re', 'mis'], suffixes: ['less', 'ly', 'ful'], answers: ['shapeless'], explanation: 'shape + -less: without a shape.' },
  ] },
  variants: {
    'A1-A2': {
      narrativeFrame: 'The workbench only takes materials with the right word on the label.',
      instructions: 'Choose a beginning (or none) and an ending (or none) so that the word fits the sentence.',
      body: { type: 'wordbuild', items: [
        { sentence: 'A rope is very ______ on a long journey.', root: 'use', prefixes: ['re', 'mis'], suffixes: ['ful', 'less', 'er'], answers: ['useful'], explanation: 'use + -ful = it helps you.' },
        { sentence: 'Wool is ______ than metal.', root: 'soft', prefixes: ['un', 're'], suffixes: ['er', 'ly', 'ness'], answers: ['softer'], explanation: 'soft + -er: more soft.' },
        { sentence: 'The lantern helps you in the ______.', root: 'dark', prefixes: ['un', 're'], suffixes: ['ness', 'er', 'ly'], answers: ['darkness'], explanation: 'dark + -ness: a noun.' },
        { sentence: 'This old ladder is ______. Do not climb it.', root: 'safe', prefixes: ['un', 'dis'], suffixes: ['ly', 'ty', 'er'], answers: ['unsafe'], explanation: 'un- + safe: not safe.' },
        { sentence: 'The box is broken. We must ______ it.', root: 'build', prefixes: ['re', 'un'], suffixes: ['er', 'ing', 'ed'], answers: ['rebuild'], explanation: 're- + build: build again.' },
        { sentence: 'Do not worry. The medicine is ______.', root: 'pain', prefixes: ['un', 're'], suffixes: ['less', 'ful', 'ed'], answers: ['painless'], explanation: 'pain + -less: no pain.' },
        { sentence: 'The new scarf is red, blue and green. It is very ______.', root: 'colour', prefixes: ['dis', 're'], suffixes: ['ful', 'less', 'ing'], answers: ['colourful'], explanation: 'colour + -ful: with many colours.' },
        { sentence: 'Pour the water ______, or it will spill.', root: 'slow', prefixes: ['un', 're'], suffixes: ['ly', 'er', 'ness'], answers: ['slowly'], explanation: 'slow + -ly: how you pour.' },
      ] },
    },
    C1: {
      narrativeFrame: 'The workbench accepts nothing that is not labelled with exactly the right word — a fastidiousness Fenn regards as its only virtue.',
      instructions: 'Combine a prefix (or none), the root and a suffix (or none) to produce the word the sentence requires.',
      body: { type: 'wordbuild', items: [
        { sentence: 'Once the alloy has set, the process is ______.', root: 'reverse', prefixes: ['ir', 'un', 'non'], suffixes: ['ible', 'al', 'ed'], answers: ['irreversible'], explanation: 'ir- + reverse + -ible (the e drops).' },
        { sentence: 'Seal the flask with wax so that it is ______ to damp.', root: 'permeable', prefixes: ['im', 'un', 'in'], suffixes: ['ness', 'ly'], answers: ['impermeable'], explanation: 'im- + permeable: not letting liquid through.' },
        { sentence: 'Hang a lead weight on the other arm to ______ the load.', root: 'balance', prefixes: ['counter', 'over', 'im'], suffixes: ['ed', 'er'], answers: ['counterbalance'], explanation: 'counter- + balance: to offset.' },
        { sentence: 'Without a vent, the chamber risks ______.', root: 'heat', prefixes: ['over', 'pre', 're'], suffixes: ['ing', 'ed', 'er'], answers: ['overheating'], explanation: 'over- + heat + -ing.' },
        { sentence: 'No casing is truly ______, whatever the merchant claims.', root: 'destruct', prefixes: ['in', 'non', 'un'], suffixes: ['ible', 'ion', 'ive'], answers: ['indestructible'], explanation: 'in- + destruct + -ible.' },
        { sentence: 'A single loose spring can cause a ______ in the whole mechanism.', root: 'function', prefixes: ['mal', 'dis', 'mis'], suffixes: ['al', 'ing'], answers: ['malfunction'], explanation: 'mal- (badly) + function.' },
        { sentence: 'After every repair, ______ the dial against the master gauge.', root: 'calibrate', prefixes: ['re', 'mis', 'de'], suffixes: ['ion', 'or'], answers: ['recalibrate'], explanation: 're- + calibrate.' },
        { sentence: 'Wrap the handle in felt for ______ against the heat.', root: 'insulate', prefixes: ['un', 're'], suffixes: ['ion', 'or', 'ed'], answers: ['insulation'], explanation: 'insulate + -ion (the e drops).' },
      ] },
    },
  },
};
