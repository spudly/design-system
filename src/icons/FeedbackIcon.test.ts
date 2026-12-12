/** Per-module test for FeedbackIcon (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("FeedbackIcon is the Feather message-circle glyph (#1032 tranche 3)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("FeedbackIcon");
  assert.equal(elements.length, 1, "FeedbackIcon carries exactly its glyph's 1 element(s)");
  assert.deepEqual(
    elements.map((el) => el.kind),
    ["path"],
    "FeedbackIcon element kinds drifted",
  );
  const data = JSON.stringify(elements);
  assert.ok(
    data.includes(
      '"d":"M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"',
    ),
    "FeedbackIcon is missing its path element data",
  );
});
