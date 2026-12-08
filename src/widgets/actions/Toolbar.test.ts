/** Per-module tests split from shellComponents.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import type { TestComponent } from "../../../test/shellComponentsShared.js";

void test("the shell components are exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  for (const name of ["SectionHeading", "Toolbar"]) {
    assert.equal(
      typeof dist[name],
      "function",
      `${name} must be exported from the internal components barrel`,
    );
  }
});

void test("Toolbar owns the pinned bar's inset, gap, wrap, and hairline divider", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const Toolbar = dist.Toolbar as TestComponent;
  const element = Toolbar({ children: "bar content" });
  assert.equal(element.type, dist.Row, "the bar renders a Row (#746 Option B: no styled root)");
  assert.equal(element.props.wrap, true, "the bar wraps");
  assert.equal(element.props.middle, true, "the bar centers its items vertically");
  assert.equal(element.props.gap, "s", "the bar owns its gap");
  assert.equal(element.props.px, "l", "the bar owns its horizontal inset");
  assert.equal(element.props.py, "m", "the bar owns its vertical inset");
  assert.equal(element.props.borderBottomWidth, 1, "the bar carries the hairline divider");
  const tokens = dist.tokens as { colors: { gray: { gray2: string } } };
  assert.equal(
    element.props.borderBottomColor,
    tokens.colors.gray.gray2,
    "the divider is the gray2 hairline",
  );
  assert.equal(element.props.children, "bar content", "caller content passes through");
});
