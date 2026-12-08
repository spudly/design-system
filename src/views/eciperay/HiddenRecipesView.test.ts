/** Per-module tests split from AccountViewsVoice.test.ts (#1103); this module is the #1108 analogue of ShowLessView.test.ts. */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";

void test("HiddenRecipesView renders its defaults from the voice object", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, HiddenRecipesView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.hiddenRecipesView;
  const base = {
    entries: [{ recipeId: "recipe-1", title: "Spicy Tuna Casserole" }],
    onUnhide: noop,
  };
  const html = await renderWithVoice(h(HiddenRecipesView, base));
  for (const slot of ["title", "description", "unhideLabel"]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  assert.ok(html.includes("Spicy Tuna Casserole"), "the entry title renders");
  const empty = await renderWithVoice(h(HiddenRecipesView, { ...base, entries: [] }));
  assert.ok(empty.includes(v.emptyMessage), "the empty message renders from the voice object");
  const failed = await renderWithVoice(h(HiddenRecipesView, { ...base, entries: [], loadFailed: true }));
  assert.ok(
    failed.includes(v.loadFailedMessage),
    "the load-failed message renders from the voice object",
  );
  assert.ok(!failed.includes(v.emptyMessage), "a failed load does not render as empty");
});
