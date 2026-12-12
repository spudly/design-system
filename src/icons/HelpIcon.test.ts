/** Per-module test for HelpIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("HelpIcon is the Feather help-circle glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("HelpIcon");
  assert.equal(elements.length, 3, "HelpIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["circle", "path", "line"],
    "HelpIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"cx":"12","cy":"12","r":"10"'),
    "HelpIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"d":"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"'),
    "HelpIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"17","x2":"12.01","y2":"17"'),
    "HelpIcon is missing its line element data",
  );
});
