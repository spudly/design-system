/** Per-module test for BackIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("BackIcon is the Feather arrow-left glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("BackIcon");
  assert.equal(elements.length, 2, "BackIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["line", "polyline"],
    "BackIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"x1":"19","y1":"12","x2":"5","y2":"12"'),
    "BackIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"points":"12 19 5 12 12 5"'),
    "BackIcon is missing its polyline element data",
  );
});
