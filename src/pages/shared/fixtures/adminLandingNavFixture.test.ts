/** Per-module test for adminLandingNavFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type NavData = { items: { value: string; label: string; href: string }[]; current: string };
const { adminLandingNavFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/adminLandingNavFixture.js"
)) as { adminLandingNavFixture: NavData };

void test("adminLandingNavFixture lists the three admin sections in order", () => {
  assert.deepEqual(
    adminLandingNavFixture.items.map((i) => [i.value, i.label, i.href]),
    [
      ["admin", "Admin", "/admin"],
      ["tags", "Tags", "/admin/tags"],
      ["data-quality", "Data Quality", "/admin/data-quality"],
    ],
  );
});

void test("adminLandingNavFixture marks the landing section itself current", () => {
  assert.equal(adminLandingNavFixture.current, "admin");
  assert.ok(adminLandingNavFixture.items.some((i) => i.value === adminLandingNavFixture.current));
});
