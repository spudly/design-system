/** Per-module test for PlusCircleIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("PlusCircleIcon is the Feather plus-circle glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("PlusCircleIcon");
  assert.equal(elements.length, 3, "PlusCircleIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["circle", "line", "line"],
    "PlusCircleIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"cx":"12","cy":"12","r":"10"'),
    "PlusCircleIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"8","x2":"12","y2":"16"'),
    "PlusCircleIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"8","y1":"12","x2":"16","y2":"12"'),
    "PlusCircleIcon is missing its line element data",
  );
});
