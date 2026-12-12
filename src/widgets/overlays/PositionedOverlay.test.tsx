/**
 * Tests for PositionedOverlay (#1032 tranche 8): a surface
 * with content anchored inside its top-right corner — the
 * relative frame, the plain absolute View anchor at the
 * spacing-1 inset (shifted one step above the surface so the
 * visible top and right insets match, #1089), and the overlay
 * rendered as a sibling above the surface only when supplied.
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

const code = readCode("src/widgets/overlays/PositionedOverlay.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  PositionedOverlay: dist.PositionedOverlay as TestComponent,
}));

void test("PositionedOverlay is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.PositionedOverlay, "function", "PositionedOverlay must be exported");
});

void test("the anchor is a plain absolute View at the corrected corner inset (source)", () => {
  assert.match(code, /<Col position="relative">/, "the frame is the positioning context");
  assert.match(
    code,
    /<View position="absolute" top=\{-tokens\.spacing\[1\]\} right=\{tokens\.spacing\[1\]\}>/,
    "the anchor sits one step in from the right and one step above the top edge",
  );
  assert.match(
    code,
    /\{overlay \? \([\s\S]*?<\/View>\s*\) : null\}/,
    "the overlay renders only when one is supplied",
  );
  assert.match(
    code,
    /\{children\}\s+\{overlay \?/,
    "the overlay is a sibling rendered after (above) the surface, never inside it",
  );
});

void describe("PositionedOverlay SSR", () => {
  void test("renders the surface and the overlay content", async () => {
    const { PositionedOverlay } = await loadRuntime();
    const html = await renderToHtml(
      <PositionedOverlay overlay={<span>★ 4.8</span>}>
        <span>Recipe photo</span>
      </PositionedOverlay>,
    );
    assert.ok(html.includes("Recipe photo"), "the surface renders");
    assert.ok(html.includes("★ 4.8"), "the overlay content renders");
    assert.ok(
      html.indexOf("Recipe photo") < html.indexOf("★ 4.8"),
      "the overlay layers after the surface",
    );
  });

  void test("without an overlay, the surface renders alone", async () => {
    const { PositionedOverlay } = await loadRuntime();
    const html = await renderToHtml(
      <PositionedOverlay>
        <span>Plain surface</span>
      </PositionedOverlay>,
    );
    assert.ok(html.includes("Plain surface"), "the surface renders on its own");
  });
});
