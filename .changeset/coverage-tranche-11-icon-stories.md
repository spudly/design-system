---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: tranche 11 of the coverage-ratchet backfill (#1032) — every icon module under src/icons/ now has a colocated per-component Storybook story (47 new story files, covering the per-icon components, the base Icon renderer, BrandMark, CollapsibleIcon, and the App Store / Google Play badges). Their entries are removed from missingStory in test/coverageAllowlist.json, which drops from 84 to 37 entries; the existing aggregate Icons gallery story is kept as an addition.
