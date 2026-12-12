/** Per-module test for SocialGithubIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SocialGithubIcon is the Feather github glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SocialGithubIcon");
  assert.equal(elements.length, 1, "SocialGithubIcon carries exactly its glyph's 1 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path"],
    "SocialGithubIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes(
      '"d":"M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"',
    ),
    "SocialGithubIcon is missing its path element data",
  );
});
