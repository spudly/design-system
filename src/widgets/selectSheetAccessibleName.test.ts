/**
 * Contract test for the SelectField touch sheet's accessible name
 * (Copilot review on PR #389).
 *
 * The Tamagui 3.1.9 bump makes modal web sheets announce as
 * dialogs; SelectField's touch-adapted Sheet rendered without any
 * accessible name, so a screen reader met an unnamed dialog. The
 * pin holds the fix in the component: the Sheet carries the
 * field's label, with the voice object's selectOptionLabel as the
 * fallback when the field has no label (#539). Source-contract
 * pattern follows the textFontContext block in src/widgets/data/Text.test.ts.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../test/sourceRead.js";

const source = readRepoFile("src/widgets/form/SelectField.tsx");

void test("the touch Sheet carries the field label as its accessible name, with a fallback", () => {
  assert.match(
    source,
    /<Sheet\s+modal\s+dismissOnSnapToBottom\s+aria-label=\{label\?\.trim\(\) \? label : voice\.selectField\.selectOptionLabel\}/,
  );
});
