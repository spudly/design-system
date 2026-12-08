/** Per-module tests split from landingComponents.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import type { TestComponent } from "../../../test/landingComponentsShared.js";

void test("the CTA row treatment lives in StackedButtonRow: stacks narrow, rows on web, never wrapping", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const StackedButtonRow = dist.StackedButtonRow as TestComponent;
  const element = StackedButtonRow({ children: "ctas" });
  assert.equal(element.type, dist.Col, "the row renders a Col");
  assert.equal(
    element.props.flexDirection,
    "web:row",
    "the CTAs stack in a column and row out on web",
  );
  assert.equal(element.props.gap, "m", "the row owns the 12px gap");
  assert.equal(element.props.center, true, "the row centers cross-axis");
  assert.equal(element.props.middle, true, "the row centers main-axis");
  assert.equal(element.props.wrap, undefined, "the CTA row never wraps");
  assert.equal(element.props.children, "ctas", "caller buttons pass through");
});
