/**
 * Tests for LinkOverlay (#1032 tranche 8): the childless
 * anchor stretched over a native link surface's frame — it
 * carries only the href and the caller's (translated)
 * accessibility props, paints nothing of its own, and is an
 * internal module (not a barrel export), so it is loaded
 * directly from dist.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../test/sourceRead.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent,
} from "../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/linkOverlay.tsx");

const loadOverlay = createDistModuleLoader<{ LinkOverlay: WidgetComponent }>(
  "widgets/linkOverlay",
  (mod) => ({ LinkOverlay: mod.LinkOverlay as WidgetComponent }),
);

void test("LinkOverlay ships in its built internal module", async () => {
  const { LinkOverlay } = await loadOverlay();
  assert.equal(typeof LinkOverlay, "function");
});

void test("the overlay is a childless anchor stretched over its frame (source)", () => {
  assert.match(code, /<Anchor\s+href=\{href\}/, "the overlay is a Tamagui Anchor carrying the href");
  assert.match(code, /position="absolute"/, "the overlay is absolutely positioned over the frame");
  for (const edge of ["top={0}", "right={0}", "bottom={0}", "left={0}"]) {
    assert.ok(code.includes(edge), `the overlay pins its ${edge.split("=")[0]} edge to the frame`);
  }
  assert.match(
    code,
    /\{\.\.\.platformAccessibilityProps\(a11yProps\)\}/,
    "caller accessibility props are translated onto the anchor",
  );
  assert.match(
    code,
    /export type LinkOverlayProps = TranslatableAccessibilityProps & \{\s+href: string;/,
    "the props are the href plus the translatable accessibility set",
  );
});

void describe("LinkOverlay SSR", () => {
  void test("renders an anchor carrying the href and the translated accessible name", async () => {
    const { LinkOverlay } = await loadOverlay();
    const html = await renderToHtml(
      <LinkOverlay href="https://example.com/recipes/42" accessibilityLabel="Open the recipe" />,
    );
    assert.match(html, /<a [^>]*href="https:\/\/example\.com\/recipes\/42"/, "a real anchor renders");
    assert.ok(html.includes('aria-label="Open the recipe"'), "the label becomes the aria-label");
  });

  void test("renders no text of its own and no name when none is supplied", async () => {
    const { LinkOverlay } = await loadOverlay();
    const html = await renderToHtml(<LinkOverlay href="https://example.com/plain" />);
    assert.ok(html.includes('href="https://example.com/plain"'), "the href still renders");
    assert.ok(!html.includes("aria-label"), "no accessible name is invented");
  });
});
