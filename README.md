# Imposter! 🕵️

A premium, family-friendly **pass-the-device imposter word game** with a full **English / नेपाली** interface. Everyone gets the same secret word - except the imposters. Give clues, sniff out the fakes, and don't let them steal the word.

Built as a mobile-first React + TypeScript app. No account, no server, no internet needed after loading. One phone or tablet is enough for 3–20 players.

---

## Quick start

Requirements: **Node.js 20.19+** (22.12+ recommended) and npm.

```bash
# from this folder
./start.sh        # installs deps if needed, starts the app on http://127.0.0.1:5173
./stop.sh         # stops it again
```

Or use npm directly:

```bash
npm install
npm run dev       # http://127.0.0.1:5173
```

Other commands:

```bash
npm test          # run the engine test suite
npm run typecheck # TypeScript, no emit
npm run build     # typecheck + production build into dist/
npm run preview   # serve the production build
```

`start.sh` accepts `PORT=8080 ./start.sh` to change the port. `stop.sh` only kills the process recorded in `.dev.pid` and only if it looks like the Vite dev server - it never touches unrelated processes.

---

## How to play

1. **Gather 3–20 players** around one device and add their names.
2. **Choose the word world** - specific categories, a random category, or a random group. Set difficulty and imposter count.
3. **Pass the device.** Each player taps their card, reads their role privately, then hides it and passes on. Crew see the secret word. Imposters see a hint (or nothing).
4. **Give clues** around the circle - one short clue about the secret word, without saying it.
5. **Vote** openly or by secret ballot. The most-voted player is eliminated and their role is revealed.
6. **Keep going** until the crew removes every imposter, or the imposters reach parity, survive the vote, or steal the word with a final guess.

### Win conditions

- **Crew wins** when every imposter has been eliminated.
- **Imposters win** when the number of living imposters is at least the number of living crew, or when a caught imposter guesses the secret word correctly.
- **One-round mode** skips elimination: after one clue round and one vote, all roles are revealed and the crew wins if the vote identified an imposter (or every imposter, when multi-pick voting is on).

### Nice defaults

- 5 players, 1 imposter, category hint, easy words, open voting, elimination mode, final guess on, 1 clue per player.
- Everything is adjustable in the four setup steps: **Players → Categories → Rules → Review**.

---

## Features

**Game setup**
- 3–20 named players, add/remove/rename, shuffle order, duplicate-name validation.
- 1–N imposters or a random count, always capped so the crew starts with a majority. Balanced count recommended automatically.
- 35 built-in categories across 7 groups + unlimited custom categories.
- Category modes: from selected categories, fully random, or random group. Select all / clear / random picks / surprise me.
- Easy / Normal / Mixed word difficulty.
- Hint modes: none, category, vague (first letter + length), or random. Optional harmless group hint during discussion.
- Starting player: random, host picks, first in list, rotate each round, or random non-imposter. Normal / reverse / shuffled play order.
- 1, 2 or unlimited clue rounds, optional per-turn countdown timer that starts automatically for every player and can auto-advance the turn (with pause/reset/skip controls).
- Open or secret voting; one pick, one pick per imposter, or any number; optional self-voting.
- Elimination or single-round mode; optional final guess; optional persistent scoring.
- **Randomize All** preview, then start with that exact configuration.

**During the game**
- 3D flip cards, one player at a time, in a shuffled handout order that is independent from the clue-giving order, with role content removed from the DOM the moment it is hidden.
- Restart the role handout before the discussion begins.
- Turn order strip, current player, previous/next, clue-round tracking, timer with start/pause/reset/skip.
- Open vote tally or private ballots with no running totals; explicit tie handling (revote, host decision, or a visibly requested random draw).
- Imposter final guess with normalized, case-insensitive comparison.
- Round results, final results with all roles, secret word, voting history, and replay actions.
- Persistent scoreboard (points, games, wins, imposter stints, imposter wins), configurable point values, reset controls.

**Polish**
- English / नेपाली language toggle on every screen (and in Settings). Every screen, category name and built-in word has a Nepali label; the final guess accepts either language.
- Custom design system with dark and light themes, gradients, glass cards, animations and confetti (reduced-motion friendly).
- Generated sound effects and optional ambient music (WebAudio, no asset downloads), haptics where supported.
- Fullscreen mode, tutorial, quick-rules modal, toasts, accessible labels and focus styles.
- Settings, word history (avoids repeats), recent-category avoidance, custom category import/export, and local persistence.

---

## Project structure

```
imposter-game/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── start.sh / stop.sh
├── public/robots.txt
└── src/
    ├── main.tsx              # React entry
    ├── App.tsx               # navigation, persistence wiring, game orchestration
    ├── styles.css            # design system + all screens
    ├── data/
    │   ├── categories.ts     # 35 categories / ~900 words
    │   └── nepali.ts         # Nepali category/group/word labels
    ├── i18n/                 # language context, display + validation helpers
    ├── engine/               # pure, UI-free game logic
    │   ├── types.ts          # domain model: phases, settings, state, scores
    │   ├── rng.ts            # seeded RNG, shuffle, pick, rotate
    │   ├── library.ts        # category grouping, difficulty pools
    │   ├── game.ts           # createGame, roles, phases, voting, wins, scoring…
    │   └── engine.test.ts    # 67 Vitest tests
    ├── audio/sfx.ts          # synthesized SFX, ambient music, haptics
    ├── storage/persistence.ts# versioned localStorage helpers + hook
    ├── lib/                  # defaults and small utilities
    ├── components/ui.tsx     # shared UI primitives
    └── screens/              # Home, Setup, Reveal, Discussion, Voting,
                              # FinalGuess, Results, Scoreboard,
                              # CustomCategories, Settings, Tutorial
```

### Architecture notes

- `src/engine` has no React, DOM or storage dependencies. It is a pure state machine with explicit phases: `SETUP → ROLE_DISTRIBUTION → DISCUSSION → VOTING → VOTE_RESULTS → FINAL_GUESS → ROUND_RESULTS → GAME_OVER` (not every game visits every phase).
- Every transition is a guarded function that returns the same state when an action is not valid in the current phase.
- Randomness flows through an injectable `Rng`, so role assignment, category choice, starting player and tie-breaks are deterministic and testable.
- Secret roles live only in the in-memory `GameState`. Presentation components render the current player's card only, and only while flipped. Nothing secret is written to localStorage or logged.
- Settings, custom categories, scores, preferences and word history are stored under versioned `imposter.v1.*` localStorage keys.

### Add words or categories

Edit `src/data/categories.ts`:

```ts
cat('my-category', 'My Category', 'Everyday Life', '🧺', [
  'Basket',
  'Spoon',
  N('Tiffin Carrier'), // N marks a slightly harder word for difficulty pools
]),
```

Words are listed roughly from most to least familiar; the difficulty pools use that order plus the `N()` tags. Data tests enforce at least 25 unique words per category.

Nepali labels live in `src/data/nepali.ts`: `CATEGORY_NE` for category/group names and `WORDS_NE` for word labels (keyed by category id and English word). A completeness test fails if any built-in word is missing a Nepali label; anything untranslated simply falls back to English at runtime.

---

## Testing

Automated: `npm test` runs **67 engine tests** covering:

- word library integrity (≥25 categories, ≥25 unique words each, difficulty pools, group coverage)
- settings validation (min/max players, duplicate/empty names, imposter bounds, empty category pools, manual starter)
- imposter count limits, random counts, configuration previews
- fair randomized role assignment (every player can be an imposter across seeds), exact imposter counts for 3–20 players
- category selection modes, custom/large libraries, recent-category avoidance
- word selection, history avoidance, difficulty filtering, no word leakage in hints or public hints
- starting-player modes, rotation between rounds, play order, skipping eliminated players
- reveal privacy mechanics, clue-round advancement and undo
- open and secret voting, pick limits, self-vote prevention, tie detection and every tie-resolution path
- crew/imp rush elimination outcomes, multiple imposters, final guess correct/incorrect, parity win
- one-round mode outcomes and tie requirements
- score calculations and replay with a fresh word and roles
- guess normalization and invalid phase transitions

Manual browser verification was done for the full flows: setup, role handout (word absent from DOM before flip and after hide), discussion, open vote, imposter final guess, round/final results, play again with a new word, secret ballots with no running totals, one-round results, scoreboard reset, custom category add/edit/import/delete, a game using a custom category, light theme, and a 390 px mobile layout.

---

## Privacy on a shared device

The game protects against accidental peeking: one card at a time, content unmounted on hide, a pass screen before each private step, no role list during distribution, and no secret word in the discussion UI or DOM. The final results deliberately reveal everything.

As with any browser game, someone with access to developer tools could inspect in-memory state. That is out of scope for family play - see the unit tests for the guarantees the engine does provide.

---

## Known limitations & future ideas

- **One shared device.** Online multiplayer is not implemented, but the engine is decoupled from the UI so a network layer could be added around it.
- **No mid-game resume.** A refresh during a game loses it by design - secret roles are never persisted. The app warns before leaving.
- Open voting is a group tally controlled by the host, not individually recorded ballots (secret voting covers that).
- The interface is English or Nepali (full UI, category names and word labels). Nepali labels are a first pass and easy to refine in `src/data/nepali.ts`.
- Custom category import reads word lists, not full category JSON files; export is provided for backup/sharing.
- Background music is a simple generated ambient loop.
- Built-in words are family-friendly and curated, but a family should still skim custom categories they create.
