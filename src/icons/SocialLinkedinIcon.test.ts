/** Per-module test for SocialLinkedinIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SocialLinkedinIcon is the Feather linkedin glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SocialLinkedinIcon");
  assert.equal(elements.length, 3, "SocialLinkedinIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "rect", "circle"],
    "SocialLinkedinIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4V8h4"'),
    "SocialLinkedinIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"x":"2","y":"9","width":"4","height":"12"'),
    "SocialLinkedinIcon is missing its rect element data",
  );
  assert.ok(
    data.includes('"cx":"4","cy":"4","r":"2"'),
    "SocialLinkedinIcon is missing its circle element data",
  );
});
