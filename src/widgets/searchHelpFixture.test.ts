/**
 * Tests for searchHelpFixture (#1032 tranche 8): the shared
 * search-syntax help content the SearchField and AppTopBar
 * stories demo — its label, title, intro, and the eight syntax
 * entries in their documented order, each with a description.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../test/sourceRead.js";

import { searchHelpFixture } from "./searchHelpFixture.js";

const code = readCode("src/widgets/searchHelpFixture.ts");

void describe("searchHelpFixture", () => {
  void test("the fixture is typed as the popover's SearchHelpContent", () => {
    assert.match(
      code,
      /searchHelpFixture: SearchHelpContent/,
      "the fixture is checked against SearchHelpPopover's content type",
    );
    assert.match(
      code,
      /from "\.\/overlays\/SearchHelpPopover\.js"/,
      "the type comes from the popover it feeds",
    );
  });

  void test("carries the Search syntax label, title, and intro", () => {
    assert.equal(searchHelpFixture.label, "Search syntax");
    assert.equal(searchHelpFixture.title, "Search syntax");
    assert.equal(searchHelpFixture.intro, "Combine these in the search field to narrow results.");
  });

  void test("lists the eight syntax entries in order, each with a description", () => {
    assert.deepEqual(
      searchHelpFixture.entries.map((entry) => entry.syntax),
      [
        "title:",
        "ingredient:",
        "tag:",
        '"quoted phrase"',
        "-ingredient:",
        "calories:<600",
        "satiety:>4",
        "sort:rating",
      ],
    );
    for (const entry of searchHelpFixture.entries) {
      assert.ok(entry.description.length > 0, `${entry.syntax} carries a description`);
    }
  });

  void test("spot-checks entry descriptions against the documented syntax", () => {
    const bySyntax = new Map(searchHelpFixture.entries.map((entry) => [entry.syntax, entry.description]));
    assert.equal(bySyntax.get("title:"), "Match words in the title, e.g. title:soup.");
    assert.equal(bySyntax.get("-ingredient:"), "Exclude recipes using an ingredient.");
    assert.equal(bySyntax.get("calories:<600"), "Match under a calorie limit.");
    assert.equal(bySyntax.get("sort:rating"), "Sort the results, e.g. sort:rating or sort:newest.");
  });
});
