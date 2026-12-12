/** Per-module test for ShareIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("ShareIcon is the Feather share (tray-and-arrow) glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("ShareIcon");
  assert.equal(elements.length, 3, "ShareIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "polyline", "line"],
    "ShareIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"'),
    "ShareIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"points":"16 6 12 2 8 6"'),
    "ShareIcon is missing its polyline element data",
  );
  assert.ok(
    data.includes('"x1":"12","y1":"2","x2":"12","y2":"15"'),
    "ShareIcon is missing its line element data",
  );
});
