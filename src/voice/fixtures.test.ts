/**
 * Tests for the Storybook fixture voice (#1032 tranche 10):
 * the DS ships no default strings, so this fixture object is the
 * complete Voice every story renders against — a missing slot is a
 * compile error by type, and these pins cover the runtime shape:
 * every section is present and non-empty, the string slots carry
 * the established neutral placeholder copy, the function slots
 * interpolate their arguments, and the pseudo-locale variant is
 * derived from the fixture (same section set, transformed strings).
 * Driven against the built module, like the other voice tests.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

type VoiceSection = Record<string, string | ((...args: never[]) => string)>;
type FixtureVoice = Record<string, VoiceSection>;

const fixturesModule = (await import("../../dist/voice/fixtures.js")) as {
  fixtureVoice: FixtureVoice;
  fixtureVoicePseudoLocale: FixtureVoice;
};
const { fixtureVoice, fixtureVoicePseudoLocale } = fixturesModule;

void test("the fixture voice carries every section with at least one slot", () => {
  const sections = Object.keys(fixtureVoice);
  assert.ok(sections.length > 40, `expected the full section set, got ${sections.length}`);
  for (const [section, slots] of Object.entries(fixtureVoice)) {
    assert.ok(Object.keys(slots).length > 0, `section ${section} must not be empty`);
  }
});

void test("the common slots carry the established placeholder copy", () => {
  assert.equal(fixtureVoice.common?.cancelLabel, "Cancel");
  assert.equal(fixtureVoice.common?.saveLabel, "Save");
  assert.equal(fixtureVoice.common?.deleteLabel, "Delete");
  assert.equal(fixtureVoice.common?.loadingLabel, "Loading");
  assert.equal(fixtureVoice.backLink?.label, "Back");
});

void test("function slots interpolate their arguments", () => {
  const activate = fixtureVoice.candidateList?.activateAccessibilityLabel as
    | ((label: string) => string)
    | undefined;
  assert.equal(activate?.("Pancakes"), "Activate Pancakes");
  const selected = fixtureVoice.bulkSelectToolbar?.selectedLabel as
    | ((count: number) => string)
    | undefined;
  assert.equal(selected?.(3), "3 selected");
  const quantity = fixtureVoice.recipeIngredientRowView?.quantityLabel as
    | ((position: number) => string)
    | undefined;
  assert.equal(quantity?.(2), "Ingredient 2 quantity");
  const step = fixtureVoice.recipeInstructionRowView?.stepLabel as
    | ((position: number) => string)
    | undefined;
  assert.equal(step?.(4), "Step 4");
});

void test("every string slot is a non-empty string", () => {
  for (const [section, slots] of Object.entries(fixtureVoice)) {
    for (const [slot, value] of Object.entries(slots)) {
      if (typeof value === "string") {
        assert.notEqual(value, "", `${section}.${slot} must not be empty`);
      } else {
        assert.equal(typeof value, "function", `${section}.${slot} must be a string or a function`);
      }
    }
  }
});

void test("the pseudo-locale variant mirrors the fixture's sections", () => {
  assert.deepEqual(
    Object.keys(fixtureVoicePseudoLocale).sort(),
    Object.keys(fixtureVoice).sort(),
  );
  for (const section of Object.keys(fixtureVoice)) {
    assert.deepEqual(
      Object.keys(fixtureVoicePseudoLocale[section] ?? {}).sort(),
      Object.keys(fixtureVoice[section] ?? {}).sort(),
      `section ${section} must carry the same slots in both variants`,
    );
  }
});
