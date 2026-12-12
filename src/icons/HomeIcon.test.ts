/** Per-module test for HomeIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("HomeIcon is the Feather home glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("HomeIcon");
  assert.equal(elements.length, 2, "HomeIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "polyline"],
    "HomeIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"'),
    "HomeIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"points":"9 22 9 12 15 12 15 22"'),
    "HomeIcon is missing its polyline element data",
  );
});
