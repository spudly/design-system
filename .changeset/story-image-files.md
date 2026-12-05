---
"@spudly/ui": patch
---

Story image fixtures are stored as real files (#1047): the five JPEGs that lived as base64 data URLs in `src/storyFixtures.ts` are now committed under `src/assets/storyImages/` with identical bytes, and the exports are platform-split — Vite URL strings on web, Metro asset handles resolved to URI strings on native — so the 11 consuming story files are unchanged. No component or API changes.
