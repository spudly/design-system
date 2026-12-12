/**
 * Tests for LoadingMediaRow (#1032 tranche 7): a media list's
 * loading row — an elevated card in the MediaRow shape (a 64dp
 * box bone where the thumbnail sits, title/subtitle bones at
 * the row's text sizes), the region marked busy, carrying the
 * 12px bottom separation the catalog rows use while loading.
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

const code = readCode("src/widgets/feedback/LoadingMediaRow.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  LoadingMediaRow: dist.LoadingMediaRow as TestComponent,
}));

void test("LoadingMediaRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.LoadingMediaRow, "function", "LoadingMediaRow must be exported");
});

void test("the card is marked busy and carries the thumbnail bone and separation", () => {
  assert.match(
    code,
    /platformAccessibilityProps\(\{ accessibilityState: \{ busy: true \} \}\)/,
    "the loading region marks itself busy",
  );
  assert.match(code, /<BoxSkeleton width=\{64\} height=\{64\} \/>/, "the thumbnail bone is 64dp");
  assert.match(code, /<Spacer y="m" \/>/, "the row carries its own 12px bottom separation");
  assert.match(
    code,
    /flexBasis: 60/,
    "the text block keeps its 60dp flex basis so it cannot collapse beside the thumbnail",
  );
});

void describe("LoadingMediaRow element tree", () => {
  void test("renders the 64dp bone, the text bones, and the separation spacer", async () => {
    const { LoadingMediaRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(LoadingMediaRow({}));
    const boxes = elementsOfType(tree, dist.BoxSkeleton);
    assert.equal(boxes.length, 1, "exactly one thumbnail bone renders");
    assert.equal(boxes[0].props.width, 64, "the thumbnail bone is 64 wide");
    assert.equal(boxes[0].props.height, 64, "the thumbnail bone is 64 tall");
    assert.deepEqual(
      textBoneSizes(tree, dist.TextSkeleton),
      ["md", "sm"],
      "the title bone precedes the subtitle bone",
    );
    const cards = elementsOfType(tree, dist.Card);
    assert.equal(cards.length, 1, "the bones sit in exactly one card");
    assert.equal(
      cards[0].props.variant,
      "elevated",
      "the card is elevated, like the loaded media row",
    );
    assert.deepEqual(
      elementsOfType(tree, dist.Spacer).map((el) => el.props.y),
      ["m"],
      "exactly one separation spacer renders, at the m step (12px)",
    );
  });
});

void describe("LoadingMediaRow SSR", () => {
  void test("renders the loading row", async () => {
    const { LoadingMediaRow } = await loadRuntime();
    const html = await renderToHtml(<LoadingMediaRow />);
    assert.ok(html.length > 0, "the loading media row renders");
  });
});
