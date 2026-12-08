/** Per-module tests split from formComponents.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as formComponents from "../../../test/formComponentsShared.js";

void test("SSR: EqualColumns renders every child", async () => {
  const { loadRuntime, renderToHtml } = formComponents;
  const { EqualColumns, Text } = await loadRuntime();
  const html = await renderToHtml(
    <EqualColumns>
      <Text>Left column</Text>
      <Text>Right column</Text>
    </EqualColumns>,
  );
  assert.ok(html.includes("Left column") && html.includes("Right column"));
});

void test("EqualColumns is exported from the built internal dist surface", () => {
  const { dist } = formComponents;
  assert.equal(typeof dist.EqualColumns, "function", "EqualColumns must be a runtime export");
});

void test("EqualColumnsProps is a type-only export from its built internal barrel", () => {
  const { readDistTypes, homeOf } = formComponents;
  const barrel = readDistTypes(`dist/${homeOf("EqualColumns")}/index.d.ts`);
  assert.match(barrel, new RegExp(String.raw`export \{[^}]*type EqualColumnsProps[^}]*\}`));
});
