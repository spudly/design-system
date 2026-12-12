/** Per-module test for TrashIcon (#1205 review round, split per #1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("TrashIcon is the official Feather trash-2 glyph (#1205)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("TrashIcon");
  assert.equal(elements.length, 4, "TrashIcon carries the trash-2 glyph's four elements");
  const data = JSON.stringify(elements);
  assert.ok(data.includes('"points":"3 6 5 6 21 6"'), "missing trash lid polyline");
  assert.ok(
    data.includes("M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"),
    "missing trash body path",
  );
});
