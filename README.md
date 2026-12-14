# The Curse of the Hollow Crown — an English Language Adventure

A browser-based fantasy role-playing game for English learners. Players read, listen, infer, write and speak their way through a five-chapter adventure. Their English answers give them a bonus before d20 rolls. The dice decide what happens in the story, but they never decide whether the English was right.

It is an original game inspired by classic tabletop d20 games. It is **not affiliated with or endorsed by Dungeons & Dragons or Wizards of the Coast**, and all names, places and lore are original.

## Running it

```bash
npm install
npm run dev          # local development server
npm test             # unit and content tests (vitest)
npm run build        # typecheck + multi-file build in dist/
npm run build:single # one self-contained HTML file in dist-single/index.html
```

Node 20 or newer is recommended.

## Status of this version (v2.1 work in progress)

- **Chapter I (Blackhollow) is fully rewritten:** an explorable village hub with 11 places, several approaches to every problem, side quests, all 15 mini-game formats, and eight ways to leave the village.
- **Chapters II–V are stubs.** After Chapter I you pick a road and the preview ends. Their exercises and mini-games are already written (`ex_later.ts`, `mg_later.ts`), but the scenes are not.
- The previous v2 chapters are kept for reference in `docs/archive_v2_content/` and are not part of the build.
- The tests in `tests/legacy/` were written for the old chapters. They are excluded from `npm test` and the type check until they are rewritten for the new story. The answer-scoring tests use a frozen copy of the old exercise bank (`tests/fixtures/legacy_exercises.ts`).

## Deploying to GitHub Pages

The repository includes `.github/workflows/deploy.yml`. On every push to `main` it installs dependencies, runs the type check and tests, builds `dist/`, and publishes it to GitHub Pages.

1. Create an empty repository on GitHub (no README, no licence) and push this one:
   ```bash
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. In the repository on GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Wait for the **Deploy to GitHub Pages** workflow to finish (the **Actions** tab). The game will be at `https://<you>.github.io/<repo>/`.

The build uses relative paths (`base: './'`), so it works under any repository name without changes.

### Background music

The game streams `public/assets/audio/bgm.mp3` in a loop under the scene, quietly, through the **Music** volume slider. It is lowered automatically during listening tasks. If the file is missing, the game falls back to its built-in synthesised drone.

The current track is *Melancholic Orchestral Worldbuilding Music Compilation — The Misty Mountain*, published on YouTube marked "No Copyright" (about 18 minutes, opening with "The Silent Reverie"). It was extracted from the video, loudness-normalised and encoded at 80 kbps (≈11 MB). If the channel asks for a credit, add it here and in the game. To use different music, replace the file: any MP3 at that path is used the same way. Only commit music you have the right to publish, because GitHub Pages sites are public.

## What is in the game

- **Core check:** `d20 + ability modifier + proficiency + language performance bonus + items + situational`, compared with the DC.
  - The full breakdown and the exact chance of success are shown before every ordinary roll, including the chance with advantage or disadvantage.
- **Eight language abilities:** READ, LIST, INF, VOC, GRM, UND, WRT and SPK. Modifier = floor((score − 10) / 2).
- **House rules:**
  - On ordinary checks and saves, a natural 20 or 1 only adds narrative effects.
  - On attack rolls, a natural 20 always hits and doubles the damage dice, and a natural 1 always misses.
  - Advantage and disadvantage cancel each other and never stack.
  - Inspiration rerolls the kept die, up to a maximum of 3.
  - There is at most one recovery challenge per encounter.
- **Exercises:** multiple choice, gap fill, ordering, matching, error correction, and open writing or speaking tasks.
  - Open tasks are never auto-graded. Players either self-assess (provisional, with the bonus capped at +2) or wait for teacher assessment.
  - Text typed for a speaking task is reported as a written response.
- **Combat** with Attack, Spell, Defend, Item, Persuade, Investigate and Escape. Every action uses a short language challenge, and enemies telegraph their big attacks.
- **Progression and supporting systems:**
  - HP, MP, XP, levels, gold, inventory with rarities, and a spellbook.
  - Conditions, short and long rests.
  - World map with side trips.
  - Journal with quests, clues, contradictions, documents, people, decisions and notes.
- **Five chapters and five endings.**
  - Failure always moves the story forward. If you fall at 0 HP you are rescued to the last checkpoint and keep your learning.
  - After a second defeat by the same foe, the story continues along that fight's "lose" path.
- **Teacher and Game Master panel:**
  - Settings: CEFR level, DC offset, bonus table, hints, glossary, combat on or off, transcripts, replay limit, answer keys, and how open tasks are assessed.
  - Rubric assessment of open tasks.
  - Manual checks and saving throws; awards; resolving or resetting an encounter; jumping to a chapter.
  - Character editor and JSON character import.
  - Every change is logged.
  - The optional PIN is a local convenience only. It is **not** secure authentication.
- **Reports:** a separate adventure report and language report. Language figures come only from answers and never from dice.
- **Saving:** autosave, manual save, and JSON export/import. Imports are validated and migrated between schema versions, and reward keys stop the same reward being claimed twice.
- **Accessibility:**
  - Text size, reduced motion, and skippable dice animations.
  - An unlimited-replays override for listening.
  - Keyboard focus styles, 44px touch targets, and a mobile layout with tabs at 400px wide.
- **Audio:**
  - Background music is an optional recording (`public/assets/audio/bgm.mp3`, see *Background music* below) with a synthesised fallback. Everyday sound effects (page turns, doors, coins, items, gear, footsteps, the journal) are recordings from Kenney's **RPG Audio** pack (CC0, kenney.nl) in `public/assets/sfx`. Dice, bells and ambience are synthesised in the browser with Web Audio, and every recorded effect falls back to a synthesised one if its file is missing. Sound is on by default, but nothing plays before the first click or key press.
  - Dialogue uses the browser's speech synthesis, labelled as a synthetic voice.
  - Background audio is lowered during listening tasks, and each kind of sound has its own volume control.

## New in version 2.0

See [docs/V2_REPORT.md](docs/V2_REPORT.md) for the full report: what is done, what is partial, and what was tested.

- **Art:** six illustrated playable characters, 20 illustrated NPCs in the story (75 in the registry), and 76 illustrated items.
- **Inventory:** equipment slots, capacity, stacking, a stash (nothing is ever silently deleted), shops, crafting, and loot tables with documented odds.
- **Puzzles:** 15 mini-game types. Each has its own validation, hints, an optional timer and a hidden objective.
- **Checks:** graded outcomes (critical, partial, complication). The d20 rule for success is unchanged.
- **World:** a world clock with a deadline; routes with time and risk; contextual encounters; faction reputation shown only in words; NPC memory; revelations.
- **Story:** a city hub, six ways through the castle gate, seven endings (one secret), and conditional epilogues.
- **Journal:** facts, claims and rumours kept apart; your own hypotheses; a people page with portraits.
- **Teacher panel:** a world-state inspector, a challenge gallery that replaces exercises without code, timers, encounter rate and hint cost.
- **Reports:** assisted and independent work shown separately, with CSV export.

## Placeholders still in use

- **Characters:** the six playable portraits were supplied by the project owner. NPC and item art was cropped automatically from the supplied contact sheets, so the NPC crops are small; see the V2 report. Custom characters without art still get a labelled placeholder ([docs/ADDING_CHARACTERS.md](docs/ADDING_CHARACTERS.md)).
- **Scene illustrations:** these are still procedural SVG "paintings" drawn in code, not hand-painted art. Production images can be dropped in; `SceneArt` accepts an `image` prop, and `Portrait` accepts `src`.
- **Audio:** the voices, ambience and fallback music are synthetic stand-ins. `public/assets/*` is reserved for real files.

## Project layout

```
src/engine      pure, tested rules: dice, probability, checks, state, evaluation, combat, save
src/content     items, spells, enemies, conditions, characters, quick-question pools, adventures
src/stores      zustand game store (actions, persistence)
src/components  UI: scenes, dice, exercises, combat, journal, map, character panels
src/app         screens: title, select, game, reports, teacher, settings
tests           probability, dice, checks, evaluation/save, Chapter I content integrity (tests/legacy: old chapters, not run)
docs            authoring guides, v2 report, archived v2 chapters, Chapter I screenshots
.github         GitHub Pages deploy workflow
```
