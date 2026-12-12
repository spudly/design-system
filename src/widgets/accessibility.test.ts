/**
 * Tests for the accessibility helpers (#1032 tranche 8): the
 * platform-split role props (ARIA roles ride the web `role`
 * prop, never `accessibilityRole`) and
 * platformAccessibilityProps — the RN → ARIA translation web
 * rendering depends on (labels, roles, state, values, live
 * regions), with caller-supplied ARIA always winning. The test
 * environment is web, so the web branches are exercised
 * directly; the native branches are pinned in source.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../test/sourceRead.js";

import {
  bannerRoleProps,
  contentInfoRoleProps,
  dialogRoleProps,
  groupRoleProps,
  listItemRoleProps,
  listRoleProps,
  mainRoleProps,
  navigationRoleProps,
  platformAccessibilityProps,
  politeLiveRegionProps,
  type TranslatableAccessibilityProps,
} from "./accessibility.js";

const code = readCode("src/widgets/accessibility.ts");

function translate(input: TranslatableAccessibilityProps) {
  return platformAccessibilityProps(input) as Record<string, unknown>;
}

void describe("platform-split role props (web)", () => {
  void test("ARIA-only roles ride the web role prop", () => {
    assert.deepEqual(politeLiveRegionProps, { role: "status" });
    assert.deepEqual(groupRoleProps, { role: "group" });
    assert.deepEqual(listRoleProps, { role: "list" });
    assert.deepEqual(listItemRoleProps, { role: "listitem" });
    assert.deepEqual(bannerRoleProps, { role: "banner" });
    assert.deepEqual(mainRoleProps, { role: "main" });
    assert.deepEqual(contentInfoRoleProps, { role: "contentinfo" });
    assert.deepEqual(navigationRoleProps, { role: "navigation" });
  });

  void test("the dialog pair carries aria-modal on web and the modal view flag on native", () => {
    assert.deepEqual(dialogRoleProps, { role: "dialog", "aria-modal": true });
    assert.match(code, /accessibilityViewIsModal: true/, "native gets iOS modal containment");
    assert.match(
      code,
      /politeLiveRegionProps = isWeb[\s\S]*?accessibilityLiveRegion: "polite"/,
      "native polite regions use accessibilityLiveRegion instead of the status role",
    );
  });
});

void describe("platformAccessibilityProps (web translation)", () => {
  void test("labels translate, and a labelled-by array joins with spaces", () => {
    assert.deepEqual(translate({ accessibilityLabel: "Save recipe" }), {
      "aria-label": "Save recipe",
    });
    assert.deepEqual(translate({ accessibilityLabelledBy: ["title-id", "hint-id"] }), {
      "aria-labelledby": "title-id hint-id",
    });
    assert.deepEqual(translate({ accessibilityLabelledBy: "title-id" }), {
      "aria-labelledby": "title-id",
    });
  });

  void test("caller-supplied ARIA wins over the translated RN prop", () => {
    assert.deepEqual(
      translate({ "aria-label": "Caller name", accessibilityLabel: "RN name" }),
      { "aria-label": "Caller name" },
    );
    assert.deepEqual(
      translate({ "aria-checked": false, accessibilityState: { checked: true } }),
      { "aria-checked": false },
    );
    assert.deepEqual(
      translate({ role: "tab", accessibilityRole: "button" }),
      { role: "tab" },
      "a caller role wins over the translated accessibilityRole",
    );
  });

  void test("roles whose ARIA spelling differs are remapped; the rest pass through", () => {
    assert.deepEqual(translate({ accessibilityRole: "header" }), { role: "heading" });
    assert.deepEqual(translate({ accessibilityRole: "image" }), { role: "img" });
    assert.deepEqual(translate({ accessibilityRole: "imagebutton" }), { role: "button" });
    assert.deepEqual(translate({ accessibilityRole: "adjustable" }), { role: "slider" });
    assert.deepEqual(translate({ accessibilityRole: "checkbox" }), { role: "checkbox" });
    assert.deepEqual(translate({ accessibilityRole: "link" }), { role: "link" });
  });

  void test("accessibilityState fields become their aria-* counterparts", () => {
    assert.deepEqual(
      translate({
        accessibilityState: {
          disabled: true,
          selected: false,
          checked: "mixed",
          busy: true,
          expanded: false,
        },
      }),
      {
        "aria-disabled": true,
        "aria-selected": false,
        "aria-checked": "mixed",
        "aria-busy": true,
        "aria-expanded": false,
      },
    );
  });

  void test("accessibilityValue becomes the aria-value* set", () => {
    assert.deepEqual(translate({ accessibilityValue: { min: 0, max: 5, now: 3, text: "3 of 5" } }), {
      "aria-valuemin": 0,
      "aria-valuemax": 5,
      "aria-valuenow": 3,
      "aria-valuetext": "3 of 5",
    });
  });

  void test("live regions translate (none → off) and hidden elements become aria-hidden", () => {
    assert.deepEqual(translate({ accessibilityLiveRegion: "none" }), { "aria-live": "off" });
    assert.deepEqual(translate({ accessibilityLiveRegion: "assertive" }), {
      "aria-live": "assertive",
    });
    assert.deepEqual(translate({ accessibilityElementsHidden: true }), { "aria-hidden": true });
    assert.deepEqual(translate({ "aria-level": 2 }), { "aria-level": 2 });
  });

  void test("props with no ARIA equivalent are dropped on web, and undefined values never appear", () => {
    assert.deepEqual(translate({ accessibilityHint: "Opens the editor", accessible: true }), {});
    assert.deepEqual(translate({}), {});
    assert.deepEqual(translate({ accessibilityLabel: undefined }), {});
  });

  void test("the native branch returns the input untouched except aria-level (pinned in source)", () => {
    assert.match(code, /if \(!isWeb\) \{/, "native short-circuits the translation");
    assert.match(
      code,
      /value !== undefined && key !== "aria-level"/,
      "native drops only undefined values and the ARIA-only level",
    );
  });
});
