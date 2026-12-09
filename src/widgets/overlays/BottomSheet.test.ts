/**
 * Contract tests for BottomSheet (design-system #1067, #1116).
 *
 * The contracts pinned here:
 * 1. BottomSheet is exported from the internal components
 *    barrel (dist), with semantic props only — open,
 *    onOpenChange, title, children — and no styling props;
 *    the component owns its styles completely.
 * 2. It is a modal Tamagui Sheet in fit mode with
 *    dismiss-on-snap-to-bottom, so the panel sizes to its
 *    content and dismisses by overlay tap or swipe down.
 * 3. The panel surface (#1116) renders on a Sheet.Background
 *    as the container's first child, carrying the $surface
 *    fill, border, and top-corner radii — NOT on the
 *    Sheet.Container. In Tamagui v3 the Background is the
 *    part that extends one frame height past the frame's
 *    bottom edge (its bottom-overflow extension), which is
 *    what keeps the panel flush with the physical bottom
 *    edge on Android, where the fit-mode frame can rest
 *    ~9–10% short of it and a container-borne surface ends
 *    with the frame, leaving dimmed page content visible
 *    below the panel. The extension must stay enabled:
 *    `disableHideBottomOverflow` never appears.
 * 4. DS hard rules: type aliases only, no margins for
 *    spacing.
 *
 * The Android flushness itself is native layout behavior
 * with no observable equivalent in this repo's SSR harness
 * (the modal Sheet's portal does not SSR, and there is no
 * Android emulator here) — it stays specified in the
 * component's comments, the #1116 issue, and the colocated
 * manual test steps, which call for an Android screenshot
 * at release finalization. What is pinned here is the
 * composition that produces it, in the same source-scan
 * style as the SearchHelpPopover sheet contracts (#995).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode as codeOf } from "../../../test/sourceRead.js";

const dist = (await import("../../../dist/widgets/index.js")) as Record<string, unknown>;

const widget = codeOf("src/widgets/overlays/BottomSheet.tsx");

void test("BottomSheet is exported from the internal components barrel", () => {
  assert.equal(typeof dist.BottomSheet, "function");
});

void test("BottomSheet declares the semantic props and no styling props (#1067)", () => {
  assert.match(widget, /export type BottomSheetProps = \{/);
  assert.match(widget, /open: boolean;/);
  assert.match(widget, /onOpenChange: \(open: boolean\) => void;/);
  assert.match(widget, /title: string;/);
  assert.match(widget, /children: ReactNode;/);
  assert.doesNotMatch(widget, /backgroundColor\?:|color\?:|style\?:|className\?:/);
});

void test("the sheet is modal, fit-sized, and dismisses on snap to bottom (#1067)", () => {
  assert.match(widget, /<Sheet\s+modal/);
  assert.match(widget, /snapPointsMode="fit"/);
  assert.match(widget, /dismissOnSnapToBottom/);
  assert.match(widget, /aria-label=\{title\}/);
});

void test("the panel surface renders on a Sheet.Background inside the container (#1116)", () => {
  assert.match(widget, /styled\(Sheet\.Background/);
  assert.match(
    widget,
    /<StyledSheetContainer>\s*<StyledSheetBackground \/>\s*<StyledSheetHandle \/>/,
  );
});

void test("the background carries the panel surface treatment (#1116)", () => {
  assert.match(widget, /backgroundColor: "\$surface"/);
  assert.match(widget, /borderColor: "\$borderColor"/);
  assert.match(widget, /borderTopLeftRadius: "\$radiusLg"/);
  assert.match(widget, /borderTopRightRadius: "\$radiusLg"/);
});

void test("the background's bottom-overflow extension stays enabled (#1116)", () => {
  assert.doesNotMatch(widget, /disableHideBottomOverflow/);
});

void test("type aliases only and no margin spacing", () => {
  assert.ok(!/\binterface\b/.test(widget));
  assert.ok(!/margin(Top|Bottom|Left|Right)?=/.test(widget));
});
