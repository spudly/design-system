/** Per-module test for ExpandedIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("ExpandedIcon is the Feather chevron-up glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("ExpandedIcon");
  assert.equal(elements.length, 1, "ExpandedIcon carries exactly its glyph's 1 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["polyline"],
    "ExpandedIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"points":"18 15 12 9 6 15"'),
    "ExpandedIcon is missing its polyline element data",
  );
});
