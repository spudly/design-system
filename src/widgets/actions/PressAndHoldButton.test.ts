/**
 * Contract tests for PressAndHoldButton (#1177 speedbump):
 * a dangerous action activates only after a sustained hold.
 *
 * The hold clock is framework-free, so its behavior is unit
 * tested directly against the built surface: an incomplete
 * hold never completes, a completed hold completes exactly at
 * its duration, and a release (cancel) resets progress to
 * zero. The #1183 visual-state helpers are unit tested the
 * same way: resting/holding/completed derivation and the
 * status copy for each state. The component wiring — press-in starts, press-out
 * cancels, keyboard hold, the fired-once guard, the no-op
 * ordinary press, and the progress feedback — is pinned by
 * source contract over the component, in the repo's contract
 * test idiom, plus an SSR render check.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import { readCode } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

type Tracker = {
  start: (now: number) => void;
  cancel: () => void;
  progressAt: (now: number) => number;
  isHolding: () => boolean;
};
type Runtime = {
  createPressAndHoldTracker: (durationMs: number) => Tracker;
  holdProgressForElapsed: (elapsedMs: number, durationMs: number) => number;
  isHoldComplete: (elapsedMs: number, durationMs: number) => boolean;
  pressAndHoldVisualState: (progress: number, completed: boolean) => string;
  pressAndHoldStatusText: (state: string, progress?: number) => string;
  PRESS_AND_HOLD_DEFAULT_DURATION_MS: number;
  PRESS_AND_HOLD_COMPLETED_DWELL_MS: number;
};

async function loadRuntime(): Promise<Runtime> {
  return (await loadInternalDist()) as unknown as Runtime;
}

void describe("pressAndHoldTracker", () => {
  void test("an incomplete hold does not complete and releasing resets it", async () => {
    const { createPressAndHoldTracker, isHoldComplete } = await loadRuntime();
    const tracker = createPressAndHoldTracker(1800);
    tracker.start(1000);
    assert.equal(tracker.progressAt(1900), 0.5);
    assert.equal(isHoldComplete(900, 1800), false);
    tracker.cancel();
    assert.equal(tracker.progressAt(2800), 0, "release resets progress to zero");
    assert.equal(tracker.isHolding(), false);
  });

  void test("a completed hold reaches 1 exactly at its duration and clamps beyond it", async () => {
    const { createPressAndHoldTracker, isHoldComplete, holdProgressForElapsed } =
      await loadRuntime();
    const tracker = createPressAndHoldTracker(1800);
    tracker.start(0);
    assert.equal(tracker.progressAt(1800), 1);
    assert.equal(tracker.progressAt(99_999), 1, "progress clamps at 1");
    assert.equal(isHoldComplete(1800, 1800), true);
    assert.equal(holdProgressForElapsed(-5, 1800), 0, "progress clamps at 0");
  });

  void test("a second start while holding is ignored (key repeats do not restart the hold)", async () => {
    const { createPressAndHoldTracker } = await loadRuntime();
    const tracker = createPressAndHoldTracker(1800);
    tracker.start(0);
    tracker.start(1700);
    assert.equal(tracker.progressAt(1800), 1);
  });

  void test("the default hold duration is within Stephen's 1.5–2s band", async () => {
    const { PRESS_AND_HOLD_DEFAULT_DURATION_MS } = await loadRuntime();
    assert.ok(PRESS_AND_HOLD_DEFAULT_DURATION_MS >= 1500);
    assert.ok(PRESS_AND_HOLD_DEFAULT_DURATION_MS <= 2000);
  });

  void test("visual state: resting at zero, holding above zero, completed wins over progress", async () => {
    const { pressAndHoldVisualState } = await loadRuntime();
    assert.equal(pressAndHoldVisualState(0, false), "resting");
    assert.equal(pressAndHoldVisualState(0.5, false), "holding");
    assert.equal(pressAndHoldVisualState(1, true), "completed");
    assert.equal(pressAndHoldVisualState(0, true), "completed");
  });

  void test("status copy transitions resting → holding (with percent) → completed", async () => {
    const { pressAndHoldStatusText } = await loadRuntime();
    assert.equal(pressAndHoldStatusText("resting"), "Press and hold to activate");
    assert.equal(pressAndHoldStatusText("holding", 0.5), "Keep holding — 50%");
    assert.equal(pressAndHoldStatusText("holding", 0.999), "Keep holding — 100%");
    assert.equal(pressAndHoldStatusText("completed", 1), "Activated");
  });

  void test("the completed dwell is long enough to read but short", async () => {
    const { PRESS_AND_HOLD_COMPLETED_DWELL_MS } = await loadRuntime();
    assert.ok(PRESS_AND_HOLD_COMPLETED_DWELL_MS >= 1000);
    assert.ok(PRESS_AND_HOLD_COMPLETED_DWELL_MS <= 3000);
  });
});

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
    assert.match(source, /<ProgressBar/);
    assert.match(source, /value=\{Math\.round\(progress \* 100\)\}/);
    assert.match(source, /accessibilityLabel=\{progressAccessibilityLabel/);
    assert.match(
      source,
      /accessibilityHint="Press and hold until the progress completes to activate\."/,
    );
  });

  void test("the progress bar is always rendered, so the resting state already reads as press-and-hold", () => {
    assert.doesNotMatch(source, /progress > 0 \? \(/);
    assert.match(source, /pressAndHoldVisualState\(progress, completed\)/);
  });

  void test("the status line transitions copy per state as a polite live region, success-styled on completion", () => {
    assert.match(source, /pressAndHoldStatusText\(visualState, progress\)/);
    assert.match(source, /accessibilityLiveRegion="polite"/);
    assert.match(source, /visualState === "completed" \? "success" : "hint"/);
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

  void test("SSR: a completed seed renders the full bar status as Activated", async () => {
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
