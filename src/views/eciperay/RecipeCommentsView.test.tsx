/** Per-module tests split from RemainingViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as remainingViewsVoice from "../../../test/remainingViewsVoiceShared.js";
import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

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

void test("T3 SSR: loading RecipeCommentsView renders comment skeletons, no real content", async () => {
  const { loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { RecipeCommentsView } = await loadRuntime();
  const loading = await renderToHtml(<RecipeCommentsView comments={[]} loading={true} />);
  assert.equal(hiddenBones(loading), 6, "3 dummy CommentItems x (author bone + 1 body-line bone)");
  assert.ok(!loading.includes("No comments yet"), "the empty state does not show while loading");
  assert.match(loading, /aria-busy/, "a loading RecipeCommentsView marks its region busy");
  const idle = await renderToHtml(
    <RecipeCommentsView
      comments={[
        {
          id: "c1",
          authorName: "Jamie",
          body: "Loved the crust",
        },
      ]}
    />,
  );
  assert.equal(hiddenBones(idle), 0, "a non-loading RecipeCommentsView renders no bones");
  assert.ok(idle.includes("Loved the crust"), "a non-loading view renders its comments");
});
