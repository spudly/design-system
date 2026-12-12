/** Per-module test for MinusCircleIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("MinusCircleIcon is the Feather minus-circle glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("MinusCircleIcon");
  assert.equal(elements.length, 2, "MinusCircleIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["circle", "line"],
    "MinusCircleIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"cx":"12","cy":"12","r":"10"'),
    "MinusCircleIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"x1":"8","y1":"12","x2":"16","y2":"12"'),
    "MinusCircleIcon is missing its line element data",
  );
});
