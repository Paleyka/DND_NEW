import type { ConditionDef } from '../engine/checks';

export const CONDITIONS: Record<string, ConditionDef> = Object.fromEntries(([
  { id: 'whisper_touched', name: 'Whisper-touched', description: 'The forest voice still murmurs in your ears. Disadvantage on Listening checks until a long rest.', disadvantage: ['LIST'], clearsOnLongRest: true },
  { id: 'rootbound', name: 'Rootbound', description: 'Your ankle is bruised and slow. −1 to all checks until a long rest.', penalty: { ability: 'all', value: -1 }, clearsOnLongRest: true },
  { id: 'blotted', name: 'Blotted', description: 'Ink swims in your eyes. Disadvantage on your next Reading check.', disadvantage: ['READ'], consumedOnCheck: true, clearsOnLongRest: true },
  { id: 'gate_curse', name: 'Curse of the Sealed Gate', description: 'Your sentences feel heavy and wrong. −2 to Grammar checks until a long rest.', penalty: { ability: 'GRM', value: -2 }, clearsOnLongRest: true },
  { id: 'shaken', name: 'Shaken', description: 'A bad moment you cannot forget. −1 to your next check.', penalty: { ability: 'all', value: -1 }, consumedOnCheck: true, clearsOnLongRest: true },
  { id: 'insight', name: 'Flash of Insight', description: 'Everything is suddenly clear. Advantage on your next check.', advantage: 'all', consumedOnCheck: true, beneficial: true },
  { id: 'focused', name: 'Focused', description: 'The world is quiet. +2 to your next Listening or Understanding check.', bonus: { abilities: ['LIST', 'UND'], value: 2 }, consumedOnCheck: true, beneficial: true },
  { id: 'fluent', name: 'Fluent', description: 'Words come easily. +2 to your next Speaking or Writing check.', bonus: { abilities: ['SPK', 'WRT'], value: 2 }, consumedOnCheck: true, beneficial: true },
  { id: 'precise', name: 'Precise', description: 'Every edge is sharp. +2 to your next Grammar or Vocabulary check.', bonus: { abilities: ['GRM', 'VOC'], value: 2 }, consumedOnCheck: true, beneficial: true },
  { id: 'warded', name: 'Warded', description: '+2 to your next saving throw.', bonus: { abilities: 'all', value: 2, savesOnly: true }, consumedOnCheck: true, beneficial: true },
  { id: 'protected', name: 'Protected', description: '+2 AC in combat until the fight ends.', beneficial: true, clearsOnLongRest: true },
  { id: 'hurried', name: 'Hurried', description: 'You came too fast and saw too little. −1 to your next Inference check.', penalty: { ability: 'INF', value: -1 }, consumedOnCheck: true, clearsOnLongRest: true },
  { id: 'unprepared', name: 'Unprepared', description: 'You left in a hurry, in the dark. Disadvantage on your next Understanding check.', disadvantage: ['UND'], consumedOnCheck: true, clearsOnLongRest: true },
] as ConditionDef[]).map((c) => [c.id, c]));
