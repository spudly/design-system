/** Per-module tests split from RecipeEditorViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as recipeEditorViewsVoice from "../../../test/recipeEditorViewsVoiceShared.js";

void test("the en-XA fixture voice pseudo-localizes formatter results, not just plain strings", async () => {
  const { loadRuntime } = recipeEditorViewsVoice;
  const { fixtureVoice, fixtureVoicePseudoLocale } = await loadRuntime();
  const plain = fixtureVoice.recipeIngredientRowView.quantityLabel(2);
  const pseudo = fixtureVoicePseudoLocale.recipeIngredientRowView.quantityLabel(2);
  assert.notEqual(pseudo, plain);
  assert.ok(pseudo.includes("⟦"), "the formatter result is pseudo-localized");
  assert.ok(
    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- boolean assertion disjunction; ?? does not apply to booleans.
    pseudo.replaceAll("⟦", "").replaceAll("⟧", "").includes(plain) || pseudo.length > plain.length,
    "the pseudo-localized result derives from the plain result",
  );
});
