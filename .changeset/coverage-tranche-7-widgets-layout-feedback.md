---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: tranche 7 of the coverage-ratchet backfill (#1032) — every remaining widgets/layout and widgets/feedback module now has a colocated unit test: 21 per-module test files for Col, FormScreenLayout, FramedScrollRegion, FullScreenShell, PageFrame, ProseColumn, Row, ScrollSentinel, SessionShell, Spacer, pageBodyBackground, BoxSkeleton, CheckboxSkeletonRow, CircleSkeleton, LoadingActionCardRow, LoadingCardRow, LoadingListItem, LoadingMediaRow, RadioSkeletonRow, SkeletonPanel, and Toast, pinning their rendered behavior (the layout primitives' resolved flex values, the shells' owned geometry, the skeleton rows' bone shapes and description toggles, the toast's polite live region and anchored placement, and the body-background paint/restore seam) — and their 21 entries are removed from missingUnitTest in test/coverageAllowlist.json, leaving 74 unit-test gaps, 84 story gaps, and 0 native-test gaps on the allowlist.
