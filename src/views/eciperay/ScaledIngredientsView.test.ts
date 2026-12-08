/** Per-module tests split from RecipeEditorViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as recipeEditorViewsVoice from "../../../test/recipeEditorViewsVoiceShared.js";

void test("ScaledIngredientsView reads no voice slots — its heading and lines are caller-composed", async () => {
  const { loadRuntime, render } = recipeEditorViewsVoice;
  const { h, ScaledIngredientsView } = await loadRuntime();
  const html = await render(
    h(ScaledIngredientsView, { heading: "Ingredients · 4 servings", lines: ["1 lb chicken"] }),
    false,
  );
  assert.ok(
    html.includes("Ingredients · 4 servings"),
    "the caller heading renders with no provider",
  );
  assert.ok(html.includes("1 lb chicken"), "the caller lines render with no provider");
});
