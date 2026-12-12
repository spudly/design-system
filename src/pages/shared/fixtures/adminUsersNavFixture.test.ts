/** Per-module test for adminUsersNavFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type NavData = { items: { value: string; label: string; href: string }[]; current: string };
const { adminUsersNavFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/adminUsersNavFixture.js"
)) as { adminUsersNavFixture: NavData };

void test("adminUsersNavFixture extends the shared sections with the Users destination", () => {
  assert.deepEqual(
    adminUsersNavFixture.items.map((i) => i.value),
    ["tags", "data-quality", "users"],
  );
  assert.deepEqual(adminUsersNavFixture.items[2], {
    value: "users",
    label: "Users",
    href: "/admin/users",
  });
});

void test("adminUsersNavFixture marks users current", () => {
  assert.equal(adminUsersNavFixture.current, "users");
});
