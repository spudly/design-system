/**
 * Unit tests for the PressAndHoldButton hold tracker (#1177
 * speedbump): an incomplete hold never completes, a completed
 * hold completes exactly at its duration, and a release
 * (cancel) resets progress to zero. The clock is
 * framework-free, so it is tested directly against the built
 * surface.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";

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
  PRESS_AND_HOLD_DEFAULT_DURATION_MS: number;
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
});
