/** Per-module test for SocialYoutubeIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SocialYoutubeIcon is the Feather youtube glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SocialYoutubeIcon");
  assert.equal(elements.length, 2, "SocialYoutubeIcon carries exactly its glyph's 2 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "polyline"],
    "SocialYoutubeIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes(
      '"d":"M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"',
    ),
    "SocialYoutubeIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"points":"9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"'),
    "SocialYoutubeIcon is missing its polyline element data",
  );
});
