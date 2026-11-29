/**
 * Contract test for TextActionCardRow (spudly/design-system#119,
 * the meals & planning tranche): the card row extracted from
 * MealsHubPage's meal rows — an elevated card whose text block
 * is a link and whose trailing action is a text action.
 *
 * The pins hold the #248 semantics the page's contract
 * (test/mealPages.test.ts) used to pin in the page source: the
 * row's Delete renders as a ghost Button (Stephen's ruling: an
 * action never renders in link form; #464 retired TextAction
 * in favor of Button's ghost treatment), the text block navigates
 * as a link on both platforms (a real anchor on web, a
 * LinkOverlay carrying the composed label over decorative
 * texts on native), and the row carries no separation of its
 * own (the composing Col owns the rhythm between rows).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(
  join(here, "../../..", "src", "widgets", "content", "TextActionCardRow.tsx"),
  "utf8",
);
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
// Since #587 phase 2 the title/subtitle rendering lives in the
// shared RowTextContent block both card rows compose; the
// decorative-hiding pin below reads that source, and this row's
// own pin holds that its native form renders the block decorative.
const rowTextSource = readFileSync(
  join(here, "../../..", "src", "widgets", "data", "RowTextContent.tsx"),
  "utf8",
);
const rowTextCode = rowTextSource
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("TextActionCardRow is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await import("../../../dist/widgets/index.js") as Record<string, unknown>;
  assert.equal(
    typeof dist.TextActionCardRow,
    "function",
    "TextActionCardRow must be exported from the internal components barrel",
  );
});

void test("the trailing action renders as a ghost Button, never a link (#248 ruling, #464)", () => {
  // The action's accessible name composes the row's title (the
  // TagsPage convention — "Delete tag X"): in a list of rows,
  // a bare "Delete" does not say which row it acts on. The
  // visible text stays the bare action label.
  assert.match(
    code,
    /<Button\s+ghost\s+size="sm"\s+accessibilityLabel=\{`\$\{actionLabel\} \$\{title\}`\}\s+onPress=\{onActionPress\}/,
  );
  assert.ok(!code.includes("TextLink"), "the row must not render a TextLink");
});

void test("the contract is a discriminated content shape: an href link and a press action", () => {
  assert.match(code, /href: string;/);
  assert.match(code, /onActionPress: \(\) => void;/);
  assert.ok(!/\bonPress: \(\) => void;/.test(code), "the row itself never presses — it navigates");
});

void test("web renders a real anchor carrying the link role and the title as its label", () => {
  assert.match(code, /<Anchor/);
  assert.match(code, /accessibilityRole: "link",\s+accessibilityLabel: title,/);
  assert.match(code, /display="web:flex"/);
});

void test("native renders decorative texts under a LinkOverlay with the composed label", () => {
  assert.match(
    code,
    /<RowTextContent title=\{title\} subtitle=\{subtitle\} decorative \/>/,
    "the native form renders its text block decorative",
  );
  assert.match(
    rowTextCode,
    /importantForAccessibility=\{decorative \? "no-hide-descendants" : undefined\}/,
    "the shared block hides its decorative texts from Android accessibility too",
  );
  assert.match(code, /accessibilityLabel=\{subtitle \? `\$\{title\}, \$\{subtitle\}` : title\}/);
  assert.match(code, /accessibilityRole="link"/);
});

void test("the frame is the elevated Card in row form; the row owns no outer separation", () => {
  assert.match(code, /<Card variant="elevated" flexDirection="row" alignItems="center" gap="m">/);
  assert.ok(
    !/paddingBlockEnd|margin/.test(code),
    "row separation belongs to the composing Col (#119, #746)",
  );
});
