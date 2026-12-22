# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.x | ✅ |

## Reporting a vulnerability

Please do **not** open a public issue for a security problem.

Use GitHub's private **Report a vulnerability** flow (Security → Advisories) on this repository. Include:

- what you found and why it matters,
- steps to reproduce (a minimal case is perfect),
- the browser/OS you tested with.

Reports are handled on a best-effort basis. Once fixed, a security advisory and changelog entry will be published if appropriate.

## The security model

Imposter! is a fully local, static browser game:

- **No backend, database, API, account or telemetry.**
- No network requests are made during gameplay.
- Stored in `localStorage`: settings, custom categories, scores, preferences and recent word history.
- **Never stored:** secret roles, imposter assignments, ballots in progress, or the secret word.

### Shared-device privacy

The game is designed to prevent *accidental* peeking: one card at a time, content removed from the DOM after hiding, separate pass screens, shuffled handout order, no running secret-ballot totals.

It cannot protect against someone deliberately opening browser developer tools on the shared device. That limitation is inherent to running a local game on a device someone else controls.

Custom categories and player names are user content and appear as typed.

## Dependencies

Runtime dependencies are limited to React and React DOM. Run `npm audit` after installing to check the current tree.
