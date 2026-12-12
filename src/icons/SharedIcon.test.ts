/** Per-module test for SharedIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SharedIcon is the Feather users glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SharedIcon");
  assert.equal(elements.length, 4, "SharedIcon carries exactly its glyph's 4 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "circle", "path", "path"],
    "SharedIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"'),
    "SharedIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"cx":"9","cy":"7","r":"4"'),
    "SharedIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"d":"M23 21v-2a4 4 0 0 0-3-3.87"'),
    "SharedIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"d":"M16 3.13a4 4 0 0 1 0 7.75"'),
    "SharedIcon is missing its path element data",
  );
});
