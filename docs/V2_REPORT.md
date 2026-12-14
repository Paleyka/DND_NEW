# Version 2.0 — development report

This report says what was **done**, what is **partial**, and what was **not done**.
Each claim about testing names the exact check that was run.

## 1. Assets

| Asset | Source | Status |
|---|---|---|
| 6 playable portraits (ranger, bard, knight, moon-rogue, star-scholar, cartographer) | supplied by the user | integrated as `public/assets/characters/*.webp` (600×800) |
| 75 NPC portraits | supplied as **one contact sheet** | cropped automatically by me into `public/assets/npcs/*.webp`; listed in `public/assets/manifest.json` |
| 72 items + 4 backpacks | supplied as **two contact sheets** | cropped automatically by me into `public/assets/items/*.webp` |

**Blocker (documented, not hidden):** the spec mentions asset archives with a `manifest.json`, but none were attached.
- The sheets were cut by script. NPC crops are small (about 80–121 × 94–109 px).
- They look acceptable at the 56–112 px sizes used in the game, but they are not print quality.
- Supplying the original single files would raise the quality with no code change: keep the same file names in `public/assets/npcs/` and `public/assets/items/`.

Other asset notes:
- All 75 NPC portraits are in the registry, but only **20** NPCs appear in the story. The other 55 are available for future content.
- One item, `bell_tongue` (a story object), has no sheet art and uses the old drawn icon.
- Existing portraits were kept. The 6 v1 characters were replaced by the 6 supplied portraits, because the user supplied them for that purpose.

## 2. Done

### Inventory (`src/engine/inventory.ts`, `src/components/character/Inventory.tsx`)
- 5 equipment slots: weapon, armour, 2 accessories, backpack.
- Capacity is 10 slots plus the backpack's slots.
- Stacking: potions and scrolls stack up to 9; each stack uses one slot.
- Worn gear and quest items use no pack slots.
- When the pack is full, items go to a **stash**. Nothing is ever silently deleted.
- Quest items cannot be sold or stashed.
- Filters, sorting, a detail pane with Use, Equip, Unequip, Stash and Sell, and a capacity bar.

### Merchants and crafting
- Two shops: Odo, who leaves at hour 66, and Bryony.
- Stock limits; selling pays half the price.
- 11 crafting recipes at a workbench. Each needs a short word-building round to finish.

### Item effects
- Passives (ability bonuses, AC, max HP/MP, replays, timer bonus, travel time, route insight, immunities) feed the same check breakdown the player sees.
- Once-per-chapter relics: the Die of Destiny gives advantage; the Dice of the Trickster gives a reroll.
- Cure, condition, revive, hint and reroll items.
- Weapons now change attack bonus and damage dice in combat.

### Loot (`src/engine/loot.ts`)
Drop chances by rarity, in percent:

| Source | Common | Uncommon | Rare | Epic | Legendary |
|---|---|---|---|---|---|
| ordinary | 50 | 30 | 14 | 5 | 1 |
| hidden | 30 | 40 | 22 | 7 | 1 |
| elite | 25 | 35 | 28 | 10 | 2 |
| perfect | 20 | 40 | 30 | 9 | 1 |
| secret | 10 | 35 | 40 | 12 | 3 |
| boss | 0 | 40 | 40 | 17 | 3 |
| final | 0 | 0 | 60 | 35 | 5 |

- Each reward has an idempotency key, so replaying a scene cannot farm it.
- No duplicate gear or relics.
- Perfect-clear loot only on a first, unassisted attempt.
- A loot window shows the item, its rarity and the chance it had.

### 15 mini-games (`src/engine/minigames.ts`, `src/components/minigames/Minigames.tsx`)
- The 15 games: crossword, word search, scramble, connections, word ladder, cryptogram, sentence builder, grammar detective, odd one out, memory, word building, logic grid, story order, mystery (fact, claim or assumption), listening.
- Each has its own validator, hints, an optional timer, combo, perfect clear, a hidden objective, and more than one accepted answer where that makes sense.
- Results go through the same pipeline as other tasks: result, then performance bonus, then the d20.
- Help comes in three forms: MP hints (the cost is set by the teacher), scrolls, and companion help. Any help marks the result as *assisted*.
- A1–A2 players get one automatic reveal that does not count as assisted.

### Outcome tiers (`tierOf` in `src/engine/checks.ts`)
Success is still exactly *total ≥ DC*; the core d20 rules are unchanged. Tiers only choose a narrative branch, only on nodes that define them, and never on saving throws.

| Tier | Rule |
|---|---|
| critical | success AND (natural 20 OR total ≥ DC+5) |
| complication | failure AND (natural 1 OR total ≤ DC−8) — checked before *partial* |
| partial | failure AND total ≥ DC−3 |
| failure | any other failure |

### World
**Clock**
- The clock counts in-game hours. It is separate from real time.
- The game starts at Day 1, 18:00. The deadline is Day 4, 22:00.
- Phases: dawn, day, dusk, night. The clock is shown in the top bar.

**Routes**
- Routes show hours and risk. Hidden notes appear when the player has knowledge or a map.

**Encounters**
- Encounter tables are weighted, with cooldowns and once-only entries.
- The teacher sets the frequency, from 0 to ×2.

**Persistent state**
- NPC memory and hidden faction reputation; players only see words describing it.
- 7 rumours, 5 revelations with foreshadowing, and mysteries.
- Timed events: Odo leaves; Ilsa is arrested unless warned.

**Story choices**
- The city gate has 6 routes in: audience, evidence, postern, tunnel, candles, climb.
- The archive has 7 approaches.
- 7 endings, including 1 secret (`freely_given`) and an ambiguous one (`quiet_hour`). Conditional epilogues follow for 6 characters or groups.

### Journal
- Evidence is split into facts, claims, rumours, contradictions and quotes.
- The player can write hypotheses and mark them open, confirmed or wrong.
- Mysteries and revelations.
- People: portraits, an alias until the person is revealed, and secrets once revealed.
- Factions, shown in words only.

### Teacher tools
- New settings: puzzle timers, encounter rate and hint cost.
- **World state inspector**: clock, reputation numbers, memory, flags, timed events, loot log and stash.
- **Challenge gallery**: preview any challenge with its answer key, or replace its content with JSON. No code is needed; the JSON is validated, and the original can be restored.

### Reports
- Independent and assisted results are shown separately, plus first attempts and puzzles solved.
- CSV export, one row per task, as a copyable text box. Downloads are not available in every host.

### Saves
- The save format is now schema 2. A migration from 1 to 2 fills the new fields and maps old equipped items into slots.

## 3. Partial or not done
- **Playthroughs.** Ten player types were requested; I ran automated playthroughs for **3 characters** (section 4).
  - The bot answers mostly at random, so it tests that the game can always be finished. It does not test good play.
  - The other 3 characters and the 10 specific personas (careful, rushing, hint-heavy and so on) were **not** run as separate scripted personas.
- **Zoom.** Browser zoom at 125% and 150% was *emulated* with the equivalent CSS viewports, 1536×864 and 1280×720. Real browser zoom was not tested.
- **NPC art.** NPC portraits are small crops (see section 1).
- **Map.** The world map shows Lower Ashenmoor as a location. Route lines on the map itself were not redrawn.
- **Haggling.** The `haggleExercise` field exists on shops, but no haggle mini-game is wired in.
- **Bundle size.** The JS bundle is about 690 kB (218 kB gzipped). It was not code-split.

## 4. What was actually tested
- `npx tsc --noEmit`: clean.
- `npx vitest run`: **85 tests pass**. The new tests are in `tests/v2.test.ts`:
  - inventory capacity, stacking, stash, quest protection, buy/sell and crafting;
  - loot tables sum to 100 %, and 100 000 simulated rolls per table fall within ±1 percentage point;
  - no duplicate legendaries, and loot is idempotent;
  - tier thresholds;
  - migration from v1 to v2;
  - clock formatting, encounter rate 0, cooldowns and once-only entries;
  - all 15 mini-games validate, the logic grid has exactly 1 solution, and the word ladder can be solved;
  - teacher overrides are validated;
  - every image path exists on disk;
  - at least 5 endings including a secret one, at least 4 revelations each with foreshadowing, and at least 4 gate routes.
- Playwright layout run (`layout.cjs`) on the built game at 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024 and 390×844, plus emulated zoom at 125% and 150%:
  - screens: title, character select, story, city hub, inventory, people, and crossword/connections previews;
  - checked horizontal overflow and console errors.
  - It found and I fixed three bugs: the top menu was cut off at ≤ 900 px, so Teacher and Settings could not be reached; route notes ran together; the crossword was too wide on a 390 px phone.
  - After the fixes: **no console errors, no page overflow** at any size.
- Playwright playthroughs: see section 4a.

### 4a. Automated playthroughs (Playwright, 1440×900, built game)
The bot picks choices in rotation, fills answers with fixed or random text, clicks puzzle tiles until a submit button is enabled, and accepts every loot window.

| Character | Result | Console or page errors |
|---|---|---|
| Wren Halloway (ranger) | reached **The Hollow Bargain** ending | none |
| Rowan Merriweather (envoy) | reached **The Shattered Crown** ending | none |
| Garrick Thorne (warden) | reached **The Second Hollow King** ending | none |

On the way the bots went through:
- combat, a fall and rescue, a mini-game round (memory, crossword and others), loot windows, the city hub with route times, and a scene with portraits of other characters present.

An earlier run stopped at the grammar detective puzzle. That was a limit of the bot, not of the game: each line needs either "No error" or a correction. After the bot was taught to pick "No error", all three runs finished.

**Not covered by automation:** the secret ending, the ambiguous ending and the "Bells" ending. Each needs a specific set of choices. They are covered by the content tests, which check that every ending node can be reached in the story graph; no bot plays through to them.
