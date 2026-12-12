/** Per-module test for FavoriteIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("FavoriteIcon is the Feather heart glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("FavoriteIcon");
  assert.equal(elements.length, 1, "FavoriteIcon carries exactly its glyph's 1 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path"],
    "FavoriteIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes(
      '"d":"M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"',
    ),
    "FavoriteIcon is missing its path element data",
  );
});
