/** Per-module test for SearchIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SearchIcon is the Feather search glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SearchIcon");
  assert.equal(elements.length, 2, "SearchIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["circle", "line"],
    "SearchIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"cx":"11","cy":"11","r":"8"'),
    "SearchIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"x1":"21","y1":"21","x2":"16.65","y2":"16.65"'),
    "SearchIcon is missing its line element data",
  );
});
