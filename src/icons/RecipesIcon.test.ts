/** Per-module test for RecipesIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("RecipesIcon is the Feather book-open glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("RecipesIcon");
  assert.equal(elements.length, 2, "RecipesIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "path"],
    "RecipesIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"'),
    "RecipesIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"d":"M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"'),
    "RecipesIcon is missing its path element data",
  );
});
