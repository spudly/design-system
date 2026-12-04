/**
 * Disabled contract for ColorPickerField (#801): follows the established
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
import { test } from "node:test";

import { readCode as codeOf } from "../../../test/sourceRead.js";

const code = codeOf("src/widgets/form/ColorPickerField.tsx");
const stories = codeOf("src/widgets/form/ColorPickerField.stories.tsx");
void test("ColorPickerField declares disabled defaulting false (#801)", () => {
  assert.match(code, /disabled\?: boolean/);
  assert.match(code, /disabled = false/);
});
void test("disabled dims the group and disables every swatch (#801)", () => {
  assert.match(code, /opacity=\{disabled \? 0\.5 : 1\}/);
  assert.match(code, /disabled=\{disabled\}/);
  assert.match(code, /accessibilityState: \{ disabled \}/);
  assert.match(code, /aria-disabled=\{disabled \|\| undefined\}/);
});
void test("disabled swatches leave the focus order and carry no press handler (#801)", () => {
  assert.match(code, /tabIndex=\{disabled \? -1 : 0\}/);
  assert.match(code, /disabled\s*\?\s*undefined/);
});
void test("ColorPickerField has a Disabled story (#801)", () => {
  assert.match(stories, /export const Disabled/);
  assert.match(stories, /disabled: true/);
});
