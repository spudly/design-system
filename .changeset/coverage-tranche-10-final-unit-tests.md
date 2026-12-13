---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: tranche 10 of the coverage-ratchet backfill (#1032) — the last two modules on the unit-test allowlist now have colocated tests: a runtime test for the Storybook fixture voice (section/slot completeness, placeholder copy, function-slot interpolation, pseudo-locale parity) and a native test for the story-image platform split (export parity with the web half, resolveAssetSource routing, one image file per export). Their entries are removed from missingUnitTest in test/coverageAllowlist.json, which is now empty — the unit-test half of the ratchet is fully strict; 84 story gaps remain on the allowlist.
