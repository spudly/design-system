/**
 * Tests for mealFormStory (#1032 tranche 9): the shared
 * story scaffolding for the meal form pages — the servings
 * hooks hand back the initial maps untouched with one
 * handler per map, the step-navigation hook starts at its
 * initial step, and `formStoryOf` builds a one-render story
 * whose render mounts exactly the form with the given
 * props. State transitions run through React state the
 * server renderer never applies, so the update math
 * (per-recipe merge, clamped stepping) is pinned in source
 * and the returned shapes are pinned through probe renders,
 * following the useCatalogPagination pattern.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/pages/eciperay/mealFormStory.tsx");

type ServingsHook = (
  initialCook: Record<string, number>,
  initialEat: Record<string, number>,
) => {
  servingsByRecipeId: Record<string, number>;
  servingsToEatByRecipeId: Record<string, number>;
  onServingsChange: unknown;
  onServingsToEatChange: unknown;
};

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
  useServingsByRecipe: ServingsHook;
  useStepNavigation: StepHook;
  formStoryOf: (
    Form: unknown,
    props?: Record<string, unknown>,
  ) => { render: () => unknown };
};

const storyModule = (await import("../../../dist/pages/eciperay/mealFormStory.js")) as StoryModule;
const { useServingsByRecipe, useStepNavigation, formStoryOf } = storyModule;

type ProbeRuntime = {
  React: typeof import("react");
  renderToString: (element: import("react").ReactNode) => string;
};

let probeRuntimePromise: Promise<ProbeRuntime> | undefined;
function loadProbeRuntime(): Promise<ProbeRuntime> {
  probeRuntimePromise ??= (async () => {
    const reactModule = await import("react");
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: ProbeRuntime["renderToString"];
    };
    return { React: reactModule.default, renderToString };
  })();
  return probeRuntimePromise;
}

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

void test("the story module exports its two hooks and the story builder", () => {
  assert.equal(typeof useServingsByRecipe, "function");
  assert.equal(typeof useStepNavigation, "function");
  assert.equal(typeof formStoryOf, "function");
});

void test("the update math: per-recipe merges and clamped stepping (source)", () => {
  assert.match(
    code,
    /setServingsByRecipeId\(\(current\) => \(\{ \.\.\.current, \[recipeId\]: servings \}\)\)/,
    "a cook edit merges the one recipe into the cook map",
  );
  assert.match(
    code,
    /setServingsToEatByRecipeId\(\(current\) => \(\{ \.\.\.current, \[recipeId\]: servings \}\)\)/,
    "an eat edit merges the one recipe into the eat map",
  );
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

void describe("useServingsByRecipe", () => {
  void test("returns the initial maps untouched, with one handler per map", async () => {
    const initialCook = { alpha: 4, beta: 2 };
    const initialEat = { alpha: 3 };
    const result = await capture(() => useServingsByRecipe(initialCook, initialEat));
    assert.deepEqual(result.servingsByRecipeId, initialCook, "the cook map starts as given");
    assert.deepEqual(result.servingsToEatByRecipeId, initialEat, "the eat map starts as given");
    assert.equal(typeof result.onServingsChange, "function", "the cook handler is returned");
    assert.equal(typeof result.onServingsToEatChange, "function", "the eat handler is returned");
    assert.notEqual(
      result.onServingsChange,
      result.onServingsToEatChange,
      "cook and eat edits are separate handlers (#659)",
    );
  });

  void test("empty initial maps come back empty", async () => {
    const result = await capture(() => useServingsByRecipe({}, {}));
    assert.deepEqual(result.servingsByRecipeId, {});
    assert.deepEqual(result.servingsToEatByRecipeId, {});
  });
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
      assert.equal(typeof nav.setStepIndex, "function", "the raw setter crosses for story controls");
    }
  });
});

void describe("formStoryOf", () => {
  void test("builds a story whose render mounts the form once with the given props", async () => {
    const { React } = await loadProbeRuntime();
    function FakeForm(): null {
      return null;
    }
    const props = { title: "Story Sentinel", servings: 4 };
    const story = formStoryOf(FakeForm, props);
    assert.equal(typeof story.render, "function", "the story carries its render");
    const element = story.render() as {
      type: unknown;
      props: { children: { type: unknown; props: Record<string, unknown> } };
    };
    assert.equal(element.type, React.Fragment, "the render wraps the form in a fragment");
    const child = element.props.children;
    assert.equal(child.type, FakeForm, "the render mounts exactly the given form");
    assert.deepEqual(child.props, props, "the story's props cross to the form unchanged");
  });

  void test("omitted props default to an empty props object", async () => {
    function FakeForm(): null {
      return null;
    }
    const story = formStoryOf(FakeForm);
    const element = story.render() as {
      props: { children: { props: Record<string, unknown> } };
    };
    assert.deepEqual(element.props.children.props, {}, "no props in, no props on the form");
  });
});
