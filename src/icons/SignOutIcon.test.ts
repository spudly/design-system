/** Per-module test for SignOutIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SignOutIcon is the Feather log-out glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SignOutIcon");
  assert.equal(elements.length, 3, "SignOutIcon carries exactly its glyph's 3 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path", "polyline", "line"],
    "SignOutIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes('"d":"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"'),
    "SignOutIcon is missing its path element data",
  );
  assert.ok(
    data.includes('"points":"16 17 21 12 16 7"'),
    "SignOutIcon is missing its polyline element data",
  );
  assert.ok(
    data.includes('"x1":"21","y1":"12","x2":"3","y2":"12"'),
    "SignOutIcon is missing its line element data",
  );
});
