/**
 * Tests for RadioSkeletonRow (#1032 tranche 7): one radio
 * option's loading mirror — a 20px circle bone centered in the
 * radio item's 44px touch-target slot, the md label bone
 * centered in the option label's line box, and an sm
 * description bone only when the option carries one.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactElement, ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createSsrLoader,
  renderToHtml,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/feedback/RadioSkeletonRow.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  RadioSkeletonRow: dist.RadioSkeletonRow as TestComponent,
}));

type AnyElement = ReactElement<Record<string, unknown> & { children?: ReactNode }>;

/** Every element in a returned tree, flattened depth-first. */
function collectElements(node: ReactNode, out: AnyElement[] = []): AnyElement[] {
  if (Array.isArray(node)) {
    for (const child of node) collectElements(child, out);
  } else if (node !== null && typeof node === "object" && "props" in node) {
    const el = node as AnyElement;
    out.push(el);
    collectElements(el.props.children, out);
  }
  return out;
}

void test("RadioSkeletonRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.RadioSkeletonRow, "function", "RadioSkeletonRow must be exported");
});

void test("the row mirrors the option: 44px slot, 20px circle bone, label line box", () => {
  assert.match(code, /<Row middle gap="s">/, "the row is the radio item's own row at gap s");
  assert.match(code, /<Center width=\{44\} height=\{44\}>/, "the bone centers in the 44px touch-target slot");
  assert.match(code, /<CircleSkeleton size=\{20\} \/>/, "the radio bone is a 20px circle");
  assert.match(
    code,
    /<Center height=\{SIZABLE_TEXT_LINE_BOX\} horizontal=\{false\}>/,
    "the label bone centers in the option label's line box",
  );
  assert.match(
    code,
    /\{description \? <TextSkeleton size="sm" lines=\{1\} \/> : null\}/,
    "the description bone renders only with a description",
  );
});

void describe("RadioSkeletonRow element tree", () => {
  void test("without a description: one md label bone and the 20px circle bone", async () => {
    const { RadioSkeletonRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(RadioSkeletonRow({}) as ReactNode);
    const circles = tree.filter((el) => el.type === dist.CircleSkeleton);
    assert.equal(circles.length, 1, "exactly one circle bone renders");
    assert.equal(circles[0]?.props.size, 20, "the circle bone is size 20");
    const texts = tree.filter((el) => el.type === dist.TextSkeleton);
    assert.equal(texts.length, 1, "only the label bone renders without a description");
    assert.equal(texts[0]?.props.size, "md", "the label bone is md");
  });
  void test("with a description: an additional sm bone renders", async () => {
    const { RadioSkeletonRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(RadioSkeletonRow({ description: true }) as ReactNode);
    const texts = tree.filter((el) => el.type === dist.TextSkeleton);
    assert.equal(texts.length, 2, "the label and description bones render");
    assert.deepEqual(
      texts.map((el) => el.props.size),
      ["md", "sm"],
      "the label bone is md and the description bone is sm",
    );
  });
});

void describe("RadioSkeletonRow SSR", () => {
  void test("renders in both forms", async () => {
    const { RadioSkeletonRow } = await loadRuntime();
    const plain = await renderToHtml(<RadioSkeletonRow />);
    assert.ok(plain.length > 0, "the plain row renders");
    const described = await renderToHtml(<RadioSkeletonRow description={true} />);
    assert.ok(described.length > 0, "the described row renders");
  });
});
