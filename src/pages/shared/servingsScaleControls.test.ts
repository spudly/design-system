/**
 * Contract test for spudly/design-system#73: the recipe pages'
 * servings/scale controls — clear current value, one-tap changes,
 * and no layout jumps when values change — with the SAME props
 * contract (servings value, scale value, change handlers), so the
 * app wiring does not change.
 *
 * Stephen's decision (2026-10-24) extends the rework: the goal is
 * choosing any arbitrary multiplier or number of servings, so
 * stepping is no longer the only way to reach a large batch.
 *
 * The contract:
 * 1. NumberStepper's value is directly enterable when a caller
 *    passes `editable`: the value renders as a numeric TEXT field
 *    (not `type="number"` — browsers add native spin buttons to
 *    number inputs, duplicating the stepper's own −/+ buttons,
 *    #181); without `editable` the value is read-only text.
 * 2. The stepper's −/+ buttons are named from the label
 *    ("Decrease Servings" / "Increase Servings") unless the
 *    caller overrides the names through the accessibility-label
 *    props.
 * 3. The scale selector is PresetValueSelector (#119 dedupe):
 *    one row of preset toggle buttons plus a Custom slot; a
 *    non-preset value renders the Custom slot showing the
 *    formatted applied value (the page's formatCustomValue
 *    appends the multiplier sign).
 * 4. Both recipe panels use both controls on the same handlers:
 *    the owner form's details panel and the guest form's shared
 *    ingredients panel render the inline Servings stepper and
 *    the Scale selector with the DS-owned preset set
 *    (½× / 1× / 2× / 3× plus Custom).
 *
 * Converted from source scans to runtime checks in #981: the
 * controls and both page forms are SSR-rendered from the built
 * output and the rendered HTML is asserted. Deleted: the
 * fixed-width / flex-share / no-wrap layout pins (styling
 * geometry is not runtime-observable in SSR output), the
 * typed-entry commit pins (snapping, clamping, invalid-entry
 * rejection — committing requires driving blur/submit events
 * through a DOM interaction harness the repo does not have),
 * and the #315 blur-guard internals (relatedTarget containment
 * and the native press-in suppression are interaction state,
 * not rendered output).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

let runtimePromise: Promise<Record<string, unknown>> | undefined;
function loadRuntime(): Promise<Record<string, unknown>> {
  runtimePromise ??= (async () => {
    const { makeRenderToHtml } = await import("../../../test/wholePageFlow.js");
    const reactModule = (await import("react")) as { default: unknown };
    const React = reactModule.default as { createElement: (...args: unknown[]) => unknown };
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const { loadInternalDist } = await import("../../../test/internalDist.js");
    const dist: Record<string, unknown> = await loadInternalDist();
    const page = (await import("../../../dist/pages/eciperay/RecipeDetailPage.js")) as Record<
      string,
      unknown
    >;
    const runtime: Record<string, unknown> = {
      React,
      renderToString: serverModule.renderToString,
      TamaguiProvider,
      ...dist,
      RecipeDetailPage: page.RecipeDetailPage,
    };
    runtime.renderToHtml = makeRenderToHtml(() => Promise.resolve(runtime));
    return runtime;
  })();
  return runtimePromise;
}

async function renderElement(component: unknown, props: Record<string, unknown>): Promise<string> {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  return renderToHtml(React.createElement(component, props));
}

const scaleOptions = [
  { value: "0.5", label: "½×" },
  { value: "1", label: "1×" },
  { value: "2", label: "2×" },
  { value: "3", label: "3×" },
];

void test("NumberStepper renders its label, value, and label-generated button names", async () => {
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
  assert.ok(html.includes('inputmode="numeric"'), "the field asks for the numeric keyboard");
});

void test("PresetValueSelector renders the presets and the Custom slot, the preset selected", async () => {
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

function ownerProps(): Record<string, unknown> {
  return {
    state: "ready",
    overview: {
      title: "Tuscan Chicken",
      servingsLabel: "4",
      cookingHref: "/recipes/1/cook",
      tags: [],
    },
    ingredients: {
      servings: 4,
      onServingsChange: () => {
        /* noop */
      },
      scaleValue: "1",
      onScaleChange: () => {
        /* noop */
      },
      ingredients: [],
    },
    instructions: { instructions: [] },
    history: { cookLogs: [] },
    nutrition: {
      state: "unavailable",
      onEstimatePress: () => {
        /* noop */
      },
    },
  };
}

void test("the owner form renders the inline editable Servings stepper and the Scale selector", async () => {
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.RecipeDetailPage, ownerProps());
  assert.ok(html.includes("Servings"), "the servings stepper renders in the details panel");
  assert.ok(html.includes("Decrease Servings"), "the stepper's buttons are named from its label");
  assert.ok(html.includes("<input"), "the page's servings stepper is directly editable");
  assert.ok(html.includes("Scale"), "the scale selector renders beside its label");
  for (const label of ["½×", "1×", "2×", "3×", "Custom"]) {
    assert.ok(html.includes(label), `the page's scale preset set includes ${label}`);
  }
});

void test("the guest form renders the same controls through the shared ingredients panel", async () => {
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.RecipeDetailPage, {
    state: "ready",
    viewer: "signedOut",
    overview: {
      title: "Tuscan Chicken",
      servingsLabel: "4",
      tags: [],
    },
    ctas: { variant: "signedOut" },
    onSignUpPress: () => {
      /* noop */
    },
    onClonePress: () => {
      /* noop */
    },
    onGetAppPress: () => {
      /* noop */
    },
    ingredients: {
      servings: 4,
      onServingsChange: () => {
        /* noop */
      },
      scaleValue: "1",
      onScaleChange: () => {
        /* noop */
      },
      ingredients: [],
    },
    instructions: { instructions: [] },
  });
  assert.ok(html.includes("Servings"), "the guest servings stepper renders");
  assert.ok(html.includes("Scale"), "the guest scale selector renders");
  for (const label of ["½×", "1×", "2×", "3×", "Custom"]) {
    assert.ok(html.includes(label), `the guest scale preset set includes ${label}`);
  }
});
