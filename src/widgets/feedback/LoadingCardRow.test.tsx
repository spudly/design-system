/**
 * Tests for LoadingCardRow (#1032 tranche 7): a card list's
 * loading row — a card holding a medium title bone over a
 * small subtitle bone, carrying the 12px bottom separation
 * the card lists' rows use while loading.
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

const code = readCode("src/widgets/feedback/LoadingCardRow.tsx");

const loadRuntime = createSsrLoader((dist) => ({ LoadingCardRow: dist.LoadingCardRow as TestComponent }));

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

void test("LoadingCardRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.LoadingCardRow, "function", "LoadingCardRow must be exported");
});

void test("the row is a card of title/subtitle bones over the m separation spacer", () => {
  assert.match(code, /<TextSkeleton size="md" lines=\{1\} \/>/, "the title bone is md, one line");
  assert.match(code, /<TextSkeleton size="sm" lines=\{1\} \/>/, "the subtitle bone is sm, one line");
  assert.match(code, /<Spacer y="m" \/>/, "the row carries its own 12px bottom separation");
});

void describe("LoadingCardRow element tree", () => {
  void test("renders the card bones and the separation spacer, in order", async () => {
    const { LoadingCardRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(LoadingCardRow({}) as ReactNode);
    const texts = tree.filter((el) => el.type === dist.TextSkeleton);
    assert.deepEqual(
      texts.map((el) => el.props.size),
      ["md", "sm"],
      "the title bone precedes the subtitle bone",
    );
    const cards = tree.filter((el) => el.type === dist.Card);
    assert.equal(cards.length, 1, "the bones sit in exactly one card");
    const spacers = tree.filter((el) => el.type === dist.Spacer);
    assert.equal(spacers.length, 1, "exactly one separation spacer renders");
    assert.equal(spacers[0]?.props.y, "m", "the separation is the m step (12px)");
  });
});

void describe("LoadingCardRow SSR", () => {
  void test("renders the loading row", async () => {
    const { LoadingCardRow } = await loadRuntime();
    const html = await renderToHtml(<LoadingCardRow />);
    assert.ok(html.length > 0, "the loading card row renders");
  });
});
