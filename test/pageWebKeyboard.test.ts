/**
 * Page-level keyboard-operability contracts for web (#237).
 *
 * Split out of pageWebAria.test.ts, which outgrew the repo's
 * max-lines cap when the #119 tranche update rounds unioned two
 * branches' page lists into it; the assertions are unchanged.
 * These are source scans (comments stripped first, like the other
 * contract tests here, so prose cannot satisfy or trip the
 * patterns): a Tamagui stack carrying role="button" is a div, so
 * without tabIndex + an Enter/Space handler it announces as a
 * button the keyboard cannot reach.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "./sourceRead.js";

const recipeDetail = readCode("src/pages/eciperay/RecipeDetailPage.tsx");

void test("button-role pressables are keyboard-operable on web (#237, CodeRabbit PR #243)", () => {
  // A Tamagui stack carrying role="button" is a div: without
  // tabIndex + an Enter/Space handler it announces as a button that
  // the keyboard cannot reach. Page-level controls reach the same
  // semantics as real Buttons (#464, retiring TextAction —
  // a native <button> on web, keyboard-operable by default, its
  // shape pinned in textAction.test.ts), and the
  // RecipeDetailPage Custom scale chip must follow it.
  // The scale control is no longer a page-level stack pressable:
  // the page-local ScaleSelector composes DS Buttons (and the
  // circled step button) — real buttons, keyboard-operable by
  // construction. Stephen removed the Custom option on PR #1071
  // (2026-12-06); the dynamic factor button replaced it.
  assert.ok(!recipeDetail.includes("handleCustomScaleKeyDown"), "the scale pressable retired");
  assert.match(recipeDetail, /<ScaleSelector/);
});

void test("the dynamic scale name carries the multiplier (#237)", () => {
  // The dynamic scale button shows the multiplier as its visible
  // text; the accessible name must include it (composed in the
  // page's ScaleSelector from the same formatted factor).
  assert.match(recipeDetail, /accessibilityLabel=\{`Scale \$\{formatScaleFactor\(dynamicFactor\)\}`\}/);
  const selector = readCode("src/widgets/form/PresetValueSelector.tsx");
  assert.match(selector, /`\$\{customAccessibilityLabel\} \$\{formattedCustom\}`/);
});
