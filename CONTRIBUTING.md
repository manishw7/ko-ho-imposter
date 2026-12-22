# Contributing to Ko Ho?

Thanks for helping make family game night better! This is a small, friendly project - bug reports, word lists, translations and focused pull requests are all welcome.

## Setup

Requirements: **Node.js 22.22+**, 24.15+ or 26+.

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

## Before opening a pull request

Run all three checks locally:

```bash
npm run typecheck
npm test
npm run build
```

Please keep the test suite green. If you fix a bug, add a test that fails without your fix.

## Project principles

- **The engine stays pure.** `src/engine` must not import React, the DOM or storage. Game rules belong there; presentation belongs in `src/screens`.
- **Secret information is sacred.** Never render another player's role, the secret word on a shared screen, or running secret-ballot totals. Never log roles or the word to the console or storage.
- **The engine is the source of truth.** UI components dispatch engine actions instead of reimplementing rules.
- **Bilingual by default.** Every new user-facing string needs English and Nepali copy (`useLanguage()` / the per-screen `COPY` objects).
- **No new backend or paid service** for this game.

## Adding words or categories

1. Add words in `src/data/categories.ts`.
2. Add the Nepali label in `src/data/nepali.ts` (`WORDS_NE` for words, `CATEGORY_NE` for categories).
3. Keep words family-friendly and familiar; mark trickier ones with `N('word')`.
4. Run `npm test` - the data tests enforce unique words, at least 25 words per category and complete Nepali labels.

## Adding tests

- Engine tests: `src/engine/engine.test.ts` (Vitest, node environment).
- UI tests: next to the component, with `// @vitest-environment jsdom` and Testing Library.

## Commit style

Use [Conventional Commits](https://www.conventionalcommits.org/), for example:

```
fix(timer): cancel pending auto-advance when the turn changes
test(ui): cover role-card privacy
docs: clarify start.sh usage
```

Keep each commit focused on one coherent change.

## Pull request checklist

- [ ] The app builds and typechecks
- [ ] All tests pass
- [ ] New behavior has tests where practical
- [ ] Both languages are covered for new text
- [ ] No secret roles/words are exposed in UI, logs or storage
- [ ] The change is described clearly in the PR

By participating you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
