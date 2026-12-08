/**
 * Disabled contract for NumberStepper (#801): follows the established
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
import { loadRecipeDetailPageRuntime as loadRuntime } from "../../../test/recipeDetailFixtures.js";
import * as servingsScaleControls from "../../../test/servingsScaleControlsShared.js";
import * as formControlsError from "../../../test/formControlsErrorShared.js";

const code = codeOf("src/widgets/form/NumberStepper.tsx");
const stories = codeOf("src/widgets/form/NumberStepper.stories.tsx");
void test("NumberStepper declares disabled defaulting false (#801)", () => {
  assert.match(code, /disabled\?: boolean/);
  assert.match(code, /disabled = false/);
});
void test("disabled dims the stepper and disables both buttons and the editable field (#801)", () => {
  assert.match(code, /opacity=\{disabled \? 0\.5 : 1\}/);
  assert.match(code, /disabled=\{disabled \|\| !canDecrement\}/);
  assert.match(code, /disabled=\{disabled \|\| !canIncrement\}/);
  assert.match(code, /disabled=\{disabled\}/);
});
void test("a disabled stepper never changes or commits a value (#801)", () => {
  assert.match(code, /if \(disabled\) \{\s*return;/);
});
void test("NumberStepper has a Disabled story (#801)", () => {
  assert.match(stories, /export const Disabled/);
  assert.match(stories, /disabled: true/);
});

void test("NumberStepper renders its label, value, and label-generated button names", async () => {
  const { renderElement } = servingsScaleControls;
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.NumberStepper, {
    label: "Servings",
    layout: "inline",
    value: 4,
    min: 1,
    onChange: () => {
      /* noop */
    },
  });
  assert.ok(html.includes("Servings"), "the label renders");
  assert.ok(html.includes("4"), "the current value renders");
  assert.ok(html.includes("Decrease Servings"), "the − button is named from the label");
  assert.ok(html.includes("Increase Servings"), "the + button is named from the label");
  assert.ok(
    !html.includes("<input"),
    "without `editable` the value is read-only text, not a field",
  );
});

void test("NumberStepper button names accept accessibility-label overrides", async () => {
  const { renderElement } = servingsScaleControls;
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.NumberStepper, {
    label: "Servings",
    value: 4,
    onChange: () => {
      /* noop */
    },
    decreaseAccessibilityLabel: "Fewer servings",
    increaseAccessibilityLabel: "More servings",
  });
  assert.ok(html.includes("Fewer servings"), "the decrease override wins");
  assert.ok(html.includes("More servings"), "the increase override wins");
  assert.ok(!html.includes("Decrease Servings"), "the generated name is replaced, not added");
});

void test("editable NumberStepper renders a numeric text input, never a number input (#181)", async () => {
  const { renderElement } = servingsScaleControls;
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.NumberStepper, {
    label: "Servings",
    layout: "inline",
    value: 4,
    min: 1,
    editable: true,
    onChange: () => {
      /* noop */
    },
  });
  assert.ok(html.includes("<input"), "the editable value renders as a field");
  assert.ok(html.includes('type="text"'), "web renders an input[type=text]");
  assert.ok(!html.includes('type="number"'), "web must not render an input[type=number] (#181)");
  // Tamagui's SSR output renders the React prop name verbatim —
  // `inputMode="numeric"` (camelCase), not the lowercase HTML
  // attribute spelling — and that is the rendered form that asks
  // for the numeric keyboard.
  assert.ok(html.includes('inputMode="numeric"'), "the field asks for the numeric keyboard");
});


void test("SSR: NumberStepper gains the same Alert error treatment (#804)", async () => {
  const { loadRuntime, renderToHtml, assertAlertError } = formControlsError;
  const { NumberStepper } = await loadRuntime();
  const html = await renderToHtml(
    <NumberStepper
      id="servings"
      label="Servings"
      value={0}
      onChange={() => null}
      error="At least 1."
    />,
  );
  assertAlertError(html, "At least 1.", "NumberStepper");
  assert.ok(
    html.includes('aria-describedby="servings-error"'),
    "NumberStepper: the group describes itself by the error id",
  );
});
