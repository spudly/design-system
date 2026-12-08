/** Shared harness for the per-module tests split from shellComponents.test.ts (#1103). */
import "./registerSvgStub.js";

/**
 * Contract tests for the shipped shell/heading components of
 * the #119 dedupe set: SectionHeading (the canonical section
 * heading) and Toolbar (the recipedetail tranche's pinned bar).
 * Each owns its treatment outright — the pins hold the
 * treatments and the built-barrel exports. (ScreenShell, the
 * set's fixed-shell frame, was retired by #741: its frame is
 * inlined into RecipeDetailPage and ScrollShell, and its pins
 * moved with it. StatusMessage retired into CenteredText,
 * src/widgets/content/CenteredText.test.ts, in the dedupe.)
 *
 * Converted from source scans to runtime checks in #981:
 * Toolbar is called directly and the Row it returns is
 * inspected — the bar's inset, gap, wrap, and hairline divider
 * ARE the props on that element; SectionHeading's heading
 * semantics are asserted on its SSR-rendered output. Deleted:
 * the ToolbarProps Omit scan and SectionHeading's
 * no-padding scan — the prop shape is enforced by the
 * TypeScript build, not a test, and a padding absence is not
 * observable from rendered output.
 */



export type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};
export type TestComponent = (props: Record<string, unknown>) => TestElement;

