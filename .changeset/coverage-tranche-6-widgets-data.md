---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: tranche 6 of the coverage-ratchet backfill (#1032) — every remaining widgets/data module now has a colocated unit test: 10 per-module test files for BulletList, ChecklistRow, Divider, MediaRowTextContent, MetadataBadge, RowTextContent, StepDots, TokenRow, VerseText, and skeletonOverlay, pinning their rendered behavior (joined metadata parts, clamped step-progress semantics, the revoke action's revoked/revoking states, the subtitle/badge flows, and the skeleton overlay layer) — and their 10 entries are removed from missingUnitTest in test/coverageAllowlist.json, leaving 95 unit-test gaps, 84 story gaps, and 0 native-test gaps on the allowlist.
