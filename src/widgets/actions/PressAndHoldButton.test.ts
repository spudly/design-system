/**
 * Contract tests for PressAndHoldButton (#1177 speedbump):
 * a dangerous action activates only after a sustained hold.
 *
 * The framework-free helpers have their own per-module tests
 * (pressAndHoldTracker.test.ts, pressAndHoldVisualState.test.ts).
 * The component wiring — press-in starts, press-out cancels,
 * keyboard hold, the fired-once guard, the no-op ordinary
 * press, and the progress feedback — is pinned by source
 * contract over the component, in the repo's contract test
 * idiom, plus an SSR render check.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import { readCode } from "../../../test/sourceRead.js";
import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

void describe("pressAndHoldButtonComponent", () => {
  const source = readCode("src/widgets/actions/PressAndHoldButton.tsx");

  void test("an ordinary press never activates; only the completed hold calls onHoldComplete once", () => {
    assert.match(source, /onPress=\{\(\) => \{/);
    assert.match(source, /if \(firedRef\.current\) return;/);
    assert.match(source, /firedRef\.current = true;/);
    assert.match(source, /completeRef\.current\(\)/);
  });

  void test("mouse/touch press-in starts the hold and press-out cancels and resets it", () => {
    assert.match(source, /onPressIn=\{startHold\}/);
    assert.match(source, /onPressOut=\{cancelHold\}/);
    assert.match(source, /tracker\(\)\.cancel\(\)/);
    assert.match(source, /setProgress\(0\)/);
  });

  void test("keyboard holding Space or Enter starts the hold; key-up cancels it", () => {
    assert.match(source, /key === " " \|\| key === "Enter"/);
    assert.match(source, /onKeyDown=/);
    assert.match(source, /onKeyUp=/);
    assert.match(source, /if \(!event\.repeat\) startHold\(\)/);
  });

  void test("holding shows progress feedback with progressbar semantics and an accessible hint", () => {
    assert.match(source, /progressAccessibilityLabel \?\? `\$\{children\} hold progress`/);
    assert.match(
      source,
      /accessibilityHint="Press and hold until the progress completes to activate\."/,
    );
    const fill = readCode("src/widgets/actions/pressAndHoldFill.ts");
    assert.match(fill, /accessibilityRole: "progressbar"/);
    assert.match(fill, /now: percent/);
  });

  void test("the button itself is the progress bar: a fill behind the label fills it from the left", () => {
    assert.doesNotMatch(source, /<ProgressBar/);
    assert.match(source, /<View\s+\{\.\.\.pressAndHoldFillProps\(/);
    assert.match(source, /overflow="hidden"/);
    assert.match(source, /pressAndHoldVisualState\(progress, completed\)/);
    const fill = readCode("src/widgets/actions/pressAndHoldFill.ts");
    assert.match(fill, /width: `\$\{percent\}[%]/);
  });

  void test("the status line transitions copy per state as a polite live region, success-styled on completion", () => {
    assert.match(source, /pressAndHoldStatusText\(visualState, progress\)/);
    assert.match(source, /accessibilityLiveRegion="polite"/);
    assert.match(source, /visualState === "completed" \? "success" : "hint"/);
  });

  void test("the completed status ink is the dark-aware $successText role, not the success variant's fixed step", () => {
    // The Text success variant's fixed success8 step is ~2.2:1 on
    // the dark background; $successText lightens in dark themes.
    assert.match(source, /visualState === "completed" \? \{ color: "\$successText" \} : \{\}/);
  });

  void test("completion dwells at full progress before resetting, instead of resetting instantly", () => {
    assert.match(source, /setProgress\(1\)/);
    assert.match(source, /setCompleted\(true\)/);
    assert.match(source, /PRESS_AND_HOLD_COMPLETED_DWELL_MS/);
    assert.match(source, /dwellRef\.current = setTimeout/);
  });

  void test("a disabled button cannot start a hold", () => {
    assert.match(
      source,
      /if \(disabled \|\| firedRef\.current \|\| tracker\(\)\.isHolding\(\)\) return;/,
    );
    assert.match(source, /disabled=\{disabled\}/);
  });

  void test("ConfirmActionView renders the hold button only when a hold duration is set, forwarding its disabled gate", () => {
    const view = readCode("src/views/eciperay/ConfirmActionView.tsx");
    assert.match(view, /confirmHoldDurationMs \? \(/);
    assert.match(view, /<PressAndHoldButton/);
    assert.match(view, /disabled=\{pending \|\| confirmDisabled\}/);
    assert.match(view, /onHoldComplete=\{onConfirm\}/);
    assert.match(view, /holdDurationMs=\{confirmHoldDurationMs\}/);
  });

  void test("SSR: renders a real button carrying its label", async () => {
    const { React, dist } = await loadSsrCore();
    const PressAndHoldButton = dist.PressAndHoldButton as (
      props: Record<string, unknown>,
    ) => ReactNode;
    const html = await renderSsr(
      React.createElement(PressAndHoldButton, { onHoldComplete: () => {} }, "Delete account"),
      { stripStyle: true },
    );
    assert.ok(html.includes("<button"), "renders a real button element");
    assert.ok(html.includes("Delete account"), "the label renders");
    assert.ok(
      html.includes("Press and hold to activate"),
      "the resting status line renders, so the hold affordance is present before any interaction",
    );
  });

  void test("SSR: a completed seed renders the full fill status as Activated", async () => {
    const { React, dist } = await loadSsrCore();
    const PressAndHoldButton = dist.PressAndHoldButton as (
      props: Record<string, unknown>,
    ) => ReactNode;
    const html = await renderSsr(
      React.createElement(
        PressAndHoldButton,
        { onHoldComplete: () => {}, initialCompleted: true },
        "Delete account",
      ),
      { stripStyle: true },
    );
    assert.ok(html.includes("Activated"), "the completed status renders");
  });
});
