/** Per-module test for ThumbsDownIcon (#1205 review round, split per #1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("ThumbsDownIcon is the official Feather thumbs-down glyph (#1205)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("ThumbsDownIcon");
  assert.equal(elements.length, 1, "ThumbsDownIcon carries the thumbs-down glyph's single path");
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes("M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3z"),
    "missing thumbs-down hand path",
  );
  assert.ok(
    data.includes("m7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"),
    "missing thumbs-down cuff path",
  );
});
