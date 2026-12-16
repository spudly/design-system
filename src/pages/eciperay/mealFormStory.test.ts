/**
 * Tests for mealFormStory (#1032 tranche 9): the shared
 * story scaffolding for the cooking-mode stories — the
 * step-navigation hook starts at its initial step. State
 * transitions run through React state the server renderer
 * never applies, so the update math (clamped stepping) is
 * pinned in source and the returned shapes are pinned
 * through probe renders, following the
 * useCatalogPagination pattern.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadProbeRuntime } from "../../../test/probeRuntime.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/pages/eciperay/mealFormStory.tsx");

type StepHook = (
  stepCount: number,
  initialStep?: number,
) => {
  stepIndex: number;
  setStepIndex: unknown;
  onPrev: unknown;
  onNext: unknown;
};

type StoryModule = {
  useStepNavigation: StepHook;
};

const storyModule = (await import("../../../dist/pages/eciperay/mealFormStory.js")) as StoryModule;
const { useStepNavigation } = storyModule;

/** Render a probe that captures one hook call's return. */
async function capture<T>(useHook: () => T): Promise<T> {
  const { React, renderToString } = await loadProbeRuntime();
  let captured: T | undefined;
  function Probe(): null {
    captured = useHook();
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

void test("the story module exports its step-navigation hook", () => {
  assert.equal(typeof useStepNavigation, "function");
});

void test("the update math: clamped stepping (source)", () => {
  assert.match(
    code,
    /setStepIndex\(\(current\) => Math\.max\(0, current - 1\)\)/,
    "prev clamps at the first step",
  );
  assert.match(
    code,
    /setStepIndex\(\(current\) => Math\.min\(stepCount - 1, current \+ 1\)\)/,
    "next clamps at the last step",
  );
});

void describe("useStepNavigation", () => {
  void test("starts at step 0 by default and at the given initial step otherwise", async () => {
    const fresh = await capture(() => useStepNavigation(5));
    assert.equal(fresh.stepIndex, 0, "the default start is the first step");
    const seeded = await capture(() => useStepNavigation(5, 2));
    assert.equal(seeded.stepIndex, 2, "an initial step seeds the navigation");
    for (const nav of [fresh, seeded]) {
      assert.equal(typeof nav.onPrev, "function");
      assert.equal(typeof nav.onNext, "function");
      assert.equal(
        typeof nav.setStepIndex,
        "function",
        "the raw setter crosses for story controls",
      );
    }
  });
});
