/**
 * Disabled contract for RadioOptionGroup (#801): follows the established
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

const code = codeOf("src/widgets/form/RadioOptionGroup.tsx");
const stories = codeOf("src/widgets/form/RadioOptionGroup.stories.tsx");
void test("RadioOptionGroup declares disabled defaulting false (#801)", () => {
  assert.match(code, /disabled\?: boolean/);
  assert.match(code, /disabled = false/);
});
void test("disabled disables the whole group and every option, dimmed (#801)", () => {
  assert.match(code, /disabled=\{disabled\}/);
  assert.match(code, /opacity=\{disabled \? 0\.5 : 1\}/);
  assert.match(code, /aria-disabled=\{disabled \|\| undefined\}/);
});
void test("a disabled group never forwards a selection; its labels carry no press handler (#801)", () => {
  assert.match(code, /if \(disabled\) \{\s*return;/);
  assert.match(code, /disabled\s*\?\s*undefined/);
});
void test("RadioOptionGroup has a Disabled story (#801)", () => {
  assert.match(stories, /export const Disabled/);
  assert.match(stories, /disabled/);
});
