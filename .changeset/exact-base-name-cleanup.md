---
"@spudly/ui": patch
---

Remove every `spudly/exact-base-name` eslint-disable in src/ (#1103): the aggregate test files are split into per-module test files that share their module's exact base name (shared harnesses move to `test/*Shared` helpers), aggregate stories are exempted by file pattern in eslint.config.ts (`*Composite.stories.*`, `*Pages.stories.*`, `Icons.stories.tsx`), and the reporter disables are stripped after bumping @spudly/eslint-config to ^1.0.2, whose narrowed directory scan no longer reports lintable companions against neighboring source files. No runtime or visual change.
