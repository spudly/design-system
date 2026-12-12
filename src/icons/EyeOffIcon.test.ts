/** Per-module test for EyeOffIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("EyeOffIcon is the Feather eye-off glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("EyeOffIcon");
  assert.equal(elements.length, 2, "EyeOffIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "line"],
    "EyeOffIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes(
      '"d":"M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"',
    ),
    "EyeOffIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"x1":"1","y1":"1","x2":"23","y2":"23"'),
    "EyeOffIcon is missing its line element data",
  );
});
