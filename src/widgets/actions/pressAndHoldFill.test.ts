/**
 * Unit tests for pressAndHoldFillProps (#1184 fix round 2):
 * the in-button fill covers the elapsed fraction of the button
 * from the left and carries progressbar semantics.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { pressAndHoldFillProps } from "./pressAndHoldFill.js";

void describe("pressAndHoldFillProps", () => {
  void test("the fill width is the rounded progress percent", () => {
    assert.equal(pressAndHoldFillProps(0, "Hold progress").width, "0%");
    assert.equal(pressAndHoldFillProps(0.5, "Hold progress").width, "50%");
    assert.equal(pressAndHoldFillProps(0.876, "Hold progress").width, "88%");
    assert.equal(pressAndHoldFillProps(1, "Hold progress").width, "100%");
  });

  void test("the fill is an absolute, non-interactive dark shade pinned to the left edge", () => {
    const props = pressAndHoldFillProps(0.5, "Hold progress");
    assert.equal(props.position, "absolute");
    assert.equal(props.left, 0);
    assert.equal(props.top, 0);
    assert.equal(props.bottom, 0);
    assert.equal(props.backgroundColor, "rgba(0, 0, 0, 0.22)");
    assert.equal(props.pointerEvents, "none");
  });

  void test("the fill carries progressbar semantics with the current percent", () => {
    const props = pressAndHoldFillProps(0.5, "Delete account hold progress") as Record<
      string,
      unknown
    >;
    const serialized = JSON.stringify(props);
    assert.ok(serialized.includes("progressbar"), "a progressbar role is present");
    assert.ok(serialized.includes("50"), "the current value is present");
    assert.ok(
      serialized.includes("Delete account hold progress"),
      "the accessible name is present",
    );
  });
});
