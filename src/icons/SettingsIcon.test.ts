/** Per-module test for SettingsIcon (#1181, split per #1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("SettingsIcon is the official Feather settings gear glyph (#1181)", async () => {
  const { elementsOf } = icons;
  const elements = await elementsOf("SettingsIcon");
  assert.equal(elements.length, 2, "SettingsIcon carries the gear path plus its center circle");
  assert.ok(
    elements.some((el) => el.kind === "circle" && el.cx === "12" && el.cy === "12" && el.r === "3"),
    "SettingsIcon lost its center circle",
  );
  assert.ok(
    JSON.stringify(elements).includes("M19.4 15a1.65 1.65 0 0 0 .33 1.82"),
    "SettingsIcon is missing the Feather gear path data",
  );
});
