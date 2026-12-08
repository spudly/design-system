/** Per-module tests split from formComponents.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as formComponents from "../../../test/formComponentsShared.js";

void test("SSR: RevertAction renders the revert affordance naming its label (#464)", async () => {
  const { loadRuntime, renderToHtml } = formComponents;
  const { RevertAction } = await loadRuntime();
  const html = await renderToHtml(<RevertAction label="Ingredients" onPress={() => null} />);
  assert.ok(html.includes("Revert to: Ingredients"), "the affordance names what it reverts");
});

void test("RevertAction is exported from the built internal dist surface", () => {
  const { dist } = formComponents;
  assert.equal(typeof dist.RevertAction, "function", "RevertAction must be a runtime export");
});

void test("RevertActionProps is a type-only export from its built internal barrel", () => {
  const { readDistTypes, homeOf } = formComponents;
  const barrel = readDistTypes(`dist/${homeOf("RevertAction")}/index.d.ts`);
  assert.match(barrel, new RegExp(String.raw`export \{[^}]*type RevertActionProps[^}]*\}`));
});
