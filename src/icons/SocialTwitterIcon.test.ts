/** Per-module test for SocialTwitterIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SocialTwitterIcon is the Feather twitter glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SocialTwitterIcon");
  assert.equal(elements.length, 1, "SocialTwitterIcon carries exactly its glyph's 1 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path"],
    "SocialTwitterIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes(
      '"d":"M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"',
    ),
    "SocialTwitterIcon is missing its path element data",
  );
});
