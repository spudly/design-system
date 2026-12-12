/**
 * Tests for CheckboxSkeletonRow (#1032 tranche 7): one checkbox
 * field's loading mirror — the 24px box bone centered in its
 * 44px touch-target slot, the md label bone centered in the
 * field label's line box, and an sm description bone only when
 * the mirrored field carries a description.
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

const code = readCode("src/widgets/feedback/CheckboxSkeletonRow.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  CheckboxSkeletonRow: dist.CheckboxSkeletonRow as TestComponent,
}));

void test("CheckboxSkeletonRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.CheckboxSkeletonRow, "function", "CheckboxSkeletonRow must be exported");
});

void test("the row mirrors the field: 44px slot, 24px bone, label line box", () => {
  assert.match(
    code,
    /<Row middle gap="m" minHeight=\{44\}>/,
    "the row is the field's own 44px-minimum row",
  );
  assert.match(
    code,
    /<Center width=\{44\} height=\{44\}>/,
    "the bone centers in the 44px touch-target slot",
  );
  assert.match(code, /<BoxSkeleton width=\{24\} height=\{24\} \/>/, "the visual box bone is 24px");
  assert.match(
    code,
    /<Center height=\{SIZABLE_TEXT_LINE_BOX\} horizontal=\{false\}>/,
    "the label bone centers in the field label's line box",
  );
  assert.match(
    code,
    /\{description \? <TextSkeleton size="sm" lines=\{1\} \/> : null\}/,
    "the description bone renders only with a description",
  );
});

void describe("CheckboxSkeletonRow element tree", () => {
  void test("without a description: one md label bone and the 24px box bone", async () => {
    const { CheckboxSkeletonRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(CheckboxSkeletonRow({}));
    const boxes = elementsOfType(tree, dist.BoxSkeleton);
    assert.equal(boxes.length, 1, "exactly one box bone renders");
    assert.equal(boxes[0].props.width, 24, "the box bone is 24 wide");
    assert.equal(boxes[0].props.height, 24, "the box bone is 24 tall");
    const texts = elementsOfType(tree, dist.TextSkeleton);
    assert.equal(texts.length, 1, "only the label bone renders without a description");
    assert.equal(texts[0].props.size, "md", "the label bone is md");
  });
  void test("with a description: an additional sm bone renders", async () => {
    const { CheckboxSkeletonRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(CheckboxSkeletonRow({ description: true }));
    const texts = elementsOfType(tree, dist.TextSkeleton);
    assert.equal(texts.length, 2, "the label and description bones render");
    assert.deepEqual(
      textBoneSizes(tree, dist.TextSkeleton),
      ["md", "sm"],
      "the label bone is md and the description bone is sm",
    );
  });
});

void describe("CheckboxSkeletonRow SSR", () => {
  void test("renders in both forms", async () => {
    const { CheckboxSkeletonRow } = await loadRuntime();
    const plain = await renderToHtml(<CheckboxSkeletonRow />);
    assert.ok(plain.length > 0, "the plain row renders");
    const described = await renderToHtml(<CheckboxSkeletonRow description={true} />);
    assert.ok(described.length > 0, "the described row renders");
  });
});
