/** Per-module tests split from layoutComponents.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import type { TestComponent } from "../../../test/layoutComponentsShared.js";

void test("Center centers a single child on boolean dimensions, with a semantic fill variant", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const Center = dist.Center as TestComponent;
  // #746 (Option B): no styled root — the booleans translate to
  // Col's semantic props: horizontal is the cross axis (center,
  // or stretch when off), vertical the main axis (middle, or
  // top when off), and fill is flex: 1's grow/shrink translation.
  const centered = Center({ children: "notice" });
  assert.equal(centered.type, dist.Col, "Center renders a Col");
  assert.equal(centered.props.center, true, "horizontal centering defaults on");
  assert.equal(centered.props.middle, true, "vertical centering defaults on");
  assert.equal(centered.props.grow, undefined, "no fill by default");
  const off = Center({ children: "notice", horizontal: false, vertical: false });
  assert.equal(off.props.stretch, true, "horizontal off stretches the cross axis");
  assert.equal(off.props.top, true, "vertical off top-aligns the main axis");
  const filled = Center({ children: "notice", fill: true });
  assert.equal(filled.props.grow, true, "fill grows to the parent's offered height");
  assert.equal(filled.props.shrink, true, "fill also shrinks (the flex: 1 translation)");
});

void test("the retired filter-bar shells stay off the built surface", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    dist.FilterBar,
    undefined,
    "FilterBar was this tranche's local shell — the #119 dedupe subsumed it into the shared catalog filter bar (itself removed in the #973 rework) and it must not survive as package API",
  );
  assert.equal(
    dist.SearchRow,
    undefined,
    "SearchRow duplicated FieldRow except for its stretch alignment — the #481 consolidation folded it into FieldRow and it must not survive as package API",
  );
  assert.equal(
    dist.ChoiceRow,
    undefined,
    "ChoiceRow was this tranche's local chooser row — the #119 dedupe retired it with the chips and it must not survive as package API",
  );
});
