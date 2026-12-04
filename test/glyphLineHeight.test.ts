/**
 * Regression test for spudly/eciperay#162 (Android: the Recipes and
 * Shared-with-me screens render one giant empty box instead of the
 * filter bar and list).
 *
 * An on-device uiautomator dump (Pixel 8a, app 1.25.0) identified the
 * stretched element as this package's SearchField: its container was
 * 980x1826px — the full content height — and its leading glyph's host
 * view was stretched identically, while every sibling control and the
 * recipe list were absent from the layout entirely. The glyph carried
 * `lineHeight` equal to its font size (36), on the theory that web
 * needed a "36px" string (a unitless lineHeight is read by CSS as a
 * multiplier: 36 at a 36px font is a 1296px line box) while React
 * Native "takes the plain number". The dump disproves the native half:
 * Tamagui's style engine resolves the numeric lineHeight the same
 * multiplying way on Android, so the row exploded there too.
 * CheckboxField's ✓ glyph carried the identical pattern (14 at 14px).
 *
 * Converted from a source scan to runtime checks in #981. The
 * contract now:
 * 1. The typography token scale's lineHeight values are plain
 *    multipliers (tight / normal / relaxed — all below any font
 *    size), never font-size values: asserted on the built tokens.
 * 2. Every registered Tamagui font's lineHeight scale is exactly
 *    its size scale × 1.5 (the `normal` multiplier): asserted on
 *    the config the built `createTamaguiConfig` produces, for
 *    every key of every font — a font-size-valued lineHeight
 *    (the #162 defect form, where lineHeight == size at the
 *    glyph's size) cannot satisfy this.
 * 3. The SearchField search icon is drawn shapes, not a text
 *    glyph: the SSR-rendered field contains no ⌕ character (its
 *    ink is asymmetric inside its em box, so no font size
 *    centers it — design-system#45), and renders its input.
 *
 * Deleted in the conversion (not runtime-observable):
 * - The per-file source scan for fontSize-derived lineHeight
 *   literals across src, and its extractor self-test: the
 *   invariant's observable surface is the token scale and the
 *   registered font config (pinned above); a literal in a
 *   single component is not observable from the built output.
 * - The SearchField GlyphBox / row geometry pins (fixed 44px
 *   glyph box with hidden overflow, the row's minHeight 44
 *   with no fixed height) and the CheckboxField box's hidden
 *   overflow pin: styled-component geometry is not observable
 *   from rendered output. The failure they guard against
 *   happens in Android's Yoga layout, which no JS renderer in
 *   this repo performs.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "./internalDist.js";
import { renderSsr } from "./ssrRuntime.js";

type TypographySurface = {
  fontSize: Record<string, number>;
  lineHeight: Record<string, number>;
};

type FontScale = Record<string, number | { val: number }>;

type TamaguiConfigSurface = {
  fonts: Record<string, { size: FontScale; lineHeight: FontScale }>;
};

type DistSurface = {
  tokens: { typography: TypographySurface };
  createTamaguiConfig: (theme: unknown) => TamaguiConfigSurface;
  baseTheme: unknown;
  SearchField: import("react").ComponentType<Record<string, unknown>>;
  CheckboxField: import("react").ComponentType<Record<string, unknown>>;
};

/** A Tamagui scale value: a plain number or a Variable carrying `val`. */
function scaleValue(value: number | { val: number }): number {
  return typeof value === "number" ? value : value.val;
}

let distPromise: Promise<DistSurface> | undefined;
function loadDist(): Promise<DistSurface> {
  distPromise ??= loadInternalDist() as Promise<DistSurface>;
  return distPromise;
}

void test("the typography lineHeight scale is multipliers, never font-size values", async () => {
  const { tokens } = await loadDist();
  const { fontSize, lineHeight } = tokens.typography;
  assert.deepEqual(lineHeight, { tight: 1.25, normal: 1.5, relaxed: 1.75 });
  const sizes = Object.values(fontSize);
  for (const [name, value] of Object.entries(lineHeight)) {
    assert.ok(
      !sizes.includes(value),
      `lineHeight.${name} (${value}) must not be a font-size value — Tamagui resolves that as a multiplier and the row explodes (eciperay#162)`,
    );
  }
});

void test("every registered font's lineHeight scale is its size scale × 1.5, never size-valued", async () => {
  const { createTamaguiConfig, baseTheme } = await loadDist();
  const config = createTamaguiConfig(baseTheme);
  const fontNames = Object.keys(config.fonts);
  assert.ok(fontNames.length > 0, "the config registers fonts");
  for (const fontName of fontNames) {
    const font = config.fonts[fontName];
    const sizeKeys = Object.keys(font.size);
    assert.ok(sizeKeys.length > 0, `${fontName} carries a size scale`);
    for (const key of sizeKeys) {
      const size = scaleValue(font.size[key]);
      const lineHeight = scaleValue(font.lineHeight[key]);
      assert.equal(
        lineHeight,
        size * 1.5,
        `${fontName} lineHeight[${key}] must be size × 1.5 (the normal multiplier), got ${lineHeight} for size ${size}`,
      );
      assert.notEqual(
        lineHeight,
        size,
        `${fontName} lineHeight[${key}] must not equal its font size (the #162 defect form)`,
      );
    }
  }
});

void test("SearchField renders its search icon as drawn shapes, not the ⌕ text glyph (#45)", async () => {
  const { createElement } = await import("react");
  const { SearchField } = await loadDist();
  const html = await renderSsr(
    createElement(SearchField, { value: "", onChangeText: () => null, placeholder: "Search" }),
    { voice: true, stripStyle: true },
  );
  assert.ok(html.includes("<input"), "the field renders its input");
  assert.ok(
    !html.includes("⌕"),
    "SearchField must not render the ⌕ text glyph — its ink cannot center vertically on Android (design-system#45); the icon is drawn from fixed-dimension shapes instead",
  );
});

void test("CheckboxField still renders its ✓ glyph with no lineHeight style of its own", async () => {
  const { createElement } = await import("react");
  const { CheckboxField } = await loadDist();
  const html = await renderSsr(
    createElement(CheckboxField, { label: "Done", checked: true, onCheckedChange: () => null }),
    { voice: true },
  );
  assert.ok(html.includes("✓"), "the checked box renders its glyph");
  // The glyph's line box comes from the font scale (size × 1.5,
  // pinned above): no element in the rendered output may carry
  // a line-height equal to a font-size value in px (the #162
  // form, e.g. line-height:14px at a 14px font would be a
  // multiplier of 14 in effect — the rendered CSS must only
  // ever carry the scale's computed line-heights).
  for (const match of html.matchAll(/line-height:\s*([\d.]+)px/g)) {
    const value = Number(match[1]);
    assert.ok(
      [18, 21, 24, 27, 30, 36, 45, 54].includes(value),
      `rendered line-height ${value}px is not a font scale line-height (size × 1.5)`,
    );
  }
});
