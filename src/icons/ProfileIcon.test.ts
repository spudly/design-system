/** Per-module test for ProfileIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("ProfileIcon is the Feather user glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("ProfileIcon");
  assert.equal(elements.length, 2, "ProfileIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "circle"],
    "ProfileIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"'),
    "ProfileIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"cx":"12","cy":"7","r":"4"'),
    "ProfileIcon is missing its circle element data",
  );
});
