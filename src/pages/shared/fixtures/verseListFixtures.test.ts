/** Per-module test for verseListFixtures (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Verse = { reference: string; hint: string };
const { verseListFixtures } = (await import(
  "../../../../dist/pages/shared/fixtures/verseListFixtures.js"
)) as { verseListFixtures: Verse[] };

void test("verseListFixtures carries four verses in fixture order", () => {
  assert.deepEqual(
    verseListFixtures.map((v) => v.reference),
    ["Psalm 23:1", "Proverbs 3:5", "Philippians 4:6-7", "Isaiah 40:31"],
  );
});

void test("verseListFixtures hints are the verses' opening words", () => {
  assert.equal(verseListFixtures[0]?.hint, "The LORD is my shepherd; I shall not want.");
  for (const verse of verseListFixtures) assert.ok(verse.hint.length > 10);
  assert.equal(new Set(verseListFixtures.map((v) => v.reference)).size, 4);
});
