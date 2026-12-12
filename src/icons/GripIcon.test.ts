/** Per-module test for GripIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("GripIcon is the Feather grip-vertical (six-dot) glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("GripIcon");
  assert.equal(elements.length, 6, "GripIcon carries exactly its glyph's 6 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["circle", "circle", "circle", "circle", "circle", "circle"],
    "GripIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"cx":"9","cy":"5","r":"1"'),
    "GripIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"cx":"15","cy":"5","r":"1"'),
    "GripIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"cx":"9","cy":"12","r":"1"'),
    "GripIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"cx":"15","cy":"12","r":"1"'),
    "GripIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"cx":"9","cy":"19","r":"1"'),
    "GripIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"cx":"15","cy":"19","r":"1"'),
    "GripIcon is missing its circle element data",
  );
});
