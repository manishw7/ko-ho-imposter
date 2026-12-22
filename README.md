# Ko Ho? (को हो?)

> **सबैलाई थाहा छ, एक जनालाई छैन!**
>
> _Everyone knows the word... except one!_

A bilingual **English–Nepali**, pass-the-device imposter party game for friends and family. One phone or tablet is enough for **3–20 players**.

[![CI](https://github.com/manishw7/ko-ho-imposter/actions/workflows/ci.yml/badge.svg)](https://github.com/manishw7/ko-ho-imposter/actions/workflows/ci.yml)

No account, no server, no internet needed once loaded.

---

## Overview

Ko Ho? is a social deduction word game built for a single shared device. The phone is passed around for private role cards, then placed in the middle for clues and voting. Most players get the same secret word - a few imposters don't. The crew must describe the word well enough to prove they know it, while the imposters try to blend in, work out the word, and survive the vote.

It is designed for mixed-age family groups: simple words by default, configurable hints, and a complete Nepali translation of the interface and word library. Everything runs locally in the browser.

## How the game works

1. **Set up** - add players, choose a word world and the house rules.
2. **Pass the device** - every player privately flips their card in a shuffled handout order.
3. **Give clues** - one short clue each turn about the secret word, never saying it.
4. **Vote** - openly or by secret ballot. The most-voted player is revealed.
5. **Win** - the crew wins by removing every imposter; the imposters win at parity or by stealing the word with a final guess.

## Features

**Gameplay**
- 3–20 players on one device; one to many imposters with balanced limits enforced.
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
- One role card at a time with a 3D flip.
- Card content is unmounted the moment it is hidden.
- Independent, shuffled handout order so reveal order never hints at clue order.
- No role list, no secret word on shared screens, no running vote totals.
- Abandon-game confirmation and a refresh warning during an active game.

**Polish**
- English / नेपाली toggle on every screen; the final guess accepts either language.
- Dark and light themes, responsive mobile-first layout.
- Synthesized sound effects, optional ambient music, haptics where supported.
- Animated cards, confetti and reduced-motion support.
- Fullscreen mode, tutorial and accessibility-minded markup.

## Screenshots

### Homepage

![Ko Ho? home screen](docs/screenshots/ko-ho-home.png)

### More screens

| Game setup | Private role card | Clues & discussion |
| --- | --- | --- |
| ![Setup](docs/screenshots/setup-categories.jpg) | ![Role reveal](docs/screenshots/reveal-card.jpg) | ![Discussion](docs/screenshots/discussion.jpg) |

| Final results | Home in Nepali |
| --- | --- |
| ![Results](docs/screenshots/game-over.jpg) | ![Nepali home](docs/screenshots/ko-ho-home-nepali.png) |

All screenshots are genuine captures of the running application with generic demo players.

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

- The **engine** owns the rules: phases, roles, turns, voting, ties, elimination, final guesses, win conditions and scores. Every transition is a guarded pure function with injectable randomness, which makes it deterministic and testable.
- The **UI** renders the current phase and dispatches engine actions; it never reimplements game rules.
- Secret roles live only in in-memory `GameState`. Nothing secret is written to storage or logged.

## Project structure

```
ko-ho-imposter/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── start.sh / stop.sh          # background dev server helpers
├── LICENSE                     # MIT
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── CODE_OF_CONDUCT.md
├── CHANGELOG.md
├── THIRD_PARTY_NOTICES.md
├── .github/workflows/ci.yml
├── public/robots.txt
├── docs/screenshots/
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

- **Node.js 22.22+**, 24.15+ or 26+ (LTS versions recommended)
- npm 10+
- Verified on **macOS with Chromium**. The `start.sh`/`stop.sh` scripts target macOS and Linux; Linux, Windows, Firefox and Safari have not been verified yet.

## Installation

```bash
git clone https://github.com/manishw7/ko-ho-imposter.git
cd ko-ho-imposter
npm install
```

## Running the application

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

`start.sh` verifies the Node version and never trusts a stale PID file. `stop.sh` kills only the recorded Vite process.

## Gameplay instructions

### Setup
1. **Players** - add 3–20 names, rename or shuffle them.
2. **Categories** - pick categories, use a random mode, choose difficulty.
3. **Rules** - imposters, hints, starting player, play order, clue rounds, timer, voting style and game mode.
4. **Review** - optionally **Randomize All**, then start.

### Roles
- **Crew** see the secret word.
- **Imposters** see a hint depending on the setting (category, vague, none or random). They never see the word.

### Clues
Each player gives one short clue about the word. Never say the word, part of it, or spell it. The game tracks turns, allows undo and (optionally) runs a per-turn timer that advances automatically.

### Voting
- **Open voting:** the host taps `+` for every raised hand.
- **Secret voting:** each voter privately picks suspects on their own ballot; totals are revealed only at the end.
- Ties are never eliminated silently: choose a revote, a host decision, or an explicit random draw.

### Winning
- **Crew win** when every imposter has been eliminated.
- **Imposters win** when living imposters ≥ living crew, or when a caught imposter guesses the secret word.
- **One-round mode:** after one clue round and one vote, all roles are revealed; the crew wins if the vote successfully identified the imposter(s) under the selected voting rule.

## English and Nepali language support

Use the **EN / नेपाली** toggle on any screen (or in Settings). The choice is saved.

- Every screen, dialog, validation message, category name and built-in word has a Nepali label.
- Imposter hints are localized, and the final guess accepts either the English or Nepali word.
- Default player names follow the interface language without changing names the family typed.
- On first launch, a Nepali browser locale defaults the app to Nepali.

Missing translations fall back to English, so the game never breaks.

## Testing

```bash
npm test           # Vitest suite
npm run typecheck  # TypeScript
npm run build      # production build
```

The suite covers:
- word-library integrity and Nepali label completeness
- settings validation and imposter limits
- fair, exactly-once role assignment and random selection
- starting-player modes, rotation and turn order
- reveal privacy helpers, clue rounds and undo
- open/secret voting, pick limits, self-vote rules, ties and every tie path
- elimination, parity, multiple imposters, final guesses, one-round outcomes
- scoring, replay and invalid phase transitions
- UI component tests: the word only exists in the DOM while a card is flipped, imposter cards never contain it, and language switching updates the UI live

CI runs typecheck, tests and the production build on Node 20 and 22.

## Privacy and local storage

Ko Ho? is local-first:

- No analytics, accounts, network calls or third-party services.
- Stored in localStorage (`imposter.v1.*`): **settings, custom categories, scores, preferences and recent word history**.
- **Never stored:** secret roles, imposter assignments, in-progress ballots or the secret word.
- Game state is memory-only; refreshing during a game discards it (you are warned first).

A shared browser cannot protect against someone deliberately opening developer tools. The goal is preventing accidental peeking during normal family play.

## Customizing categories and word libraries

### In the app
Open **Custom Categories** to add, rename or delete categories, add/remove/edit words, import comma- or newline-separated lists, and export categories as JSON.

### In the source
Edit `src/data/categories.ts`:

```ts
cat('my-category', 'My Category', 'Everyday Life', '🧺', [
  'Basket',
  'Spoon',
  N('Tiffin Carrier'), // N marks a less common word for difficulty pools
]),
```

Add Nepali labels in `src/data/nepali.ts` (`CATEGORY_NE`, `WORDS_NE`). Data tests enforce at least 25 unique words per category and a Nepali label for every built-in word.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Node.js 20.19+ is required` | Upgrade Node (Vite 8 needs 20.19+ or 22.12+). |
| Port 5173 is in use | Stop the other process or run `PORT=8080 ./start.sh`. |
| `./start.sh` says it is already running | Check `.dev.pid` or run `./stop.sh`; stale PID files are ignored safely. |
| Nothing is saved between visits | Browser storage may be disabled (private mode). The game still works in memory. |
| No sound | Tap once in the page first (browser audio policy) and check the sound toggle. |
| Roles vanished after refresh | By design - in-progress games are never persisted. |

## Known limitations

- Single shared device only; no online multiplayer.
- No resume after refresh mid-game, by design.
- Open voting is a host-controlled tally, not individually recorded ballots (secret voting covers that).
- Custom category import reads word lists, not full exported JSON files.
- Nepali translations are a first pass and easy to refine.
- Background music is a simple generated ambient loop.
- Verified on macOS + Chromium only; no Windows, Firefox or Safari verification yet.
- Developer tools can inspect in-memory state - inherent to a local browser game.

## V2 roadmap

- More localized word packs and languages.
- Optional online multiplayer built on the existing engine.
- More voting and discussion variants.
- Import of full category JSON exports.
- Automated browser E2E and accessibility checks in CI.
- Split the largest screen and stylesheet files for easier contribution.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Security reports: [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).

Third-party notices: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
