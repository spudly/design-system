/** Per-module tests split from icons.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("AdminIcon is the official Feather shield glyph (#1110)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("AdminIcon");
  // shield: a single path — the shield outline tapering to a
  // point at the bottom center.
  assert.equal(elements.length, 1, "AdminIcon carries exactly the shield's one path");
  assert.equal(elements[0]?.kind, "path", "AdminIcon's glyph is a path");
  assert.ok(
    JSON.stringify(elements).includes("M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"),
    "AdminIcon is missing the Feather shield path data",
  );
});
