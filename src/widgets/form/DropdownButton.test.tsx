/**
 * Tests for DropdownButton (#1032 tranche 8): the
 * props-described dropdown trigger — a DS Button with the
 * label, the optional leading icon, and the disclosure
 * chevron flipping with the open state, carrying
 * aria-haspopup="dialog" and the expanded state. Outside a
 * Dropdown it stays a plain closed button (the context is
 * optional); inside one, its press focuses the trigger and
 * toggles through the context (pinned in source — the
 * Dropdown family's own suite renders the composed shell).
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

const code = readCode("src/widgets/form/DropdownButton.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  DropdownButton: dist.DropdownButton as TestComponent,
}));

void test("DropdownButton is exported from the built internal widgets barrel as a forwardRef", async () => {
  const dist = await loadInternalDist();
  assert.ok(
    ["function", "object"].includes(typeof dist.DropdownButton) && dist.DropdownButton !== null,
    "DropdownButton must be exported (forwardRef components are objects)",
  );
  assert.match(code, /export const DropdownButton = forwardRef</, "the trigger forwards its ref");
});

void test("the trigger composes Button with the chevron, haspopup, and expanded state (source)", () => {
  assert.match(code, /const glyphSizes = \{\s+sm: 18,\s+md: 20,\s+lg: 24,\s+\} as const;/, "glyph size follows the Button size steps");
  assert.match(
    code,
    /<CollapsibleIcon key="chevron" isOpen=\{open\} size=\{glyphSize\} color=\{chevronInk\} \/>/,
    "the disclosure chevron flips with the open state",
  );
  assert.match(code, /aria-haspopup="dialog"/, "the trigger advertises its dialog panel");
  assert.match(code, /accessibilityState=\{\{ expanded: open \}\}/, "the expanded state rides the Button");
  assert.match(code, /const open = context\?\.open \?\? false;/, "outside a Dropdown the trigger is closed");
  assert.match(code, /context\?\.toggle\(\);/, "a press toggles through the Dropdown context");
  assert.match(code, /target\?\.focus\?\.\(\);/, "activation focuses the trigger before toggling");
  assert.match(code, /variant = "secondary"/, "a menu trigger defaults to the secondary variant");
  assert.match(code, /size = "md"/, "the trigger defaults to the medium size");
  assert.match(
    code,
    /useVariantGlyphInk\(variant, ghost\)/,
    "the chevron ink matches the variant's label ink",
  );
});

void describe("DropdownButton SSR (outside a Dropdown)", () => {
  void test("renders the label as a closed dialog-haspopup button", async () => {
    const { DropdownButton } = await loadRuntime();
    const html = await renderToHtml(<DropdownButton label="Sort options" />);
    assert.ok(html.includes("Sort options"), "the label renders");
    assert.match(html, /aria-haspopup="dialog"/, "the trigger advertises its panel");
    assert.match(html, /aria-expanded="false"/, "with no context the trigger reports closed");
  });

  void test("an icon-only trigger renders its accessibility label as the name", async () => {
    const { DropdownButton } = await loadRuntime();
    const html = await renderToHtml(
      <DropdownButton icon="more" accessibilityLabel="Recipe actions" />,
    );
    assert.ok(
      html.includes('aria-label="Recipe actions"'),
      "the required label names the icon-only trigger",
    );
  });
});
