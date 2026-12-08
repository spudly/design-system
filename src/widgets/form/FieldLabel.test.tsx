/** Per-module tests split from formComponents.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as formComponents from "../../../test/formComponentsShared.js";

void test("SSR: FieldLabel with htmlFor renders a label element; a LabeledGroup is a named group", async () => {
  const { loadRuntime, renderToHtml } = formComponents;
  const { FieldLabel, LabeledGroup, Text } = await loadRuntime();
  const labelHtml = await renderToHtml(<FieldLabel htmlFor="some-field">Title</FieldLabel>);
  assert.match(labelHtml, /<label[^>]*for="some-field"[^>]*>(?:<[^>]+>)?Title/);
  const groupHtml = await renderToHtml(
    <LabeledGroup label="Tags">
      <Text>Weeknight</Text>
    </LabeledGroup>,
  );
  assert.match(groupHtml, /role="group"/, "the group carries the group role on web");
  assert.match(groupHtml, /aria-label="Tags"/, "the group is named by its label");
});

void test("FieldLabel is exported from the built internal dist surface", () => {
  const { dist } = formComponents;
  assert.equal(typeof dist.FieldLabel, "function", "FieldLabel must be a runtime export");
});

void test("FieldLabelProps is a type-only export from its built internal barrel", () => {
  const { readDistTypes, homeOf } = formComponents;
  const barrel = readDistTypes(`dist/${homeOf("FieldLabel")}/index.d.ts`);
  assert.match(barrel, new RegExp(String.raw`export \{[^}]*type FieldLabelProps[^}]*\}`));
});
