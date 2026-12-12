/**
 * Tests for LoadingListItem (#1032 tranche 7): a check list's
 * loading row — a 24px box bone beside a medium text bone
 * flexing to the row's width, on the list row's own rhythm
 * (12px vertical padding, 12px gap, top-aligned, transparent
 * 1px bottom border in the loaded rows' hairline slot).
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

const code = readCode("src/widgets/feedback/LoadingListItem.tsx");

const loadRuntime = createSsrLoader((dist) => ({ LoadingListItem: dist.LoadingListItem as TestComponent }));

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
    const tree = collectElements(LoadingListItem({}) as ReactNode);
    const boxes = tree.filter((el) => el.type === dist.BoxSkeleton);
    assert.equal(boxes.length, 1, "exactly one box bone renders");
    assert.equal(boxes[0]?.props.width, 24, "the box bone is 24 wide");
    assert.equal(boxes[0]?.props.height, 24, "the box bone is 24 tall");
    const texts = tree.filter((el) => el.type === dist.TextSkeleton);
    assert.equal(texts.length, 1, "exactly one text bone renders");
    assert.equal(texts[0]?.props.size, "md", "the text bone is md");
    const cols = tree.filter((el) => el.type === dist.Col);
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
