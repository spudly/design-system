/**
 * Tests for OverlayTextPanel (#1032 tranche 8): the dark
 * overlay's text panel — heading plus pre-formatted lines
 * scrolling inside a 160px cap, and the loading form (#278)
 * swapping heading and lines for text skeletons (one per
 * known line, or exactly three dummy bones when none are
 * known) with a busy accessibility state.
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

const code = readCode("src/widgets/content/OverlayTextPanel.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  OverlayTextPanel: dist.OverlayTextPanel as TestComponent,
}));

void test("OverlayTextPanel is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.OverlayTextPanel, "function", "OverlayTextPanel must be exported");
});

void test("the panel caps its scroll region and layers its translucent surface (source)", () => {
  assert.match(code, /<ScrollView maxHeight=\{160\} nestedScrollEnabled>/, "lines scroll inside the 160px cap");
  assert.match(code, /backgroundColor="\$surface"\s+opacity=\{0\.05\}/, "the backdrop is the surface at 5% opacity");
  assert.match(code, /borderRadius="\$radiusXl"/, "the panel takes the xl radius");
  assert.match(
    code,
    /LOADING_LINE_KEYS = \["loading-1", "loading-2", "loading-3"\] as const/,
    "the unknown-lines loading form uses exactly three frozen dummy keys",
  );
  assert.match(
    code,
    /accessibilityState: \{ busy: true \}/,
    "the loading panel reports a busy state",
  );
});

void describe("OverlayTextPanel SSR", () => {
  void test("renders the heading and every line, in order", async () => {
    const { OverlayTextPanel } = await loadRuntime();
    const html = await renderToHtml(
      <OverlayTextPanel heading="Step 2 of 5" lines={["Preheat the oven.", "Grease the pan."]} />,
    );
    assert.ok(html.includes("Step 2 of 5"), "the heading renders");
    assert.ok(html.includes("Preheat the oven."), "the first line renders");
    assert.ok(html.includes("Grease the pan."), "the second line renders");
    assert.ok(
      html.indexOf("Preheat the oven.") < html.indexOf("Grease the pan."),
      "line order is preserved",
    );
  });

  void test("the loading form renders no real heading or line text", async () => {
    const { OverlayTextPanel } = await loadRuntime();
    const known = await renderToHtml(
      <OverlayTextPanel heading="Step 2 of 5" lines={["Preheat the oven."]} loading={true} />,
    );
    assert.ok(!known.includes("Step 2 of 5"), "the heading is skeletonized while loading");
    assert.ok(!known.includes("Preheat the oven."), "known lines are skeletonized while loading");
    const unknown = await renderToHtml(
      <OverlayTextPanel heading="Step 2 of 5" lines={[]} loading={true} />,
    );
    assert.ok(!unknown.includes("Step 2 of 5"), "the dummy-lines form also hides the heading");
    assert.match(unknown, /aria-busy="true"/, "the loading panel is busy on web");
  });
});
