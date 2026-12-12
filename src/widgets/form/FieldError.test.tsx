/**
 * Tests for FieldError (#1032 tranche 8): the ONE error
 * rendering for every form control (#804) — the error text
 * surfaces through Alert at error severity (assertive alert
 * semantics), with the deterministic id forwarded only when
 * the caller supplied one. Internal helper (not a barrel
 * export), loaded directly from dist.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import {
  createDistModuleLoader,
  renderToHtmlWithVoice,
  type WidgetComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/form/FieldError.tsx");

const loadFieldError = createDistModuleLoader<{ FieldError: WidgetComponent }>(
  "widgets/form/FieldError",
  (mod) => ({ FieldError: mod.FieldError as WidgetComponent }),
);

void test("FieldError ships in its built internal module", async () => {
  const { FieldError } = await loadFieldError();
  assert.equal(typeof FieldError, "function");
});

void test("the error delegates entirely to Alert at error severity (source)", () => {
  assert.match(
    code,
    /<Alert severity="error" message=\{error\} \{\.\.\.\(id \? \{ id \} : \{\}\)\} \/>/,
    "one Alert, error severity, the message, and the id only when supplied",
  );
  assert.match(
    code,
    /id\?: string \| undefined;/,
    "the id is optional — hosts that may not know the field id omit it",
  );
});

void describe("FieldError SSR", () => {
  void test("renders the error message with alert semantics", async () => {
    const { FieldError } = await loadFieldError();
    const html = await renderToHtmlWithVoice(<FieldError error="Name is required" id="name-error" />);
    assert.ok(html.includes("Name is required"), "the error text renders");
    assert.match(html, /role="alert"/, "the error announces assertively on web");
    assert.ok(html.includes('id="name-error"'), "the deterministic error id reaches the output");
  });

  void test("renders the same message when no id is supplied", async () => {
    const { FieldError } = await loadFieldError();
    const html = await renderToHtmlWithVoice(<FieldError error="Value is out of range" />);
    assert.ok(html.includes("Value is out of range"), "the error text renders without an id");
    assert.match(html, /role="alert"/, "alert semantics do not depend on the id");
  });
});
