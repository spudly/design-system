/** Per-module test for WarningIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("WarningIcon is the Feather alert-triangle glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("WarningIcon");
  assert.equal(elements.length, 3, "WarningIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "line", "line"],
    "WarningIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes(
      '"d":"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"',
    ),
    "WarningIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"9","x2":"12","y2":"13"'),
    "WarningIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"17","x2":"12.01","y2":"17"'),
    "WarningIcon is missing its line element data",
  );
});
