/**
 * Tests for LoadingActionCardRow (#1032 tranche 7): a loading
 * row in the TextActionCardRow shape — an elevated card holding
 * title/subtitle bones beside an inert ghost Button that keeps
 * the action's place (and its accessible name) while loading.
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

const code = readCode("src/widgets/feedback/LoadingActionCardRow.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  LoadingActionCardRow: dist.LoadingActionCardRow as TestComponent,
}));

void test("LoadingActionCardRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(
    typeof dist.LoadingActionCardRow,
    "function",
    "LoadingActionCardRow must be exported",
  );
});

void test("the action is an inert ghost Button carrying the caller's label and accessible name", () => {
  assert.match(
    code,
    /<Button ghost size="sm" accessibilityLabel=\{accessibilityLabel\} onPress=\{\(\) => \{/,
    "the placeholder action is a small ghost Button with the caller's accessible name",
  );
  assert.match(code, /variant="elevated"/, "the card is the elevated TextActionCardRow shape");
  assert.match(code, /<TextSkeleton size="md" lines=\{1\} \/>/, "the title bone is md, one line");
  assert.match(
    code,
    /<TextSkeleton size="sm" lines=\{1\} \/>/,
    "the subtitle bone is sm, one line",
  );
});

void describe("LoadingActionCardRow element tree", () => {
  void test("renders the bones and the ghost action with its label and name", async () => {
    const { LoadingActionCardRow } = await loadRuntime();
    const dist = await loadInternalDist();
    const tree = collectElements(
      LoadingActionCardRow({ accessibilityLabel: "Delete meal", children: "Delete" }),
    );
    const buttons = elementsOfType(tree, dist.Button);
    assert.equal(buttons.length, 1, "exactly one placeholder action renders");
    assert.equal(
      buttons[0].props.accessibilityLabel,
      "Delete meal",
      "the action keeps its accessible name",
    );
    assert.equal(buttons[0].props.ghost, true, "the action is the ghost variant");
    assert.equal(buttons[0].props.children, "Delete", "the action keeps its visible label");
    assert.deepEqual(
      textBoneSizes(tree, dist.TextSkeleton),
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
