/** Per-module tests split from formComponents.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as formComponents from "../../../test/formComponentsShared.js";

void test("FieldStack does not survive the #477 consolidation", () => {
  const { dist } = formComponents;
  assert.equal(
    dist.FieldStack,
    undefined,
    "FieldStack must not be exported from the built surface",
  );
});

void test("SSR: a LabeledField's label is a real label element whose `for` matches the field's id", async () => {
  const { loadRuntime, renderToHtml } = formComponents;
  const { LabeledField, TextField } = await loadRuntime();
  const html = await renderToHtml(
    <LabeledField label="Title" fieldId="recipe-title">
      <TextField
        id="recipe-title"
        accessibilityLabel="Title"
        value="Tuscan chicken"
        onChangeText={() => null}
      />
    </LabeledField>,
  );
  assert.match(
    html,
    /<label[^>]*for="recipe-title"[^>]*>(?:<[^>]+>)?Title/,
    "the visible label renders as a <label> element naming the field by id (PR #320)",
  );
  assert.match(html, /<input[^>]*id="recipe-title"/, "the field control carries the same id");
});

void test("SSR: a LabeledField renders its error below the field, keyed by the field's error id", async () => {
  const { loadRuntime, renderWithVoice } = formComponents;
  const { LabeledField, TextField } = await loadRuntime();
  const html = await renderWithVoice(
    <LabeledField label="Title" fieldId="recipe-title" error="Title is required">
      <TextField id="recipe-title" accessibilityLabel="Title" value="" onChangeText={() => null} />
    </LabeledField>,
  );
  assert.ok(html.includes("Title is required"), "the error line renders");
  assert.ok(html.includes('id="recipe-title-error"'), "the error carries the field's error id");
  assert.ok(
    !html.includes("Tuscan") &&
      html.indexOf('id="recipe-title"') < html.indexOf("Title is required"),
    "the error renders below the field",
  );
});

void test("LabeledField is exported from the built internal dist surface", () => {
  const { dist } = formComponents;
  assert.equal(typeof dist.LabeledField, "function", "LabeledField must be a runtime export");
});

void test("LabeledFieldProps is a type-only export from its built internal barrel", () => {
  const { readDistTypes, homeOf } = formComponents;
  const barrel = readDistTypes(`dist/${homeOf("LabeledField")}/index.d.ts`);
  assert.match(barrel, new RegExp(String.raw`export \{[^}]*type LabeledFieldProps[^}]*\}`));
});
