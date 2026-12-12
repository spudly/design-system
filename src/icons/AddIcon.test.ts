/** Per-module test for AddIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("AddIcon is the Feather plus glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("AddIcon");
  assert.equal(elements.length, 2, "AddIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["line", "line"],
    "AddIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"x1":"12","y1":"5","x2":"12","y2":"19"'),
    "AddIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"5","y1":"12","x2":"19","y2":"12"'),
    "AddIcon is missing its line element data",
  );
});
