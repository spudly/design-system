/**
 * Contract test for the MultilineField → TextAreaField rename
 * (spudly/design-system#180).
 *
 * The contracts pinned here:
 * 1. TextAreaField is exported from the internal widgets barrel (dist) and
 *    MultilineField is no longer exported under its old name — neither
 *    at runtime nor on the built barrel's type surface.
 * 2. The component keeps the field contract MultilineField had:
 *    a label wired via htmlFor, and error text wired through
 *    aria-describedby / aria-invalid — asserted on the SSR-rendered
 *    output.
 *
 * Converted from source scans to runtime checks in #981: the
 * former source pins (the styled component's name, the htmlFor /
 * aria wiring spelled in source, the numberOfLines default) and
 * the src-wide old-name scan were deleted — the styled name and
 * the default are not observable from rendered output, the wiring
 * is asserted on the rendered field below, and the old name's
 * absence is pinned on the built barrel surface instead of by
 * walking the source tree.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import type { ReactNode } from "react";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

type TestComponent = (props: Record<string, unknown>) => ReactNode;

async function renderField(props: Record<string, unknown>): Promise<string> {
  const { dist } = await loadSsrCore();
  const TextAreaField = dist.TextAreaField as TestComponent;
  return renderSsr(createElement(TextAreaField, props), { voice: true });
}

void test("TextAreaField is exported and MultilineField is gone (#180)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(typeof dist.TextAreaField, "function", "TextAreaField must be exported");
  assert.equal(dist.MultilineField, undefined, "MultilineField must not be exported");
  const moduleTypes = readRepoFile("dist/widgets/form/TextAreaField.d.ts");
  assert.ok(
    !moduleTypes.includes("MultilineField"),
    "the built TextAreaField module must not name MultilineField",
  );
});

void test("SSR: the label is associated with the field via htmlFor", async () => {
  const html = await renderField({ id: "notes-field", label: "Notes", value: "" });
  assert.match(html, /<label[^>]*for="notes-field"/, "the label points at the field's id");
  assert.match(html, /<textarea[^>]*id="notes-field"/, "the textarea carries that id");
  assert.ok(!html.includes("aria-invalid"), "no error, no aria-invalid");
});

void test("SSR: error text is wired through aria-describedby and aria-invalid", async () => {
  const html = await renderField({
    id: "notes-field",
    label: "Notes",
    value: "",
    error: "Notes are required",
  });
  assert.match(html, /<textarea[^>]*aria-invalid="true"/, "the error sets aria-invalid");
  assert.match(
    html,
    /<textarea[^>]*aria-describedby="notes-field-error"/,
    "the error is wired via aria-describedby",
  );
  assert.ok(html.includes('id="notes-field-error"'), "the error element carries the derived id");
  assert.ok(html.includes("Notes are required"), "the error text renders");
});
