/**
 * Tests for DragHandleView (#1032 tranche 9): the DS-rendered
 * drag grip (#878) — only the GripIcon visual, centered, and
 * exposed to assistive tech as a labeled image; the view
 * claims no interactive role and takes no drag props (hosts
 * own the gesture). The component is called directly and its
 * element tree inspected (the DetailRow pattern), because
 * the grip's icon module does not load under the SSR harness.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/views/eciperay/DragHandleView.tsx");

type HandleElement = {
  type: unknown;
  props: Record<string, unknown> & { children: { type: unknown } };
};

void test("DragHandleView is exported from the built internal per-component view surface", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.DragHandleView, "function", "DragHandleView must be exported");
});

void test("the grip is the DS GripIcon centered in a Center, with no listeners or drag props (source)", () => {
  assert.match(code, /<GripIcon \/>/, "the visual is the six-dot GripIcon");
  assert.match(code, /<Center/, "the grip is centered in its slot");
  assert.match(code, /accessibilityRole: "image"/, "the grip is exposed as an image, not a control");
  assert.ok(!code.includes("onPress"), "no press handling — the host's activator owns interaction");
  assert.ok(!code.includes("onDrag"), "no drag handling enters the view");
});

void test("the default accessible name is 'Drag to reorder' and the only child is the grip", async () => {
  const dist = (await loadInternalDist()) as unknown as {
    DragHandleView: (props: { accessibilityLabel?: string }) => HandleElement;
    Center: unknown;
  };
  const element = dist.DragHandleView({});
  assert.equal(element.type, dist.Center, "the root is the DS Center");
  assert.ok(
    JSON.stringify(element.props).includes("Drag to reorder"),
    "the default label names the gesture the grip affords",
  );
  assert.equal(typeof element.props.children.type, "function", "the single child is the grip icon component");
});

void test("a caller-supplied label replaces the default", async () => {
  const dist = (await loadInternalDist()) as unknown as {
    DragHandleView: (props: { accessibilityLabel?: string }) => HandleElement;
  };
  const element = dist.DragHandleView({ accessibilityLabel: "Reorder step 3" });
  const serialized = JSON.stringify(element.props);
  assert.ok(serialized.includes("Reorder step 3"), "the custom label reaches the surface");
  assert.ok(!serialized.includes("Drag to reorder"), "the default does not leak through");
});
