/** Per-module test for SuccessIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SuccessIcon is the Feather check-circle glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SuccessIcon");
  assert.equal(elements.length, 2, "SuccessIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "polyline"],
    "SuccessIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M22 11.08V12a10 10 0 1 1-5.93-9.14"'),
    "SuccessIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"points":"22 4 12 14.01 9 11.01"'),
    "SuccessIcon is missing its polyline element data",
  );
});
