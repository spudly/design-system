import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

void describe("WeekDayColumn week grid (#941)", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const srcDir = join(here, "../../..", "src");

  function readSrc(rel: string) {
    return readFileSync(join(srcDir, rel), "utf8");
  }

  const source = readSrc("widgets/data/WeekDayColumn.tsx");
  const stories = readSrc("widgets/data/WeekDayColumn.stories.tsx");

  void test("the columns row is a fixed no-wrap grid row", () => {
    assert.match(source, /<Row gap="m" top>/, "WeekDayColumns must render a plain no-wrap Row");
    assert.ok(!/wrap/.test(source.split("export function WeekDayColumns")[1]?.split("}")[0] ?? ""), "the row must not wrap");
  });

  void test("a column takes an equal share with no width floor", () => {
    assert.match(source, /flexBasis=\{0\}/, "columns share the row equally via a zero basis");
    assert.match(source, /minWidth=\{0\}/, "the old 180px floor is gone — the row never wraps");
  });

  void test("the DS-fixed entry limit and the '+N more' line are the column's", () => {
    assert.match(source, /export const WEEK_DAY_ENTRY_LIMIT = 4;/);
    assert.match(source, /moreCount && moreCount > 0 \? <Text variant="hint">\+\{moreCount\} more<\/Text> : null/);
  });

  void test("droppable-slot state props render the outline and the highlight", () => {
    assert.match(source, /isDropTarget\?: boolean;/);
    assert.match(source, /isDropActive\?: boolean;/);
    assert.match(source, /borderStyle: "dashed"/, "a drop target renders a dashed outline");
    assert.match(source, /backgroundColor: "\$primarySubtle"/, "the active target renders highlighted");
  });

  void test("stories cover the full week, the over-limit day, and drop targets", () => {
    assert.match(stories, /export const FullWeek/);
    assert.match(stories, /export const OverLimit/);
    assert.match(stories, /export const DropTarget/);
  });
});
