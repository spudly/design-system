/** Per-module test for adminSectionNavItems (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type NavItem = { value: string; label: string; href: string };
const { adminSectionNavItems } = (await import(
  "../../../../dist/pages/shared/fixtures/adminSectionNavItems.js"
)) as { adminSectionNavItems: readonly NavItem[] };

void test("adminSectionNavItems is the shared two-section admin nav", () => {
  assert.deepEqual(
    adminSectionNavItems.map((i) => [i.value, i.label, i.href]),
    [
      ["tags", "Tags", "/admin/tags"],
      ["data-quality", "Data Quality", "/admin/data-quality"],
    ],
  );
});

void test("adminSectionNavItems values are unique root-relative destinations", () => {
  assert.equal(new Set(adminSectionNavItems.map((i) => i.value)).size, 2);
  for (const item of adminSectionNavItems) assert.ok(item.href.startsWith("/"));
});
