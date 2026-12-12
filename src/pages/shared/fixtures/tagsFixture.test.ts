/** Per-module test for tagsFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Tag = { id: string; name: string; color: string };
const { tagsFixture } = (await import("../../../../dist/pages/shared/fixtures/tagsFixture.js")) as {
  tagsFixture: { tags: Tag[]; colorOptions: string[] };
};

void test("tagsFixture carries the three sample tags with distinct colors", () => {
  assert.deepEqual(
    tagsFixture.tags.map((t) => [t.id, t.name, t.color]),
    [
      ["tag-1", "Weeknight", "green"],
      ["tag-2", "Comfort food", "orange"],
      ["tag-3", "Freezer-friendly", "blue"],
    ],
  );
});

void test("tagsFixture color options are the canonical palette and cover every tag color", async () => {
  const { tagColorNames } = (await import("../../../../dist/themes/tagColors.js")) as {
    tagColorNames: readonly string[];
  };
  assert.deepEqual(tagsFixture.colorOptions, [...tagColorNames]);
  for (const tag of tagsFixture.tags) assert.ok(tagsFixture.colorOptions.includes(tag.color));
});
