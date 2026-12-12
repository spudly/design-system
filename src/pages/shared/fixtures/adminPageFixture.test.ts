/** Per-module test for adminPageFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Section = { label: string; description: string; href: string };
const { adminPageFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/adminPageFixture.js"
)) as { adminPageFixture: { sections: Section[] } };

void test("adminPageFixture carries the Tags and Data Quality sections", () => {
  assert.deepEqual(
    adminPageFixture.sections.map((s) => [s.label, s.href]),
    [
      ["Tags", "/admin/tags"],
      ["Data Quality", "/admin/data-quality"],
    ],
  );
});

void test("adminPageFixture sections each carry a non-empty description", () => {
  assert.equal(
    adminPageFixture.sections[0]?.description,
    "Manage the tags you apply to recipes.",
  );
  for (const section of adminPageFixture.sections) {
    assert.ok(section.description.length > 10, `${section.label} description drifted`);
    assert.ok(section.href.startsWith("/admin/"), `${section.label} href drifted`);
  }
});
