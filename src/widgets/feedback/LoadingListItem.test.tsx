/**
 * Tests for LoadingListItem (#1032 tranche 7): a check list's
 * loading row — a 24px box bone beside a medium text bone
 * flexing to the row's width, on the list row's own rhythm
 * (12px vertical padding, 12px gap, top-aligned, transparent
 * 1px bottom border in the loaded rows' hairline slot).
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

const code = readCode("src/widgets/feedback/LoadingListItem.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  LoadingListItem: dist.LoadingListItem as TestComponent,
}));

void test("LoadingListItem is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.LoadingListItem, "function", "LoadingListItem must be exported");
});

void test("the row carries the loaded rows' rhythm and hairline slot", () => {
  assert.match(
    code,
    /<Row top gap="m" py="m" borderBottomWidth=\{1\} borderBottomColor="transparent">/,
    "the row is top-aligned at gap/py m with a transparent 1px bottom border",
  );
  assert.match(code, /<BoxSkeleton width=\{24\} height=\{24\} \/>/, "the checkbox bone is 24px");
  assert.match(
    code,
    /height=\{tokens\.typography\.fontSize\.md \* tokens\.typography\.lineHeight\.normal\}/,
    "the bone's container is sized to the label's first-line height",
  );
});

void describe("LoadingListItem element tree", () => {
  void test("renders the 24px bone and one md text bone in a growing column", async () => {
    const { LoadingListItem } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(LoadingListItem({}));
    const boxes = elementsOfType(tree, dist.BoxSkeleton);
    assert.deepEqual(
      boxes.map((el) => [el.props.width, el.props.height]),
      [[24, 24]],
      "exactly one 24px box bone renders",
    );
    assert.deepEqual(
      textBoneSizes(tree, dist.TextSkeleton),
      ["md"],
      "exactly one md text bone renders",
    );
    const cols = elementsOfType(tree, dist.Col);
    assert.ok(
      cols.some((el) => el.props.grow === true && el.props.shrink === true),
      "the text bone flexes in a growing, shrinking column",
    );
  });
});

void describe("LoadingListItem SSR", () => {
  void test("renders the loading row", async () => {
    const { LoadingListItem } = await loadRuntime();
    const html = await renderToHtml(<LoadingListItem />);
    assert.ok(html.length > 0, "the loading list item renders");
  });
});
