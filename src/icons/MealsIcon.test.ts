/** Per-module tests split from icons.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("MealsIcon is the custom divided plate, not Feather's coffee glyph", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("MealsIcon");
  const data = JSON.stringify(elements);
  // No rim: the plate is its three portions alone, enlarged to
  // fill the frame, so there is no circle element at all.
  assert.ok(!elements.some((el) => el.kind === "circle"), "MealsIcon still carries the plate rim");
  // Two quarter portions across the top, their arcs concentric
  // about the grid center (radius 9.5 about 12,12).
  assert.ok(
    data.includes("M2.62 10.5 L10.5 10.5 L10.5 2.62 A9.5 9.5 0 0 0 2.62 10.5 Z"),
    "MealsIcon is missing its top-left quarter portion",
  );
  assert.ok(
    data.includes("M21.38 10.5 L13.5 10.5 L13.5 2.62 A9.5 9.5 0 0 1 21.38 10.5 Z"),
    "MealsIcon is missing its top-right quarter portion",
  );
  // The half portion along the bottom is pinned via the ICONS literal.
  // The Feather coffee data it replaced is gone.
  assert.ok(!data.includes("M2 8h16v9"), "MealsIcon still carries the coffee body");
  assert.ok(!data.includes("M18 8h1a4"), "MealsIcon still carries the coffee handle");
});
