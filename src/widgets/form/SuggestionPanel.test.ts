/**
 * Contract test for SuggestionPanel (spudly/design-system#119,
 * recipes-detail tranche): the tinted suggestion panel
 * extracted from RecipeDetailPage's substitutions panel.
 *
 * The pins hold the panel's shape: exported from the package
 * root, the primary-tinted frame, a heading, and one
 * name → suggestion entry per item, keyed by the entry id.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/form/SuggestionPanel.tsx");

void test("SuggestionPanel is exported from the built internal components barrel", async () => {
  const dist = (await import("../../../dist/widgets/form/SuggestionPanel.js")) as Record<string, unknown>;
  assert.equal(
    typeof dist.SuggestionPanel,
    "function",
    "SuggestionPanel must be exported from the internal components barrel",
  );
});

void test("the panel renders its heading and one entry per suggestion", () => {
  assert.match(code, /backgroundColor="\$primarySubtle"/, "the frame is the primary tint");
  assert.match(code, /\{title\}/, "the heading is the caller's title");
  assert.match(code, /entries\.map\(\(entry\) => \(/, "one block per entry");
  assert.match(code, /key=\{entry\.id\}/, "entries are keyed by id");
  assert.match(code, /\{entry\.label\}/);
  assert.match(code, /\{entry\.detail\}/);
});
