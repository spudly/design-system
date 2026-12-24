/**
 * Contract tests for BottomSheet (#1067, #1116): the barrel
 * export and semantic props, the modal fit-mode sheet, and
 * the panel surface on Sheet.Background. On mobile web,
 * Chrome's URL bar hides on scroll and the fit-mode frame
 * rests short of the visual bottom edge; the Background's
 * bottom overflow (never disabled here) paints the surface
 * past the frame's edge so the sheet reads flush.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode as codeOf } from "../../../test/sourceRead.js";

const dist = (await import("../../../dist/widgets/overlays/BottomSheet.js")) as Record<string, unknown>;

const widget = codeOf("src/widgets/overlays/BottomSheet.tsx");

await test("BottomSheet is exported from the internal components barrel", () => {
  assert.equal(typeof dist.BottomSheet, "function");
});

await test("BottomSheet declares the semantic props and no styling props (#1067)", () => {
  assert.match(widget, /export type BottomSheetProps = \{/);
  assert.match(widget, /open: boolean;/);
  assert.match(widget, /onOpenChange: \(open: boolean\) => void;/);
  assert.match(widget, /title: string;/);
  assert.match(widget, /children: ReactNode;/);
  assert.doesNotMatch(widget, /backgroundColor\?:|color\?:|style\?:|className\?:/);
});

await test("the sheet is modal, fit-sized, and dismisses on snap to bottom (#1067)", () => {
  assert.match(widget, /<Sheet\s+modal/);
  assert.match(widget, /snapPointsMode="fit"/);
  assert.match(widget, /dismissOnSnapToBottom/);
  assert.match(widget, /aria-label=\{title\}/);
});

await test("the panel surface renders on a Sheet.Background inside the container (#1116)", () => {
  assert.match(widget, /styled\(Sheet\.Background/);
  assert.match(
    widget,
    /<StyledSheetContainer>\s*<StyledSheetBackground \/>\s*<StyledSheetHandle \/>/,
  );
});

await test("the background carries the panel surface treatment (#1116)", () => {
  assert.match(widget, /backgroundColor: "\$surface"/);
  assert.match(widget, /borderColor: "\$borderColor"/);
  assert.match(widget, /borderTopLeftRadius: "\$radiusLg"/);
  assert.match(widget, /borderTopRightRadius: "\$radiusLg"/);
});

await test("the background's bottom overflow stays enabled for mobile web (#1116)", () => {
  assert.doesNotMatch(widget, /disableHideBottomOverflow/);
});

await test("type aliases only and no margin spacing", () => {
  assert.ok(!/\binterface\b/.test(widget));
  assert.ok(!/margin(Top|Bottom|Left|Right)?=/.test(widget));
});
