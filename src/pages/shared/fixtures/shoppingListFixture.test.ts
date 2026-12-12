/** Per-module test for shoppingListFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Line = { key: string; name: string; quantityLabel: string | null; isOptional?: boolean; isChecked: boolean };
const { shoppingListFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/shoppingListFixture.js"
)) as { shoppingListFixture: { lines: Line[] } };

void test("shoppingListFixture carries five lines with unique keys", () => {
  assert.deepEqual(
    shoppingListFixture.lines.map((l) => l.key),
    ["chicken-breast", "heavy-cream", "spinach", "parmesan", "brownies-mix"],
  );
});

void test("shoppingListFixture pins the checked, optional, and quantity-less cases", () => {
  assert.deepEqual(
    shoppingListFixture.lines.filter((l) => l.isChecked).map((l) => l.key),
    ["chicken-breast"],
  );
  assert.deepEqual(
    shoppingListFixture.lines.filter((l) => l.isOptional).map((l) => l.key),
    ["parmesan"],
  );
  const cocoa = shoppingListFixture.lines.find((l) => l.key === "brownies-mix");
  assert.equal(cocoa?.name, "Cocoa powder");
  assert.equal(cocoa?.quantityLabel, null, "the cocoa line is the no-quantity case");
});
