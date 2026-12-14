# Adding playable characters

The current roster in `src/content/characters/index.ts` contains three **placeholders** (`placeholder: true`). The final characters will replace them.

## Option A: in code (permanent)

Add a `CharacterDef` to `CHARACTERS`:

```ts
{
  id: 'ilse-ravenquill',              // lowercase, hyphens
  name: 'Ilse Ravenquill',
  portrait: 'data:image/webp;base64,…', // or a path such as 'assets/characters/ilse.webp'
  characterClass: 'Archivist',
  biography: 'Two or three sentences.',
  hp: 26, mp: 14, ac: 12,
  abilities: { READ: 15, LIST: 12, INF: 13, VOC: 14, GRM: 12, UND: 12, WRT: 11, SPK: 9 },
  proficiencies: ['READ', 'INF'],     // these get the proficiency bonus (+2 at levels 1–4)
  specialAbilities: [{ name: 'Margin Notes', description: '…' }],
  startingItems: [{ id: 'potion_restoration', qty: 2 }],
  spells: ['word_of_embers', 'eye_of_the_seeker'],
  startingGold: 15, startingInspiration: 1,
  dialogueTags: ['scholar'],          // unlocks choices that use { tag: 'scholar' }
  weaponDie: 6,                       // damage die for attacks
}
```

Remove `placeholder: true` once the character is final. When the `portrait` is missing, the game draws a tinted silhouette (`portraitTint`).

### Balancing guidance

- Ability scores 8–16 at level 1. A total of about 100 across the eight abilities keeps characters comparable.
- 2–3 proficiencies.
- HP 24–32 and AC 11–14. A higher AC should come with lower MP or fewer spells.
- Give every character at least one strong ability and one weak one. Characters should play differently, but none should be locked out of the story: every check has a fail-forward outcome.

### Dialogue tags in use

- `scholar` — document and archive options.
- `envoy` — persuasion options, and starts with trust 1 with three villagers.
- `warden` — protection and endurance options.

## Option B: at runtime (Teacher panel)

Teacher → Characters → **Add a character (JSON)** accepts the same structure as JSON.

- The game checks the id, scores (1–30), HP, AC, proficiencies and item ids.
- The character is stored in this browser's local storage and appears on the character select screen.

## Item and spell ids

See `src/content/items/index.ts` and `src/content/spells/index.ts`.
