/** Per-module test for MoreIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("MoreIcon is the Feather more-vertical glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("MoreIcon");
  assert.equal(elements.length, 3, "MoreIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["circle", "circle", "circle"],
    "MoreIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"cx":"12","cy":"12","r":"1"'),
    "MoreIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"cx":"12","cy":"5","r":"1"'),
    "MoreIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"cx":"12","cy":"19","r":"1"'),
    "MoreIcon is missing its circle element data",
  );
});
