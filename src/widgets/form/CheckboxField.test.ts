/**
 * Contract test for the unified CheckboxField (#713): CheckRow
 * was retired into this field, so this file ports CheckRow's
 * pins (src/widgets/CheckRow.test.ts, deleted with the widget)
 * to the list shape — the inline detail segment, the hairline,
 * the whole-row press target, the accessible-name composition
 * with detail, and the opt-in strikethrough — and pins the
 * shared box's visual-direction treatment: unfilled in both
 * states, a $primary outline in both states, and a $primary
 * check glyph, with the box aligned to the label's first line
 * by a first-line-height container instead of CheckRow's
 * hand-tuned paddingTop={2} nudge.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../../test/internalDist.js";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(
  join(here, "../../..", "src", "widgets", "form", "CheckboxField.tsx"),
  "utf8",
);
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("CheckboxField is exported from the built internal components barrel; CheckRow is retired", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.CheckboxField,
    "function",
    "CheckboxField must be exported from the internal components barrel",
  );
  assert.equal(dist.CheckRow, undefined, "CheckRow must no longer be exported (#713)");
});

void test("the box is unfilled in both states with a $primary outline and a $primary glyph (#713)", () => {
  // #746: the box is a function component rendering Row — the
  // unfilled/$primary treatment is pinned on its props.
  assert.match(
    code,
    /<Row\s+middle\s+center\s+width=\{24\}\s+height=\{24\}\s+overflow="hidden"\s+borderWidth=\{2\}\s+borderRadius=\{tokens\.radii\.sm\}\s+borderColor="\$primary"\s+backgroundColor="\$surface"\s*>/,
  );
  assert.match(code, /color: "\$primary",\s+fontSize: tokens\.typography\.fontSize\.sm,/);
  assert.ok(!code.includes("$onPrimary"), "the glyph is no longer white on a filled box");
  assert.ok(
    !code.includes('checked ? "$primary" : "$textMuted"'),
    "the outline no longer changes color between states",
  );
  assert.ok(!code.includes('backgroundColor={checked'), "the box no longer fills when checked");
});

void test("the list shape's accessible name composes the detail after the label (the row family's rule)", () => {
  assert.match(code, /const accessibleName = detail \? `\$\{label\}, \$\{detail\}` : label;/);
  assert.match(code, /"aria-label": accessibilityLabel \?\? accessibleName/);
});

void test("the detail renders as one muted segment after the middle-dot separator", () => {
  assert.match(code, /\{detail \? \(/);
  assert.match(code, /· \{detail\}/);
  assert.ok(
    code.indexOf("{label}") < code.indexOf("· {detail}"),
    "the detail segment must follow the label in the row's text line",
  );
});

void test("strikethrough is opt-in via strikeWhenChecked (option A); the default does not strike", () => {
  assert.match(code, /const struck = checked && strikeWhenChecked;/);
  assert.match(code, /textDecorationLine=\{struck \? "line-through" : "none"\}/);
  // The nested label carries its own mute: Text's base style
  // sets its color explicitly, so it does not inherit the
  // outer Text's conditional color.
  assert.match(
    code,
    /fontWeight=\{tokens\.typography\.fontWeight\.medium\}\s+\{\.\.\.\(struck \? \{ color: "\$textMuted" \} : \{\}\)\}/,
  );
});

void test("the whole row is the press target in the list shape; the checkbox stays the single a11y stop", () => {
  assert.match(code, /onPress=\{disabled \? undefined : toggle\}/);
  assert.match(
    code,
    /const listShape = detail !== undefined \|\| separator \|\| strikeWhenChecked;/,
  );
});

void test("the separator renders the hairline in the list shape", () => {
  assert.match(code, /borderBottomWidth: 1, borderBottomColor: tokens\.colors\.gray\.gray2/);
});

void test("the box aligns to the label's first line via a first-line-height container, no padding nudge", () => {
  assert.match(
    code,
    /const FIRST_LINE_HEIGHT = tokens\.typography\.fontSize\.md \* tokens\.typography\.lineHeight\.normal;/,
  );
  // The container is shortened by twice the measured ~4px
  // line-box/ink-center offset so the centered box lands on the
  // first line's glyph center, not the line box's center (#713
  // fix round).
  assert.match(code, /const FIRST_LINE_BOX_CONTAINER_HEIGHT = FIRST_LINE_HEIGHT - 8;/);
  assert.match(code, /<Row\s+height=\{FIRST_LINE_BOX_CONTAINER_HEIGHT\}\s+middle\s+center\s*>/);
  assert.ok(!code.includes('paddingTop'), "no hand-tuned paddingTop offset (#713)");
  assert.ok(!code.includes('margin'), "CheckboxField must not carry margins (#119)");
});
