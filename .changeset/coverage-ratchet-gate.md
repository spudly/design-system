---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: a coverage ratchet gate (#1032 tranche 1) now fails CI when a non-test module lands without a colocated unit test, a component module lands without colocated stories, or a platform-specific module lands without a colocated native test. Today's gaps are recorded exactly in test/coverageAllowlist.json; the gate also fails when a listed gap is filled but its entry is not removed, so the allowlist only ever shrinks as backfill tranches land.

Tranche 2 (#1032): the allowlist's only native-test gap is filled — src/widgets/form/nativePicker.ts now has a colocated native test (src/widgets/form/nativePicker.native.test.ts) pinning the #1023 platform split, and missingNativeTest is empty.

Tranche 3 (#1032): every remaining icon module under src/icons/ now has a colocated unit test — 35 per-module test files pinning each Feather glyph's element data (plus the App Store and Google Play badges' fixed-size artwork) — and their 35 entries are removed from missingUnitTest, leaving 142 unit-test gaps, 81 story gaps, and 0 native-test gaps on the allowlist.
