# Imposter! 🕵️

A premium, family-friendly **pass-the-device imposter word game** with a full **English / नेपाली** interface.

Everyone gets the same secret word - except the imposters. Give clues, sniff out the fakes, and don't let them steal the word. One phone or tablet is enough for **3–20 players**.

No account, no server, no internet needed once loaded.

---

## Overview

Imposter! is a social deduction party game built for a single shared device. The device is passed around for private role cards, then placed in the middle for the clue and voting phases. It is designed for mixed-age family groups: simple words by default, configurable hints, and a Nepali translation covering the entire interface and word library.

The whole game runs in the browser and saves settings, custom categories, scores and word history locally.

## Features

**Gameplay**
- 3–20 players on one device; one to many imposters (balanced limits enforced).
- 35 built-in word categories across 7 groups, plus unlimited custom categories.
- Category modes: from selected categories, fully random, or random group.
- Easy / Normal / Mixed word difficulty.
- Hint modes: none, category, vague (first letter + length), or random.
- Optional harmless group hint during discussion.
- Configurable starting player, play order, clue rounds and discussion timer.
- Per-turn countdown that starts automatically and can auto-advance to the next player.
- Open voting (host tally) or private secret ballots.
- Elimination mode with final-guess drama, or a fast one-round mode.
- Persistent scoreboard with configurable point values.

**Pass-the-device privacy**
- One role card at a time, with a 3D flip.
- Card content is unmounted the moment it is hidden.
- Independent, shuffled handout order so the reveal order never hints at the clue order.
- No role list, no secret word on shared screens, no running vote totals.
- A confirmation before abandoning an active game and a warning before refreshing.

**Polish**
- English / नेपाली toggle on every screen; the final guess accepts either language.
- Dark and light themes, responsive mobile-first layout.
- Synthesized sound effects, optional ambient music, haptics where supported.
- Generated 3D card animations, confetti and reduced-motion support.
- Fullscreen mode, tutorial and accessibility-minded markup.

## Screenshots

| Home (dark) | Game setup | Private role card |
| --- | --- | --- |
| ![Home screen](docs/screenshots/home-dark.jpg) | ![Setup](docs/screenshots/setup-categories.jpg) | ![Role reveal](docs/screenshots/reveal-card.jpg) |

| Clues & discussion | Final results | Home in Nepali |
| --- | --- | --- |
| ![Discussion](docs/screenshots/discussion.jpg) | ![Results](docs/screenshots/game-over.jpg) | ![Nepali home](docs/screenshots/home-nepali.jpg) |

## Tech stack

- [React 19](https://react.dev/) + TypeScript
- [Vite 8](https://vite.dev/) for development and production builds
- [Vitest](https://vitest.dev/) + Testing Library + jsdom for tests
- Plain CSS design system (no UI framework)
- Browser localStorage for persistence
- WebAudio for synthesized sound (no audio assets)

No backend, database, API keys or external services are required.

## Architecture

```
UI (React screens)
   │
   ├── engine/      pure game state machine (no React, DOM or storage)
   ├── data/        word library + Nepali labels
   ├── i18n/        language context, display helpers, validation messages
   ├── storage/     versioned localStorage persistence
   ├── audio/       synthesized SFX, music and haptics
   └── lib/         defaults and small utilities
```

- The **engine** is the source of truth for rules: phases, roles, turns, voting, ties, elimination, final guesses, win conditions and scores. Every transition is a guarded pure function with injectable randomness, which makes it deterministic and testable.
- The **UI** renders the current phase and dispatches engine actions. It never reimplements game rules.
- Secret roles live only in in-memory `GameState`. Nothing secret is written to storage or logged.

## Project structure

```
imposter-game/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── start.sh / stop.sh          # background dev server helpers
├── public/robots.txt
├── docs/                       # screenshots (when available)
└── src/
    ├── main.tsx                # React entry
    ├── App.tsx                 # navigation, persistence wiring, game orchestration
    ├── styles.css              # design system and screens
    ├── data/
    │   ├── categories.ts       # 35 categories / ~900 words
    │   └── nepali.ts           # Nepali category, group and word labels
    ├── engine/                 # pure, UI-free game logic
    │   ├── types.ts            # domain model
    │   ├── rng.ts              # seeded RNG, shuffle, pick, rotate
    │   ├── library.ts          # grouping and difficulty pools
    │   ├── game.ts             # rules, phases, voting, scoring
    │   └── engine.test.ts
    ├── i18n/                   # language context, display, validation, tests
    ├── storage/persistence.ts  # versioned localStorage helpers
    ├── audio/sfx.ts            # SFX, music, haptics
    ├── lib/                    # defaults and utilities
    ├── components/ui.tsx       # shared primitives
    └── screens/                # Home, Setup, Reveal, Discussion, Voting,
                                # FinalGuess, Results, Scoreboard,
                                # CustomCategories, Settings, Tutorial
```

## Requirements

- **Node.js 20.19+** (or 22.12+) - required by Vite 8
- npm 10+

## Installation

```bash
npm install
```

## Running the project

```bash
npm run dev        # development server on http://127.0.0.1:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

Or use the convenience scripts:

```bash
./start.sh         # install deps if needed, start in the background, print the URL
./stop.sh          # stop only the server recorded in .dev.pid
PORT=8080 ./start.sh
```

`start.sh` and `stop.sh` work on macOS and Linux and never kill unrelated processes.

## How to use the game

1. **Players** - add 3–20 names, rename or shuffle them.
2. **Categories** - select categories, use a random mode, set difficulty.
3. **Rules** - imposters, hints, starting player, play order, clues, timer, voting and game mode.
4. **Review** - optionally **Randomize All**, then start.
5. Each player privately flips their card in the shuffled handout order.
6. Give one clue per turn. The timer (if enabled) runs itself.
7. Vote. Ties are resolved by revote, host decision or an explicit random draw.
8. The crew wins by removing every imposter. Imposters win at parity or with a correct final guess.
9. Results show the word, roles and history; play again with one tap.

## Testing

```bash
npm test           # Vitest suite
npm run typecheck  # TypeScript
npm run build      # production build
```

Coverage includes:
- word-library integrity and Nepali label completeness
- settings validation and imposter limits
- fair, exactly-once role assignment and random selection
- starting-player modes, rotation and turn order
- reveal privacy helpers, clue rounds and undo
- open/secret voting, pick limits, self-vote rules, ties and every tie path
- elimination, parity, multiple imposters, final guesses, one-round outcomes
- scoring, replay and invalid phase transitions
- component tests: the word only exists in the DOM while a card is flipped, imposter cards never contain it, and language switching updates the UI live

Manual end-to-end checks were performed in a real browser for full games, secret ballots, one-round mode, custom categories, both languages, the auto timer and a 390 px mobile layout.

## Customization

### Add words or categories

Edit `src/data/categories.ts`:

```ts
cat('my-category', 'My Category', 'Everyday Life', '🧺', [
  'Basket',
  'Spoon',
  N('Tiffin Carrier'), // N marks a less common word for difficulty pools
]),
```

Nepali labels live in `src/data/nepali.ts` (`CATEGORY_NE`, `WORDS_NE`). A test fails if a built-in word is missing one; anything untranslated falls back to English.

Families can also create categories directly in the app under **Custom Categories** - add, rename, edit, import comma/newline lists, and export as JSON.

## Privacy & security

- Role cards exist only in memory during a game.
- No analytics, accounts, network calls or third-party services.
- Stored locally: settings, custom categories, scores, preferences and recent word history - never secret roles or the secret word.
- A shared browser cannot protect against someone opening developer tools; the goal is preventing accidental peeking during normal family play.

See [SECURITY.md](SECURITY.md) for reporting security issues.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Node.js 20.19+ is required` | Upgrade Node (Vite 8 needs 20.19+ or 22.12+). |
| Port 5173 is in use | Stop the other process or run `PORT=8080 ./start.sh`. |
| `./start.sh` says it is already running | Check `.dev.pid` / run `./stop.sh`; stale PID files are ignored safely. |
| Nothing is saved between visits | Browser storage may be disabled (private mode). The game still works in memory. |
| No sound | Tap once in the page first (browser audio policy), and check the sound toggle. |
| Roles vanished after refresh | By design - in-progress games are never persisted, because secret roles must not be stored. |

## Known limitations

- Single shared device only; no online multiplayer (the engine is UI-agnostic so a network layer could be added).
- No resume after refresh mid-game, by design.
- Open voting is a host-controlled tally, not individually recorded ballots (secret voting covers that).
- Custom category import reads word lists, not full exported JSON files.
- The interface is English or Nepali; word labels for custom content are shown as typed.
- Nepali translations are a first pass and easy to refine in `src/data/nepali.ts` and the per-screen copy.
- Background music is a simple generated ambient loop.
- As with any browser game, developer tools can inspect in-memory state.

## Roadmap

- More localized word packs and languages.
- Optional online multiplayer using the existing engine.
- More voting and discussion variants.
- Import of full category JSON exports.
- Accessibility and performance audits in CI.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, test and style guidelines, and the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

A license has not been selected yet. It will be added before the first public release.
