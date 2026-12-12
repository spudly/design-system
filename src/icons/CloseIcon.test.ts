/** Per-module test for CloseIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("CloseIcon is the Feather x glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("CloseIcon");
  assert.equal(elements.length, 2, "CloseIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["line", "line"],
    "CloseIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"x1":"18","y1":"6","x2":"6","y2":"18"'),
    "CloseIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"6","y1":"6","x2":"18","y2":"18"'),
    "CloseIcon is missing its line element data",
  );
});
