/** Per-module test for ListIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("ListIcon is the Feather list glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("ListIcon");
  assert.equal(elements.length, 6, "ListIcon carries exactly its glyph's 6 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["line", "line", "line", "line", "line", "line"],
    "ListIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"x1":"8","y1":"6","x2":"21","y2":"6"'),
    "ListIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"8","y1":"12","x2":"21","y2":"12"'),
    "ListIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"8","y1":"18","x2":"21","y2":"18"'),
    "ListIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"3","y1":"6","x2":"3.01","y2":"6"'),
    "ListIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"3","y1":"12","x2":"3.01","y2":"12"'),
    "ListIcon is missing its line element data",
  );
  assert.ok(
    data.includes('"x1":"3","y1":"18","x2":"3.01","y2":"18"'),
    "ListIcon is missing its line element data",
  );
});
