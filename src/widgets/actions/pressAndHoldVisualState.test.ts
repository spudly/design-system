/**
 * Unit tests for the PressAndHoldButton visual-state helpers
 * (#1183): resting/holding/completed derivation, the status
 * copy for each state, and the completed dwell band. The
 * helpers are framework-free, so they are tested directly
 * against the built surface.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";

type Runtime = {
  pressAndHoldVisualState: (progress: number, completed: boolean) => string;
  pressAndHoldStatusText: (state: string, progress?: number) => string;
  PRESS_AND_HOLD_COMPLETED_DWELL_MS: number;
};

async function loadRuntime(): Promise<Runtime> {
  return (await loadInternalDist()) as unknown as Runtime;
}

void describe("pressAndHoldVisualState", () => {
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
