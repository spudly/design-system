/** Per-module test for SocialInstagramIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SocialInstagramIcon is the Feather instagram glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SocialInstagramIcon");
  assert.equal(elements.length, 3, "SocialInstagramIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["rect", "path", "line"],
    "SocialInstagramIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"x":"2","y":"2","width":"20","height":"20","rx":"5","ry":"5"'),
    "SocialInstagramIcon is missing its rect element data",
  );
  assert.ok(
    data.includes('"d":"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"'),
    "SocialInstagramIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"x1":"17.5","y1":"6.5","x2":"17.51","y2":"6.5"'),
    "SocialInstagramIcon is missing its line element data",
  );
});
