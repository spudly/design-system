---
"@spudly/ui": patch
---

Convert the repo's `.mjs` scripts and tools to TypeScript run with tsx (#1034): the test runner, manual-tests index, and precommit affected-tests scripts under `tools/`, the whole `tools/visualRegression/` harness, and the `eslintRules/` custom ESLint rule modules (loaded through the TypeScript flat config's jiti loader, so no `.mjs` exception was needed) are now `.ts` with types, and every invocation site (package.json scripts, CI workflows, VR shell scripts, docs) runs them via tsx. No behavior or package API changes.
