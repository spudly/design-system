/**
 * Tests for keyboardActivationHandler (#1032 tranche 8): the
 * shared web keyboard-activation handler for view-based press
 * targets — Enter and Space activate, held-key repeats are
 * swallowed (but still prevent the default), and every other
 * key is ignored entirely.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { keyboardActivationHandler, type KeyboardActivationEvent } from "./keyboardActivation.js";

function fakeEvent(key: string, repeat = false) {
  const state = { prevented: 0 };
  const event: KeyboardActivationEvent = {
    key,
    repeat,
    preventDefault: () => {
      state.prevented += 1;
    },
  };
  return { event, state };
}

void describe("keyboardActivationHandler", () => {
  void test("Enter activates once and prevents the default", () => {
    let activations = 0;
    const handler = keyboardActivationHandler(() => {
      activations += 1;
    });
    const { event, state } = fakeEvent("Enter");
    handler(event);
    assert.equal(activations, 1);
    assert.equal(state.prevented, 1);
  });

  void test("Space activates once and prevents the default (so the page does not scroll)", () => {
    let activations = 0;
    const handler = keyboardActivationHandler(() => {
      activations += 1;
    });
    const { event, state } = fakeEvent(" ");
    handler(event);
    assert.equal(activations, 1);
    assert.equal(state.prevented, 1);
  });

  void test("a held key's repeats prevent the default but never re-fire the callback", () => {
    let activations = 0;
    const handler = keyboardActivationHandler(() => {
      activations += 1;
    });
    const first = fakeEvent(" ");
    handler(first.event);
    const repeat = fakeEvent(" ", true);
    handler(repeat.event);
    const enterRepeat = fakeEvent("Enter", true);
    handler(enterRepeat.event);
    assert.equal(activations, 1, "one press is one activation, however long the key is held");
    assert.equal(repeat.state.prevented, 1, "a held Space must not scroll the page");
    assert.equal(enterRepeat.state.prevented, 1);
  });

  void test("non-activation keys are ignored: no callback, no preventDefault", () => {
    let activations = 0;
    const handler = keyboardActivationHandler(() => {
      activations += 1;
    });
    for (const key of ["Tab", "Escape", "a", "ArrowDown", "Spacebar"]) {
      const { event, state } = fakeEvent(key);
      handler(event);
      assert.equal(state.prevented, 0, `${key} must not be intercepted`);
    }
    assert.equal(activations, 0);
  });

  void test("an event without a repeat flag still activates", () => {
    let activations = 0;
    const handler = keyboardActivationHandler(() => {
      activations += 1;
    });
    handler({
      key: "Enter",
      preventDefault: () => undefined,
    });
    assert.equal(activations, 1, "repeat is optional — its absence is not a repeat");
  });
});
