/**
 * Tests for LoadingMediaRow (#1032 tranche 7): a media list's
 * loading row — an elevated card in the MediaRow shape (a 64dp
 * box bone where the thumbnail sits, title/subtitle bones at
 * the row's text sizes), the region marked busy, carrying the
 * 12px bottom separation the catalog rows use while loading.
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

const code = readCode("src/widgets/feedback/LoadingMediaRow.tsx");

const loadRuntime = createSsrLoader((dist) => ({ LoadingMediaRow: dist.LoadingMediaRow as TestComponent }));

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
    const tree = collectElements(LoadingMediaRow({}) as ReactNode);
    const boxes = tree.filter((el) => el.type === dist.BoxSkeleton);
    assert.equal(boxes.length, 1, "exactly one thumbnail bone renders");
    assert.equal(boxes[0]?.props.width, 64, "the thumbnail bone is 64 wide");
    assert.equal(boxes[0]?.props.height, 64, "the thumbnail bone is 64 tall");
    const texts = tree.filter((el) => el.type === dist.TextSkeleton);
    assert.deepEqual(
      texts.map((el) => el.props.size),
      ["md", "sm"],
      "the title bone precedes the subtitle bone",
    );
    const cards = tree.filter((el) => el.type === dist.Card);
    assert.equal(cards.length, 1, "the bones sit in exactly one card");
    assert.equal(cards[0]?.props.variant, "elevated", "the card is elevated, like the loaded media row");
    const spacers = tree.filter((el) => el.type === dist.Spacer);
    assert.equal(spacers.length, 1, "exactly one separation spacer renders");
    assert.equal(spacers[0]?.props.y, "m", "the separation is the m step (12px)");
  });
});

void describe("LoadingMediaRow SSR", () => {
  void test("renders the loading row", async () => {
    const { LoadingMediaRow } = await loadRuntime();
    const html = await renderToHtml(<LoadingMediaRow />);
    assert.ok(html.length > 0, "the loading media row renders");
  });
});
