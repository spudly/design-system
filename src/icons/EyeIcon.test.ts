/** Per-module test for EyeIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("EyeIcon is the Feather eye glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("EyeIcon");
  assert.equal(elements.length, 2, "EyeIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "circle"],
    "EyeIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"'),
    "EyeIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"cx":"12","cy":"12","r":"3"'),
    "EyeIcon is missing its circle element data",
  );
});
