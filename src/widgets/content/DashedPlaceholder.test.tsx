/**
 * Tests for DashedPlaceholder (#1032 tranche 8): the dashed
 * empty-state frame that stands where content will go — its
 * dashed recessed treatment is pinned in source (SSR cannot
 * observe styled props) and its children render centered
 * inside it.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/content/DashedPlaceholder.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  DashedPlaceholder: dist.DashedPlaceholder as TestComponent,
}));

void test("DashedPlaceholder is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.DashedPlaceholder, "function", "DashedPlaceholder must be exported");
});

void test("the frame is dashed, recessed, and generously padded (source)", () => {
  assert.match(code, /borderStyle="dashed"/, "the border is dashed — the empty-state signal");
  assert.match(code, /borderWidth=\{2\}/, "the dashed border is two points wide");
  assert.match(code, /borderColor=\{tokens\.colors\.gray\.gray4\}/, "the border takes the soft gray");
  assert.match(code, /backgroundColor=\{tokens\.colors\.gray\.gray1\}/, "the fill is the recessed gray");
  assert.match(code, /borderRadius="\$radiusMd"/, "the frame takes the medium radius");
  assert.match(code, /py="xl"/, "the frame pads vertically at the xl step");
  assert.match(code, /\bcenter\b/, "children are centered in the frame");
  assert.match(code, /children: ReactNode;/, "the only input is the placeholder content");
});

void describe("DashedPlaceholder SSR", () => {
  void test("renders its children inside the frame", async () => {
    const { DashedPlaceholder } = await loadRuntime();
    const html = await renderToHtml(
      <DashedPlaceholder>
        <span>Add a photo to get started</span>
      </DashedPlaceholder>,
    );
    assert.ok(html.includes("Add a photo to get started"), "the placeholder content renders");
  });
});
