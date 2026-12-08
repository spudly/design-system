/** Per-module tests split from icons.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("CollapsibleIcon is one chevron-right glyph that rotates 90deg when open (#455)", async () => {
  const { loadIcon } = icons;
  const { CollapsibleIcon } = await loadIcon("CollapsibleIcon");
  const { Icon } = await loadIcon("Icon");
  for (const [isOpen, rotate] of [
    [false, "0deg"],
    [true, "90deg"],
  ] as const) {
    const element = CollapsibleIcon({ isOpen });
    // Rotation is derived from isOpen: pointing right while closed,
    // rotated down while open, animated on the DS "fast" transition
    // (the `animation` prop never animates on web, #457).
    assert.equal(
      element.props.rotate,
      rotate,
      `CollapsibleIcon rotate is wrong for isOpen=${isOpen}`,
    );
    assert.equal(element.props.transition, "fast", "CollapsibleIcon lost its fast transition");
    const child = element.props.children;
    assert.equal(child?.type, Icon, "CollapsibleIcon does not render through the base Icon");
    const data = JSON.stringify(child?.props.elements);
    // One glyph in both states: the Feather chevron-right data. The
    // old two-icon switch (#250) is gone — neither state chevron's
    // data is embedded.
    assert.ok(data.includes("9 18 15 12 9 6"), "CollapsibleIcon lost the chevron-right data");
    assert.ok(!data.includes("6 9 12 15 18 9"), "CollapsibleIcon embeds the chevron-down data");
    assert.ok(!data.includes("18 15 12 9 6 15"), "CollapsibleIcon embeds the chevron-up data");
  }
});
