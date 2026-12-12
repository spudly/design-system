/** Per-module test for ErrorIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("ErrorIcon is the Feather alert-circle glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("ErrorIcon");
  assert.equal(elements.length, 3, "ErrorIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["circle", "line", "line"],
    "ErrorIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"cx":"12","cy":"12","r":"10"'),
    "ErrorIcon is missing its circle element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"8","x2":"12","y2":"12"'),
    "ErrorIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"16","x2":"12.01","y2":"16"'),
    "ErrorIcon is missing its line element data",
  );
});
