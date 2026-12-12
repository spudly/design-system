/** Per-module test for passageFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

const { passageFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/passageFixture.js"
)) as { passageFixture: { reference: string; text: string; drillWords: string[] } };

void test("passageFixture is Psalm 23:1-3 with its drill words drawn from the text", () => {
  assert.equal(passageFixture.reference, "Psalm 23:1-3");
  assert.ok(passageFixture.text.startsWith("The LORD is my shepherd; I shall not want."));
  assert.deepEqual(passageFixture.drillWords, ["want", "pastures", "waters"]);
  for (const word of passageFixture.drillWords) {
    assert.ok(passageFixture.text.includes(word), `drill word ${word} must appear in the passage`);
  }
});
