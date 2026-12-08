/** Per-module tests split from layoutComponents.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readRepoFile } from "../../../test/sourceRead.js";
import type { TestComponent } from "../../../test/layoutComponentsShared.js";

void test("FieldRow owns the search row's gap and stretch — the equal-height contract (#476)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const FieldRow = dist.FieldRow as TestComponent;
  const element = FieldRow({ children: "field and action" });
  assert.equal(element.type, dist.Row, "the row renders a Row (#746: no styled root)");
  assert.equal(element.props.gap, "s", "the row owns the 8px gap");
  assert.equal(element.props.stretch, true, "the row stretches its children to one height");
});

void test("the fields' grow flag is part of the built prop surfaces (#119)", () => {
  for (const [name, rel] of [
    ["TextField", "dist/widgets/form/TextField.d.ts"],
    ["SearchField", "dist/widgets/form/SearchField.d.ts"],
    ["SelectField", "dist/widgets/form/SelectField.d.ts"],
  ] as const) {
    assert.match(
      readRepoFile(rel),
      /grow\?: boolean;/,
      `${name}Props must carry the optional grow flag (the field takes its row's remaining width / fills its height on the grow path, #476)`,
    );
  }
});
