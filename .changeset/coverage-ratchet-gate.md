---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: a coverage ratchet gate (#1032 tranche 1) now fails CI when a non-test module lands without a colocated unit test, a component module lands without colocated stories, or a platform-specific module lands without a colocated native test. Today's gaps are recorded exactly in test/coverageAllowlist.json; the gate also fails when a listed gap is filled but its entry is not removed, so the allowlist only ever shrinks as backfill tranches land.

Tranche 2 (#1032): the allowlist's only native-test gap is filled — src/widgets/form/nativePicker.ts now has a colocated native test (src/widgets/form/nativePicker.native.test.ts) pinning the #1023 platform split, and missingNativeTest is empty.

Tranche 4 (#1032): every shared page fixture under src/pages/shared/fixtures/ now has a colocated unit test — 31 per-module test files pinning each fixture's exact data (copy, row ids and hrefs, selection and servings maps, noop handlers, and cross-fixture sharing such as the legal documents' shared footer and the tags palette) — and their 31 entries are removed from missingUnitTest, leaving 111 unit-test gaps, 81 story gaps, and 0 native-test gaps on the allowlist.

Tranche 3 (#1032): every remaining icon module under src/icons/ now has a colocated unit test — 35 per-module test files pinning each Feather glyph's element data (plus the App Store and Google Play badges' fixed-size artwork) — and their 35 entries are removed from missingUnitTest.

Tranche 5 (#1032): every token module under src/tokens/ now has a colocated unit test — 6 per-module test files pinning each scale's exact values (the seven color ramps' hex steps, the radii and spacing scales, the shadow steps, and the typography families, sizes, weights, and line heights) plus the barrel's re-export identity — and their 6 entries are removed from missingUnitTest, leaving 105 unit-test gaps, 84 story gaps, and 0 native-test gaps on the allowlist.
