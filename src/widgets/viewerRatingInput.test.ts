/* eslint-disable test-colocation/exact-base-name -- cross-page regression test: it pins the ViewerRatingInput behavior of the pages composing StarRatingInput, so no single sibling module is its subject; colocated in src/widgets with the rating input it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Regression pins for #330: the page-local ViewerRatingInput
 * copies in PublicRecipePage and RecipeDetailPage rendered
 * StarRatingInput with neither readOnly nor disabled and faked
 * non-interactivity with a pointerEvents: "none" wrapper, so the
 * star buttons stayed keyboard-focusable and operable while the
 * control presented as non-interactive.
 *
 * The #119 tranche rebuilds (#308, #314) deleted both page-local
 * copies in favor of the shared RatingsCard. #1067 then removed
 * the rating INPUT from the page altogether: the hero overlay's
 * personal row is a RatingStars press target (one button for
 * the whole row, keyboard-operable by that component's own
 * contract) that asks the host to open log-a-cook — there is no
 * star input on the page for the #330 defect class to return
 * through. These pins hold the page surface: no page-local
 * input, no direct StarRatingInput, no pointerEvents wrapper,
 * and the overlay's two host press intents in the contract.
 *
 * Source scans (comments stripped first, like the other contract
 * tests here, so prose cannot satisfy or trip the patterns).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../test/sourceRead.js";

const pages = [["RecipeDetailPage", "src/pages/eciperay/RecipeDetailPage.tsx"]];

for (const [name, rel] of pages) {
  const code = readCode(rel);

  void test(`${name} carries no page-local viewer rating input (#330)`, () => {
    assert.ok(
      !code.includes("ViewerRatingInput"),
      "the page-local ViewerRatingInput copy stays deleted",
    );
    assert.ok(
      !code.includes("StarRatingInput"),
      "the page does not render StarRatingInput directly",
    );
    assert.ok(!code.includes("pointerEvents"), "no pointerEvents wrapper fakes non-interactivity");
  });

  void test(`${name} routes ratings through the hero overlay's press intents (#1067)`, () => {
    assert.ok(code.includes("HeroRatingsOverlay"), "the page renders its hero ratings overlay");
    assert.match(code, /onCommunityRatingPress\?: \(\) => void;/);
    assert.match(code, /onPersonalRatingPress\?: \(\) => void;/);
    assert.ok(!code.includes("onViewerRatingChange"), "the ratings-card change handler is gone");
  });
}
