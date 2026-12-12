/**
 * Tests for useRecipeFormStoryProps (#1032 tranche 9): the
 * shared story scaffolding (#979 tranche 2) that drives
 * RecipeFormPage from recipeFormFixture with controlled field
 * state. The hook is driven through a probe component rendered
 * with react-dom/server and its returned RecipeFormPageProps
 * are captured: every fixture field seeds its prop, every
 * change handler is a distinct function, and the submit
 * contract is the shells' "Save Changes" noop. State updates
 * after mount are effect/setState territory the server
 * renderer cannot observe, so the per-field setter wiring is
 * pinned in source.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/pages/shared/recipeFormStory.ts");

type FormProps = Record<string, unknown>;

const storyModule = (await import("../../../dist/pages/shared/recipeFormStory.js")) as {
  useRecipeFormStoryProps: () => FormProps;
};
const fixtureModule =
  (await import("../../../dist/pages/shared/fixtures/recipeFormFixture.js")) as {
    recipeFormFixture: Record<string, unknown>;
  };
const { recipeFormFixture } = fixtureModule;

async function captureProps(): Promise<FormProps> {
  const reactModule = await import("react");
  const React = reactModule.default;
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: (element: unknown) => string;
  };
  let captured: FormProps | undefined;
  function Probe(): null {
    captured = storyModule.useRecipeFormStoryProps();
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

void test("the hook is exported from the built pages/shared module", () => {
  assert.equal(typeof storyModule.useRecipeFormStoryProps, "function");
});

void test("every fixture field seeds its controlled prop", async () => {
  const props = await captureProps();
  for (const field of [
    "title",
    "description",
    "servings",
    "prepTimeMin",
    "cookTimeMin",
    "sourceUrl",
  ]) {
    assert.equal(props[field], recipeFormFixture[field], `${field} starts at the fixture value`);
  }
  assert.deepEqual(
    props.tagIds,
    recipeFormFixture.tagIds,
    "the selected tags seed from the fixture",
  );
  assert.equal(
    props.tagOptions,
    recipeFormFixture.tagOptions,
    "the tag options are the fixture's own array, not a copy",
  );
});

void test("each field carries its own change handler and the submit contract is fixed", async () => {
  const props = await captureProps();
  const handlers = [
    "onTitleChange",
    "onDescriptionChange",
    "onServingsChange",
    "onPrepTimeMinChange",
    "onCookTimeMinChange",
    "onSourceUrlChange",
    "onTagIdsChange",
  ];
  for (const name of handlers) {
    assert.equal(typeof props[name], "function", `${name} is a function`);
  }
  assert.equal(
    new Set(handlers.map((name) => props[name])).size,
    handlers.length,
    "no two fields share a setter — each field's state is independent",
  );
  assert.equal(props.submitLabel, "Save Changes", "both edit shells submit under the same label");
  assert.equal(typeof props.onSubmit, "function");
  assert.equal((props.onSubmit as () => unknown)(), undefined, "the story submit is a noop");
});

void test("each useState is seeded from the fixture and returned as its field's setter (source)", () => {
  for (const field of [
    "title",
    "description",
    "servings",
    "prepTimeMin",
    "cookTimeMin",
    "sourceUrl",
    "tagIds",
  ]) {
    assert.match(
      code,
      new RegExp(String.raw`useState(?:<string\[\]>)?\(fixture\.${field}\)`),
      `${field} state seeds from the fixture`,
    );
  }
  assert.match(code, /onTitleChange: setTitle/, "the title setter returns as onTitleChange");
  assert.match(code, /onTagIdsChange: setTagIds/, "the tag setter returns as onTagIdsChange");
  assert.match(code, /recipeFormFixture/, "the single fixture is the hook's only data source");
});
