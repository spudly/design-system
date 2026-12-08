/** Per-module tests split from RemainingViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as remainingViewsVoice from "../../../test/remainingViewsVoiceShared.js";

void test("RecipeCommentsView renders its defaults from the voice object", async () => {
  const { loadRuntime, noop } = remainingViewsVoice;
  const { h, RecipeCommentsView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.recipeCommentsView;
  const base = { comments: [], draft: "", onDraftChange: noop, onPost: noop };
  const html = await renderWithVoice(h(RecipeCommentsView, base));
  for (const slot of [
    "title",
    "emptyMessage",
    "composerLabel",
    "composerPlaceholder",
    "postLabel",
  ]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
});
