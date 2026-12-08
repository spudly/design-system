/** Per-module tests split from FormControlsError.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as formControlsError from "../../../test/formControlsErrorShared.js";

void test("SSR: CheckboxSelectList gains the same Alert error treatment (#804)", async () => {
  const { loadRuntime, renderToHtml, assertAlertError } = formControlsError;
  const { CheckboxSelectList } = await loadRuntime();
  const html = await renderToHtml(
    <CheckboxSelectList
      id="tags"
      items={[{ id: "a", label: "Alpha" }]}
      selectedIds={[]}
      onToggle={() => null}
      error="Pick a tag."
    />,
  );
  assertAlertError(html, "Pick a tag.", "CheckboxSelectList");
  assert.ok(
    html.includes('aria-describedby="tags-error"'),
    "CheckboxSelectList: the list describes itself by the error id",
  );
});
