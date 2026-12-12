/** Per-module test for CollapsedIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("CollapsedIcon is the Feather chevron-down glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("CollapsedIcon");
  assert.equal(elements.length, 1, "CollapsedIcon carries exactly its glyph's 1 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["polyline"],
    "CollapsedIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"points":"6 9 12 15 18 9"'),
    "CollapsedIcon is missing its polyline element data",
  );
});
