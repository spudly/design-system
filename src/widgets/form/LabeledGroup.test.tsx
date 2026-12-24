/** Per-module tests split from formComponents.test.tsx (#1103). */
import assert from "node:assert/strict";
import { test } from "node:test";

import * as formComponents from "../../../test/formComponentsShared.js";

void test("LabeledGroup is exported from the built internal dist surface", () => {
  const { dist } = formComponents;
  assert.equal(typeof dist.LabeledGroup, "function", "LabeledGroup must be a runtime export");
});

void test("LabeledGroupProps is a type-only export from its built per-component module", () => {
  const { readDistTypes, distTypesPathOf } = formComponents;
  const types = readDistTypes(distTypesPathOf("LabeledGroup"));
  assert.match(types, /export type LabeledGroupProps/);
});
