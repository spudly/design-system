/**
 * Contract test for the filter-bar font-size fix (spudly/design-system#67).
 *
 * On the recipe browse screens (RecipesPage — since #185 the single
 * recipes-list page, serving Shared-with-me too) the filter
 * bar (the shared catalog filter bar, removed in the #973
 * rework) mixed
 * SearchField, TextField and SelectField — and SelectField rendered
 * its value/item text at
 * fontSize.sm (14) while every text input rendered at fontSize.md (16),
 * so the fields visibly mismatched. The fix pins every field component's
 * entered/selected text to the shared token tokens.typography.fontSize.md.
 *
 * Source scan, not a render test: the invariant is a per-literal property
 * of the styled definitions, and no JS renderer in this repo exercises the
 * native text measurement where the mismatch showed. Comments are stripped
 * before scanning so explanatory comments cannot satisfy the patterns.
 * Labels are deliberately out of scope — they stay sm across all fields.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function codeOf(rel: string) {
  const source = readFileSync(join(here, "..", rel), "utf8");
  return source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

/** Extract one styled(...) block starting at its const declaration. */
function styledBlock(code: string, constName: string) {
  const start = code.indexOf(`const ${constName} = styled(`);
  assert.ok(start !== -1, `${constName} styled definition not found`);
  const end = code.indexOf("});", start);
  assert.ok(end > start, `${constName} styled definition is not terminated`);
  return code.slice(start, end);
}

const FIELD_VALUE_BLOCKS = [
  ["src/widgets/form/TextField.tsx", "StyledInput"],
  ["src/widgets/form/SearchField.tsx", "StyledInput"],
  ["src/widgets/form/TextAreaField.tsx", "StyledTextArea"],
];

for (const [rel, constName] of FIELD_VALUE_BLOCKS) {
  void test(`${constName} in ${rel} renders field text at the shared fontSize.md (#67)`, () => {
    const block = styledBlock(codeOf(rel), constName);
    assert.ok(
      block.includes("fontSize: tokens.typography.fontSize.md"),
      `${constName} must pin tokens.typography.fontSize.md so filter-bar fields cannot drift apart`,
    );
    assert.ok(
      !block.includes("fontSize: tokens.typography.fontSize.sm"),
      `${constName} must not render field text at fontSize.sm (the #67 mismatch)`,
    );
  });
}

void test("SelectField's web control renders field text at the shared fontSize.md (#67, #991)", () => {
  // Since the #991 platform split, SelectField's web control is a
  // native <select>: its field text size is the inline style's
  // fontSize, pinned to the same shared token. (The native Picker
  // renders in the platform's own type size — the platform-picker
  // point of #991 — so the pin is web-only.)
  const code = codeOf("src/widgets/form/SelectField.tsx");
  assert.ok(
    code.includes("fontSize: tokens.typography.fontSize.md"),
    "the web native <select> must pin tokens.typography.fontSize.md so filter-bar fields cannot drift apart",
  );
  assert.ok(
    !code.includes("fontSize: tokens.typography.fontSize.sm"),
    "SelectField must not render field text at fontSize.sm (the #67 mismatch)",
  );
});

void test("the recipes page renders no filter bar and no search field (#67/#973)", () => {
  // The #973 rework removed the catalog filter bar altogether:
  // filtering lives in the search query's syntax qualifiers, and
  // the one search field is the header's. Pin both absences so
  // neither surface can creep back onto the page.
  const page = codeOf("src/pages/eciperay/RecipesPage.tsx");
  assert.ok(
    !page.includes("CatalogFiltersBar"),
    "RecipesPage must not render a filter bar — it was removed in the #973 rework",
  );
  assert.ok(
    !page.includes("SearchField"),
    "RecipesPage must not render a SearchField — the header search is the one search field (#973)",
  );
});
