/** Per-module test for InfoIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("InfoIcon is the Feather info glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("InfoIcon");
  assert.equal(elements.length, 3, "InfoIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["circle", "line", "line"],
    "InfoIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"cx":"12","cy":"12","r":"10"'),
    "InfoIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"16","x2":"12","y2":"12"'),
    "InfoIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"8","x2":"12.01","y2":"8"'),
    "InfoIcon is missing its line element data",
  );
});
