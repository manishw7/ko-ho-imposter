# Third-Party Notices

Ko Ho? is original work: the game code, word library, Nepali translations and screenshots were created for this project. It bundles no third-party fonts, images or audio files - sound effects and music are synthesized at runtime with WebAudio, and emoji are drawn by the player's operating system.

## Runtime dependencies (included in the built app)

### React and React DOM

- Packages: `react@19.3.1`, `react-dom@19.3.1`
- License: MIT
- Copyright (c) Meta Platforms, Inc. and affiliates.
- Source: https://github.com/facebook/react

```
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Development dependencies (not distributed in the built app)

| Package | License | Purpose |
| --- | --- | --- |
| `vite` | MIT | Dev server and production bundler |
| `@vitejs/plugin-react` | MIT | React support for Vite |
| `vitest` | MIT | Test runner |
| `@testing-library/react` | MIT | Component testing utilities |
| `jsdom` | MIT | DOM environment for component tests |
| `typescript` | Apache-2.0 | Type checking |
| `@types/react`, `@types/react-dom` | MIT | React type definitions |

These tools are not shipped in the production bundle. Their license texts are available in their respective packages under `node_modules/` after installation.
