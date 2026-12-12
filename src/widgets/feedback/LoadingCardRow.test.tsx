/**
 * Tests for LoadingCardRow (#1032 tranche 7): a card list's
 * loading row — a card holding a medium title bone over a
 * small subtitle bone, carrying the 12px bottom separation
 * the card lists' rows use while loading.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  collectElements,
  createSsrLoader,
  elementsOfType,
  loadInternalDist,
  readCode,
  renderToHtml,
  textBoneSizes,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";

const code = readCode("src/widgets/feedback/LoadingCardRow.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  LoadingCardRow: dist.LoadingCardRow as TestComponent,
}));

void test("LoadingCardRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.LoadingCardRow, "function", "LoadingCardRow must be exported");
});

void test("the row is a card of title/subtitle bones over the m separation spacer", () => {
  assert.match(code, /<TextSkeleton size="md" lines=\{1\} \/>/, "the title bone is md, one line");
  assert.match(
    code,
    /<TextSkeleton size="sm" lines=\{1\} \/>/,
    "the subtitle bone is sm, one line",
  );
  assert.match(code, /<Spacer y="m" \/>/, "the row carries its own 12px bottom separation");
});

void describe("LoadingCardRow element tree", () => {
  void test("renders the card bones and the separation spacer, in order", async () => {
    const { LoadingCardRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(LoadingCardRow({}));
    assert.deepEqual(
      textBoneSizes(tree, dist.TextSkeleton),
      ["md", "sm"],
      "the title bone precedes the subtitle bone",
    );
    const cards = elementsOfType(tree, dist.Card);
    assert.equal(cards.length, 1, "the bones sit in exactly one card");
    const spacers = elementsOfType(tree, dist.Spacer);
    assert.equal(spacers.length, 1, "exactly one separation spacer renders");
    assert.equal(spacers[0].props.y, "m", "the separation is the m step (12px)");
  });
});

void describe("LoadingCardRow SSR", () => {
  void test("renders the loading row", async () => {
    const { LoadingCardRow } = await loadRuntime();
    const html = await renderToHtml(<LoadingCardRow />);
    assert.ok(html.length > 0, "the loading card row renders");
  });
});
