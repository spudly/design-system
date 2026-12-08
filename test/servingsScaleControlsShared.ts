/** Shared harness for the per-module tests split from servingsScaleControls.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadRecipeDetailPageRuntime as loadRuntime, recipeDetailGuestProps, recipeDetailOwnerProps as ownerProps } from "./recipeDetailFixtures.js";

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
 * 4. Both recipe forms use both controls on the same handlers:
 *    since #1067 the controls live in the "Servings & scale"
 *    bottom sheet both forms open from the servings pill at the
 *    Ingredients heading (the DS-owned preset set is unchanged:
 *    ½× / 1× / 2× / 3× plus Custom) — the page flow itself
 *    renders only the pill, never the stepper or the selector.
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



export async function renderElement(component: unknown, props: Record<string, unknown>): Promise<string> {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  return renderToHtml(React.createElement(component, props));
}

export const scaleOptions = [
  { value: "0.5", label: "½×" },
  { value: "1", label: "1×" },
  { value: "2", label: "2×" },
  { value: "3", label: "3×" },
];

