/** Per-module test for BookmarkIcon (#1205 review round, split per #1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("BookmarkIcon is the official Feather bookmark glyph (#1205)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("BookmarkIcon");
  assert.equal(elements.length, 1, "BookmarkIcon carries the bookmark glyph's single path");
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes("M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"),
    "missing bookmark path",
  );
});
