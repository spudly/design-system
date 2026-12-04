/**
 * Disabled contract for SelectField (#801): follows the established
 * Slider/StarRatingInput disabled treatment — `disabled?: boolean`
 * defaulting false, root/control opacity 0.5, handlers guarded,
 * and the disabled state announced via accessibilityState /
 * aria-disabled as appropriate for the control.
 *
 * Source scan, matching this repo's other component contract
 * tests; comments are stripped first so prose cannot satisfy
 * the patterns.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
function codeOf(rel: string) {
  const source = readFileSync(join(here, "../../..", rel), "utf8");
  return source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

const code = codeOf("src/widgets/form/SelectField.tsx");
const stories = codeOf("src/widgets/form/SelectField.stories.tsx");
void test("SelectField declares disabled defaulting false (#801)", () => {
  assert.match(code, /disabled\?: boolean/);
  assert.match(code, /disabled = false/);
});
void test("disabled passes to the select primitive and its trigger, dimmed (#801)", () => {
  assert.match(code, /disabled=\{disabled\}/);
  assert.match(code, /opacity=\{disabled \? 0\.5 : 1\}/);
  assert.match(code, /aria-disabled=\{disabled \|\| undefined\}/);
});
void test("a disabled select never forwards a value change (#801)", () => {
  assert.match(code, /if \(disabled\) \{\s*return;/);
});
void test("SelectField has a Disabled story (#801)", () => {
  assert.match(stories, /export const Disabled/);
  assert.match(stories, /disabled: true/);
});

/**
 * Touch-sheet panel contract (#991): on touch-capable web the
 * Adapt platform="touch" path is active, Select.Content renders
 * bare, and the options live in the Sheet — so the Sheet must carry
 * its panel surface. In Tamagui v3 that surface is Sheet.Container
 * (the v2 Sheet.Frame successor): it supplies the frame sizing the
 * sheet measures and the visible panel. Without it the options
 * rendered as unpositioned bare text over the page.
 */
void test("the touch sheet wraps its contents in a Sheet.Container panel (#991)", () => {
  assert.match(code, /styled\(Sheet\.Container/);
  assert.match(code, /<StyledSheetContainer>\s*<Sheet\.ScrollView>\s*<Adapt\.Contents \/>/);
});
void test("the sheet container carries the DS surface treatment (#991)", () => {
  assert.match(code, /backgroundColor: "\$surface"/);
  assert.match(code, /borderColor: "\$borderColor"/);
  assert.match(code, /borderTopLeftRadius: tokens\.radii\.lg/);
  assert.match(code, /borderTopRightRadius: tokens\.radii\.lg/);
});
void test("the sheet fits its content instead of snapping to a fixed height (#991)", () => {
  assert.match(code, /snapPointsMode="fit"/);
});
