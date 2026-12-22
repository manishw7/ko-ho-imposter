# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project aims to follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-22

First public release of **Ko Ho? (को हो?)**.

### Added

- Complete pass-the-device imposter game for 3–20 players.
- 35 built-in word categories across 7 groups (~900 words), all with Nepali labels.
- Full English and Nepali interface, including category names, word labels, hints and the final guess (which accepts either language).
- Four-step setup wizard: players, categories, rules and review, with a Randomize All preview.
- Private 3D role reveal, with one card at a time and content removed after hiding.
- Discussion phase with turn order, clue rounds, undo, optional per-turn timer (auto-start and auto-advance) and group hint.
- Open and secret voting, multiple picks, self-vote rules, and explicit tie resolution (revote, host or random).
- Elimination mode with final imposter guesses, parity wins, and one-round mode.
- Round and final results, replay, and a persistent configurable scoreboard.
- Custom categories with add/rename/delete, word editing, list import and JSON export.
- Dark/light themes, synthesized sound effects, ambient music, haptics, fullscreen, tutorial and responsive layouts.
- Local persistence for settings, custom content, scores, preferences and word history.
- `start.sh` / `stop.sh` helper scripts for macOS and Linux.
- 73 automated tests (engine, data integrity, i18n and UI privacy/language components).

### Fixed

- Pending timer auto-advance could skip a player if the host advanced manually during the grace second.
- `eliminatePlayer` could be called with a player who was not the top-voted one.
- The delayed role-reveal sound could play after the card had been hidden and passed on.
- `start.sh` could mistake a reused PID for a running dev server; it now verifies the process and Node version.

### Notes

- Released under the MIT License.
- Development requires Node.js 22.22+, 24.15+ or 26+ (jsdom 31 no longer supports Node 20).
- Verified on macOS with Chromium; Windows, Linux, Firefox and Safari are not yet verified.
