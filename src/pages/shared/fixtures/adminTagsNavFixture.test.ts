/** Per-module test for adminTagsNavFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type NavData = { items: { value: string; label: string; href: string }[]; current: string };
const { adminTagsNavFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/adminTagsNavFixture.js"
)) as { adminTagsNavFixture: NavData };

void test("adminTagsNavFixture reuses the shared section items verbatim", async () => {
  const { adminSectionNavItems } = (await import(
    "../../../../dist/pages/shared/fixtures/adminSectionNavItems.js"
  )) as { adminSectionNavItems: NavData["items"] };
  assert.deepEqual(adminTagsNavFixture.items, [...adminSectionNavItems]);
  assert.equal(adminTagsNavFixture.items.length, 2);
});

void test("adminTagsNavFixture marks tags current", () => {
  assert.equal(adminTagsNavFixture.current, "tags");
});
