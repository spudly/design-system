/**
 * Contract test for PresetValueSelector (spudly/design-system#119,
 * the dedupe PR): the preset-or-custom value selector — the
 * Button-based successor to the recipedetail tranche's
 * EditableChipGroup, rebuilt when the chip components were
 * retired (buttons everywhere).
 *
 * The behavior contract (parsing, commit rules, the selected
 * custom value, presets leaving editing) is pinned in
 * servingsScaleControls.test.ts and pageWebAria.test.ts; the
 * pins here hold the component's shape: exported from the
 * internal components barrel, presets and the custom slot rendered as
 * Button's toggle form, the editor swapped in place of the
 * custom button, and the committed value flowing through the
 * same onChange as the presets.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode, readRepoFile } from "../../../test/sourceRead.js";
import { loadRecipeDetailPageRuntime as loadRuntime } from "../../../test/recipeDetailFixtures.js";
import * as servingsScaleControls from "../../../test/servingsScaleControlsShared.js";
import * as formControlsError from "../../../test/formControlsErrorShared.js";

const code = readCode("src/widgets/form/PresetValueSelector.tsx");

void test("PresetValueSelector is exported from the built internal components barrel", async () => {
  const dist = (await import("../../../dist/widgets/form/PresetValueSelector.js")) as Record<string, unknown>;
  assert.equal(
    typeof dist.PresetValueSelector,
    "function",
    "PresetValueSelector must be exported from the internal components barrel",
  );
});

void test("the selector is a labeled preset row of toggle buttons plus the editable custom slot", () => {
  // The row is programmatically named by its label (the
  // NumberStepper group pattern), so the toggles announce what
  // they set.
  assert.match(code, /\{\.\.\.groupRoleProps\}/);
  assert.match(code, /platformAccessibilityProps\(\{ accessibilityLabel: label \}\)/);
  assert.match(code, /selected=\{value === option\.value\}/, "presets are toggle buttons");
  assert.match(
    code,
    /\{isCustomEditing \? \(/,
    "the editor replaces the custom button while editing",
  );
  assert.match(
    code,
    /<TextField\s+disabled=\{disabled\}\s+accessibilityLabel=\{customAccessibilityLabel\}/,
  );
  assert.match(
    code,
    /onChange\(String\(parsed\)\)/,
    "a committed custom entry flows through the presets' onChange",
  );
  assert.match(
    code,
    /onBlur=\{handleCustomBlur\}/,
    "the editor's blur is guarded so a move to a preset cannot commit the draft (#315)",
  );
  assert.ok(!code.includes("Chip"), "no chip component survives in the selector");
});

void test("the custom slot keeps the widened share that keeps its label on one line (#327)", () => {
  // At the old flex 0.25 share the custom slot was ~68px wide at
  // the ~430px Android VR capture width — too narrow for the
  // small Button's horizontal padding plus the "Custom" label,
  // which wrapped mid-word and made the button taller than the
  // preset row. The widened share is the fix; shrinking it back
  // reintroduces the wrap.
  assert.match(code, /<Row grow=\{0\.35\} shrink style=\{\{ flexBasis: 0 \}\}>/);
  assert.match(code, /<Row grow shrink gap=/, "the preset row keeps the remaining share");
});

void test("disabled declares, dims, and disables presets, the custom slot, and its editor (#801)", () => {
  assert.match(code, /disabled\?: boolean/);
  assert.match(code, /disabled = false/);
  assert.match(code, /opacity=\{disabled \? 0\.5 : 1\}/);
  assert.match(code, /disabled=\{disabled\}/);
  assert.match(code, /if \(disabled\) \{\s*return;/);
});
void test("PresetValueSelector has a Disabled story (#801)", () => {
  const stories = readRepoFile("src/widgets/form/PresetValueSelector.stories.tsx");
  assert.match(stories, /export const Disabled/);
  assert.match(stories, /disabled/);
});

void test("PresetValueSelector renders the presets and the Custom slot, the preset selected", async () => {
  const { renderElement, scaleOptions } = servingsScaleControls;
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.PresetValueSelector, {
    label: "Scale",
    options: scaleOptions,
    value: "1",
    onChange: () => {
      /* noop */
    },
    customLabel: "Custom",
    customAccessibilityLabel: "Custom scale",
    formatCustomValue: (custom: string) => `${custom}×`,
  });
  for (const label of ["Scale", "½×", "1×", "2×", "3×", "Custom"]) {
    assert.ok(html.includes(label), `the selector renders ${label}`);
  }
  assert.ok(html.includes("Custom scale"), "the custom slot carries its accessible name");
});

void test("a non-preset scale renders the Custom slot showing the formatted applied value", async () => {
  const { renderElement, scaleOptions } = servingsScaleControls;
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.PresetValueSelector, {
    label: "Scale",
    options: scaleOptions,
    value: "4",
    onChange: () => {
      /* noop */
    },
    customLabel: "Custom",
    customAccessibilityLabel: "Custom scale",
    formatCustomValue: (custom: string) => `${custom}×`,
  });
  assert.ok(html.includes("4×"), "the selected custom button shows the applied value (e.g. 4×)");
});

void test("SSR: PresetValueSelector gains the same Alert error treatment (#804)", async () => {
  const { loadRuntime, renderToHtml, assertAlertError } = formControlsError;
  const { PresetValueSelector } = await loadRuntime();
  const html = await renderToHtml(
    <PresetValueSelector
      id="scale"
      label="Scale"
      options={[{ value: "1", label: "1×" }]}
      value="1"
      onChange={() => null}
      customLabel="Custom"
      customAccessibilityLabel="Custom scale"
      error="Choose a scale."
    />,
  );
  assertAlertError(html, "Choose a scale.", "PresetValueSelector");
  assert.ok(
    html.includes('aria-describedby="scale-error"'),
    "PresetValueSelector: the group describes itself by the error id",
  );
});
