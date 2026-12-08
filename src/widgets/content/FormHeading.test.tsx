/** Per-module tests split from formComponents.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as formComponents from "../../../test/formComponentsShared.js";

void test("SSR: FormHeading renders its title and optional subtitle; the form Col renders its children", async () => {
  const { loadRuntime, renderToHtml } = formComponents;
  const { FormHeading, Col, Text } = await loadRuntime();
  const headingHtml = await renderToHtml(
    <FormHeading subtitle="Imported from a link">Recipe details</FormHeading>,
  );
  assert.ok(headingHtml.includes("Recipe details"), "the title renders");
  assert.ok(headingHtml.includes("Imported from a link"), "the subtitle renders");
  const stackHtml = await renderToHtml(
    <Col gap="m">
      <Text>First field</Text>
      <Text>Second field</Text>
    </Col>,
  );
  assert.ok(stackHtml.includes("First field") && stackHtml.includes("Second field"));
});

void test("FormHeading is exported from the built internal dist surface", () => {
  const { dist } = formComponents;
  assert.equal(typeof dist.FormHeading, "function", "FormHeading must be a runtime export");
});

void test("FormHeadingProps is a type-only export from its built internal barrel", () => {
  const { readDistTypes, homeOf } = formComponents;
  const barrel = readDistTypes(`dist/${homeOf("FormHeading")}/index.d.ts`);
  assert.match(barrel, new RegExp(String.raw`export \{[^}]*type FormHeadingProps[^}]*\}`));
});
