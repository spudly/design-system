/** Per-module test for TagsIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("TagsIcon is the Feather tag glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("TagsIcon");
  assert.equal(elements.length, 2, "TagsIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "line"],
    "TagsIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes(
      '"d":"M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"',
    ),
    "TagsIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"x1":"7","y1":"7","x2":"7.01","y2":"7"'),
    "TagsIcon is missing its line element data",
  );
});
