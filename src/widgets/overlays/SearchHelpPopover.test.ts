/**
 * Contract tests for SearchHelpPopover (spudly/design-system#699).
 *
 * The contracts pinned here:
 * 1. SearchHelpPopover is exported from the internal components barrel (dist).
 * 2. The trigger is a Button carrying the help glyph through
 *    Button's icon slot (`icon="help"`) plus the host-supplied
 *    label — never a hand-rolled pressable or a raw icon import.
 * 3. The panel is a Tamagui Popover that adapts to a Sheet on
 *    touch (the SelectField Adapt pattern), like Dropdown.
 * 4. Content is host-supplied DATA only: title, optional intro,
 *    and entries of {syntax, description}; the widget source
 *    bakes in no single app's search language (no qualifier
 *    names as literals in the component code).
 * 5. Syntax tokens get the mono treatment; entries render as a
 *    definition-style list keyed by syntax.
 * 6. DS hard rules: type aliases only, no margins for spacing.
 * 7. The touch Sheet wraps its contents in a styled Sheet.Container
 *    panel (#995, the SelectField #991 pattern): without the
 *    container the help renders as bare text over the page.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode as codeOf } from "../../../test/sourceRead.js";

const dist = (await import("../../../dist/widgets/index.js")) as Record<string, unknown>;

const widget = codeOf("src/widgets/overlays/SearchHelpPopover.tsx");

void test("SearchHelpPopover is exported from the internal components barrel", () => {
  assert.equal(typeof dist.SearchHelpPopover, "function");
});

void test("the trigger is a Button with the help icon slot and the host label", () => {
  assert.match(widget, /icon="help"/);
  assert.match(widget, /<Button/);
  assert.match(widget, /aria-expanded=\{open\}/);
});

void test("the panel is a Popover adapting to a touch Sheet", () => {
  assert.match(widget, /<Popover/);
  assert.match(widget, /<Adapt platform="touch">/);
  assert.match(widget, /<Sheet/);
});

void test("content is data props: title, optional intro, syntax/description entries", () => {
  assert.match(widget, /export type SearchHelpEntry = \{/);
  assert.match(widget, /syntax: string;/);
  assert.match(widget, /description: string;/);
  assert.match(widget, /intro\?: string;/);
  assert.match(widget, /entries: SearchHelpEntry\[\];/);
  for (const baked of ["title:", "ingredient:", "calories:"]) {
    assert.ok(!widget.includes(`"${baked}`), `widget must not bake in "${baked}"`);
  }
});

void test("syntax tokens render in the mono treatment", () => {
  assert.match(widget, /fontFamily=\{tokens\.typography\.fontFamily\.mono\}/);
});

/**
 * Touch-sheet panel contract (#995): on touch-capable web the
 * Adapt platform="touch" path is active, Popover.Content renders
 * bare, and the help lives in the Sheet — so the Sheet must carry
 * its panel surface. In Tamagui v3 that surface is Sheet.Container
 * (the v2 Sheet.Frame successor): it supplies the frame sizing the
 * sheet measures and the visible panel. Without it the help
 * rendered as unpositioned bare text over the page. Mirrors the
 * SelectField contract tests (#991).
 */
void test("the touch sheet wraps its contents in a Sheet.Container panel (#995)", () => {
  assert.match(widget, /styled\(Sheet\.Container/);
  assert.match(widget, /<StyledSheetContainer>\s*<Sheet\.ScrollView>\s*<Adapt\.Contents \/>/);
});
void test("the sheet container carries the DS surface treatment (#995)", () => {
  assert.match(widget, /backgroundColor: "\$surface"/);
  assert.match(widget, /borderColor: "\$borderColor"/);
  assert.match(widget, /borderTopLeftRadius: tokens\.radii\.lg/);
  assert.match(widget, /borderTopRightRadius: tokens\.radii\.lg/);
});
void test("the sheet fits its content instead of snapping to a fixed height (#995)", () => {
  assert.match(widget, /snapPointsMode="fit"/);
});

void test("type aliases only and no margin spacing", () => {
  assert.ok(!/\binterface\b/.test(widget));
  assert.ok(!/margin(Top|Bottom|Left|Right)?=/.test(widget));
});
