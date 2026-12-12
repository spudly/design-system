/** Per-module test for progressFixtures (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Stat = { value: string; label: string; sublabel: string };
type PassageProgress = { reference: string; percent: number };
const { progressFixtures } = (await import(
  "../../../../dist/pages/shared/fixtures/progressFixtures.js"
)) as { progressFixtures: { stats: Stat[]; passages: PassageProgress[] } };

void test("progressFixtures stats pin the three headline numbers", () => {
  assert.deepEqual(
    progressFixtures.stats.map((s) => [s.value, s.label]),
    [
      ["12", "verses mastered"],
      ["3", "in progress"],
      ["85%", "drill accuracy"],
    ],
  );
  for (const stat of progressFixtures.stats) assert.ok(stat.sublabel.length > 0);
});

void test("progressFixtures passages carry in-range percents in descending order", () => {
  assert.deepEqual(
    progressFixtures.passages.map((p) => [p.reference, p.percent]),
    [
      ["Psalm 23:1-3", 80],
      ["Proverbs 3:5-6", 45],
      ["Isaiah 40:31", 20],
    ],
  );
  for (const passage of progressFixtures.passages)
    assert.ok(passage.percent >= 0 && passage.percent <= 100);
});
