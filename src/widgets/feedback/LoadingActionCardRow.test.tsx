/**
 * Tests for LoadingActionCardRow (#1032 tranche 7): a loading
 * row in the TextActionCardRow shape — an elevated card holding
 * title/subtitle bones beside an inert ghost Button that keeps
 * the action's place (and its accessible name) while loading.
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

const code = readCode("src/widgets/feedback/LoadingActionCardRow.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  LoadingActionCardRow: dist.LoadingActionCardRow as TestComponent,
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

void test("LoadingActionCardRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.LoadingActionCardRow, "function", "LoadingActionCardRow must be exported");
});

void test("the action is an inert ghost Button carrying the caller's label and accessible name", () => {
  assert.match(
    code,
    /<Button ghost size="sm" accessibilityLabel=\{accessibilityLabel\} onPress=\{\(\) => \{/,
    "the placeholder action is a small ghost Button with the caller's accessible name",
  );
  assert.match(code, /variant="elevated"/, "the card is the elevated TextActionCardRow shape");
  assert.match(code, /<TextSkeleton size="md" lines=\{1\} \/>/, "the title bone is md, one line");
  assert.match(code, /<TextSkeleton size="sm" lines=\{1\} \/>/, "the subtitle bone is sm, one line");
});

void describe("LoadingActionCardRow element tree", () => {
  void test("renders the bones and the ghost action with its label and name", async () => {
    const { LoadingActionCardRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(
      LoadingActionCardRow({ accessibilityLabel: "Delete meal", children: "Delete" }) as ReactNode,
    );
    const buttons = tree.filter((el) => el.type === dist.Button);
    assert.equal(buttons.length, 1, "exactly one placeholder action renders");
    assert.equal(buttons[0]?.props.accessibilityLabel, "Delete meal", "the action keeps its accessible name");
    assert.equal(buttons[0]?.props.ghost, true, "the action is the ghost variant");
    assert.equal(buttons[0]?.props.children, "Delete", "the action keeps its visible label");
    const texts = tree.filter((el) => el.type === dist.TextSkeleton);
    assert.deepEqual(
      texts.map((el) => el.props.size),
      ["md", "sm"],
      "the title bone precedes the subtitle bone",
    );
  });
});

void describe("LoadingActionCardRow SSR", () => {
  void test("renders the action's visible label", async () => {
    const { LoadingActionCardRow } = await loadRuntime();
    const html = await renderToHtml(
      <LoadingActionCardRow accessibilityLabel="Delete meal">{"Delete"}</LoadingActionCardRow>,
    );
    assert.ok(html.includes("Delete"), "the placeholder action's label renders");
  });
});
