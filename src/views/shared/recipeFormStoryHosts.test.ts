/**
 * Tests for recipeFormStoryHosts (#1032 tranche 9): the
 * stateful story hosts (#1056) for the recipe form's dialog
 * slots. The hooks are driven through probe components
 * rendered with react-dom/server and their initial props are
 * captured: the crop host starts on the centred 720x480 rect
 * inside the 1200x800 story image with its intent handlers,
 * and the linking host starts on step 1 of 3 with step 1's
 * links (ing-1, ing-4) checked. The shared step bodies and
 * ingredient names are asserted as data — the ids the host
 * derives are `ing-<position>` in form order. Post-mount
 * state transitions (nudges, toggles, step moves) run through
 * setState, which the server renderer cannot observe; the
 * clamp/step math behind them is pinned in source.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/views/shared/recipeFormStoryHosts.tsx");

type Hosts = {
  useCropStoryProps: () => Record<string, unknown>;
  useLinkingWalkthroughProps: () => Record<string, unknown>;
  linkingStepBodies: string[];
  linkingIngredientNames: string[];
};

const hosts = (await import("../../../dist/views/shared/recipeFormStoryHosts.js")) as Hosts;

async function captureHook<T>(hook: () => T): Promise<T> {
  const reactModule = await import("react");
  const React = reactModule.default;
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: (element: unknown) => string;
  };
  let captured: T | undefined;
  function Probe(): null {
    captured = hook();
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

void test("the shared walk-through data: three step bodies and four ingredients, all distinct copy", () => {
  assert.equal(hosts.linkingStepBodies.length, 3);
  assert.equal(new Set(hosts.linkingStepBodies).size, 3, "each step body is its own step's text");
  assert.ok(hosts.linkingStepBodies.every((body) => body.length > 0));
  assert.deepEqual(hosts.linkingIngredientNames, [
    "Chicken thighs",
    "Olive oil",
    "Tomato sauce",
    "Smoked paprika",
  ]);
});

void test("the crop host starts centred on the story image at its natural size", async () => {
  const props = await captureHook(hosts.useCropStoryProps);
  assert.equal(typeof props.imageUri, "string");
  assert.ok((props.imageUri as string).length > 0, "the crop view gets the wide story image");
  assert.equal(props.imageWidth, 1200, "the geometry crosses in the image's natural pixels");
  assert.equal(props.imageHeight, 800);
  assert.deepEqual(
    props.cropRect,
    { x: 240, y: 160, width: 720, height: 480 },
    "the initial rect is the centred 60% crop",
  );
  for (const handler of ["onNudge", "onGrow", "onShrink", "onApply", "onCancel"]) {
    assert.equal(typeof props[handler], "function", `${handler} is bound`);
  }
  assert.equal((props.onApply as () => unknown)(), undefined, "apply is a story noop");
  assert.equal((props.onCancel as () => unknown)(), undefined, "cancel is a story noop");
});

void test("the linking host starts on step one with that step's links checked", async () => {
  const props = await captureHook(hosts.useLinkingWalkthroughProps);
  assert.equal(props.stepIndex, 0);
  assert.equal(props.stepCount, hosts.linkingStepBodies.length, "the walk spans every step body");
  assert.equal(props.stepBody, hosts.linkingStepBodies[0], "the first step's body is shown");
  const ingredients = props.ingredients as { id: string; name: string; checked: boolean }[];
  assert.deepEqual(
    ingredients.map((option) => option.id),
    ["ing-1", "ing-2", "ing-3", "ing-4"],
    "link ids are ing-<position> in form order",
  );
  assert.deepEqual(
    ingredients.map((option) => option.name),
    hosts.linkingIngredientNames,
    "options carry the shared ingredient names in order",
  );
  assert.deepEqual(
    ingredients.map((option) => option.checked),
    [true, false, false, true],
    "step one's seeded links are the chicken and the paprika",
  );
  for (const handler of ["onToggleIngredient", "onPreviousStep", "onNextStep", "onDone"]) {
    assert.equal(typeof props[handler], "function", `${handler} is bound`);
  }
  assert.equal((props.onDone as () => unknown)(), undefined, "done is a story noop");
});

void test("the crop math steps by 5% of the image and clamps inside it (source)", () => {
  assert.match(
    code,
    /STEP_X = Math\.round\(CROP_IMAGE_WIDTH \* 0\.05\)/,
    "the nudge step is 5% across",
  );
  assert.match(
    code,
    /STEP_Y = Math\.round\(CROP_IMAGE_HEIGHT \* 0\.05\)/,
    "the nudge step is 5% down",
  );
  assert.match(
    code,
    /Math\.min\(Math\.max\(rect\.width, 40\), CROP_IMAGE_WIDTH\)/,
    "width clamps to [40, image]",
  );
  assert.match(code, /CROP_IMAGE_WIDTH - width/, "x clamps so the rect stays inside the image");
  assert.match(code, /Math\.max\(0, index - 1\)/, "previous step clamps at the first step");
  assert.match(
    code,
    /Math\.min\(linkingStepBodies\.length - 1, index \+ 1\)/,
    "next step clamps at the last",
  );
});
