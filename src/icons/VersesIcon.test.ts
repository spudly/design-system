/** Per-module test for VersesIcon (#1181, split per #1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("VersesIcon is the official Feather book glyph (#1181)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("VersesIcon");
  assert.equal(elements.length, 2, "VersesIcon carries the book's two paths");
  const data = JSON.stringify(elements);
  assert.ok(data.includes("M4 19.5A2.5 2.5 0 0 1 6.5 17H20"), "missing book spine path");
  assert.ok(
    data.includes("M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"),
    "missing book cover path",
  );
  assert.ok(
    !data.includes("M2 3h6a4 4 0 0 1 4 4v14"),
    "VersesIcon must not duplicate RecipesIcon's book-open glyph",
  );
});
