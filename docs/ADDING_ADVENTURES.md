# Adding or extending adventures

An adventure is plain data, an `Adventure` object (see `src/types/index.ts`), registered in `src/content/index.ts` under `ADVENTURES`. The engine and UI never hard-code story content.

```
src/content/adventures/<id>/
  world.ts       chapters, NPCs, locations (map), quests, clues, documents, endings, glossary
  exercises.ts   language challenges (with optional CEFR variants)
  chapters/ch1.ts …  scene nodes
  index.ts       assembles the Adventure (throws on duplicate node ids)
```

## Scene nodes

```ts
{
  id: 'c2_bridge', chapter: 2, location: 'old_bridge', scene: 'bridge', title: 'The Old Bridge',
  speaker: 'ilsa',                       // optional: dialogue layout with portrait
  text: ['Paragraphs. Wrap glossary words like [[sleepwalker]].'],
  onEnter: { clues: ['bridge_marks'], meet: ['ilsa'] },   // applied once (idempotent)
  // ONE of: choices | next | exercise+check | save | combat | ending
  choices: [
    { id: 'ask', label: 'Ask about the marks', next: 'c2_marks', ability: 'SPK' },
    { id: 'scholar', label: 'Read the carving', when: { tag: 'scholar' }, next: 'c2_carving' },
  ],
  checkpoint: true,                       // rescue point after falling
  rest: 'short',                          // offers a rest here
}
```

### Ability checks

Add `exercise: 'ex_id'` and `check: { ability, dc, label, situational?, advantage?, disadvantage?, nat20?, nat1? }` plus `success` and `failure` outcomes. The flow is:

1. The language challenge runs and its accuracy becomes the performance bonus.
2. The player sees the full breakdown and their chance of success.
3. The player rolls, and the outcome is applied.

**Both outcomes must move the story forward.**

Situational modifiers and advantage sources are written as conditions, for example `{ label: 'You found the key', when: { flag: 'has_key' }, value: 2 }`.

### Saving throws

`save: { ability, dc, recovery: 'ex_id', failCondition: 'shaken', success, failure }`. After a failed save, the player chooses between:

- one recovery challenge, or
- accepting the condition.

### Combat

`combat: { enemy, win, lose?, escape?, parley?, alternative }`.

- `alternative` (exercise + check + outcomes) is used when the teacher turns combat off.
- `alternative.failure` is also the fail-forward path after a second defeat when `lose` is missing.

Enemies live in `src/content/enemies`. They define attack patterns, telegraph lines, weaknesses and quick-question abilities.

### Endings

Add a node with `ending: 'ending_id'` and an `EndingDef` in `world.ts`. Use `variants` for extra paragraphs that depend on flags. Aim for at least three endings.

## Reward rules

- Effects attached to nodes, outcomes and choices get idempotency keys (`node:success`, `node:enter`, `node:choice:id`). Replaying a scene or loading a save never pays out twice.
- XP comes from the story. Language mastery comes only from exercise results.

## Exercises

```ts
ex_id: {
  id: 'ex_id', ability: 'READ', skillTags: ['inference'],
  narrativeFrame: 'Why the character must do this in the story.',
  instructions: 'Plain classroom instructions (revealable).',
  documents: ['doc_letter'], audio?: { title, lines: [{ speaker, text, voiceHint }] },
  body: { type: 'mcq', questions: [{ prompt, options, answer: 1, explanation }] },
  variants: { 'A1-A2': { body: … }, 'C1-C2': { body: … } },   // optional level variants
  vocabulary: ['sleepwalker'],
}
```

Body types:

- `mcq`
- `gapfill` (with accepted alternatives)
- `ordering`
- `matching`
- `error` (find and correct)
- `open` (writing or speaking, with a rubric, requirements, an optional outline and a model answer)

**Difficulty is set by the CEFR variant, not by the DC.** The DC is about how hard the action is in the story.

## Checklist

1. Add the content, then register it in `ADVENTURES`.
2. Run `npm test`. The content tests check that:
   - every `next`, exercise, document, item, enemy and clue reference resolves;
   - every node is reachable;
   - simulated playthroughs where every roll fails still reach an ending.
3. Play through once with each character, and once with combat turned off.
