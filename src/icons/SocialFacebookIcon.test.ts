/** Per-module test for SocialFacebookIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SocialFacebookIcon is the Feather facebook glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SocialFacebookIcon");
  assert.equal(elements.length, 1, "SocialFacebookIcon carries exactly its glyph's 1 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path"],
    "SocialFacebookIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"'),
    "SocialFacebookIcon is missing its path element data",
  );
});
