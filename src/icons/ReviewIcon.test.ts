/** Per-module test for ReviewIcon (#1181, split per #1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("ReviewIcon is the official Feather repeat glyph (#1181)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("ReviewIcon");
  assert.equal(elements.length, 4, "ReviewIcon carries the repeat glyph's four elements");
  const data = JSON.stringify(elements);
  assert.ok(data.includes("M3 11V9a4 4 0 0 1 4-4h14"), "missing upper repeat path");
  assert.ok(data.includes("M21 13v2a4 4 0 0 1-4 4H3"), "missing lower repeat path");
});
