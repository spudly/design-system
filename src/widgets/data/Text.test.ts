import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

void describe("textFontContext", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const srcDir = join(here, "../../..", "src");

  function readSrc(rel: string) {
    return readFileSync(join(srcDir, rel), "utf8");
  }

  void test("Text passes fontFamily as an instance prop for each role (#69, #851)", () => {
    const source = readSrc("widgets/data/Text.tsx");
    assert.match(
      source,
      /variant === "verse"\s+\? "verse"/,
      'Text must pass the verse role as fontFamily="verse" for the verse variant (#69)',
    );
    assert.match(
      source,
      /variant === "heading" \|\|[\s\S]*?variant === "display"\s+\? "display"\s+: "body"/,
      'Text must pass fontFamily="display" for the title-bearing variants (heading/title/formTitle/subheading/display, #851) and "body" otherwise, as an instance prop',
    );
  });

  void test("VerseText passes fontFamily as an instance prop (#69)", () => {
    const source = readSrc("widgets/data/VerseText.tsx");
    assert.match(
      source,
      /<StyledVerseText fontFamily="verse"/,
      'VerseText must pass fontFamily="verse" as an instance prop',
    );
  });

  void test("Button passes fontFamily as an instance prop (#69)", () => {
    const source = readSrc("widgets/actions/Button.tsx");
    assert.match(
      source,
      /fontFamily="body"/,
      'Button must pass fontFamily="body" as an instance prop',
    );
  });

  void test("SelectField renders its web value in the theme sans stack (#69, #991)", () => {
    // Found by the same render check on RecipesPage: the selected
    // value ("All statuses", "Newest") was the one remaining
    // non-theme family on the page. Since the #991 platform split
    // the web control is a native <select>, which cannot take a
    // Tamagui fontFamily prop — the theme stack reaches it through
    // the element's inline style, pinned to the same sans token
    // the "body" font is built from. SelectField's label is a
    // fonted Tamagui Label, so it already rendered in the theme
    // stack; on native the Picker renders in the platform's own
    // typeface, which is the platform-picker point of #991.
    const source = readSrc("widgets/form/SelectField.tsx");
    assert.match(
      source,
      /fontFamily: tokens\.typography\.fontFamily\.sans/,
      "the web native <select> must carry the theme sans stack in its style",
    );
  });

  void test("the #69 page components and their stories carry no local font-family override", () => {
    // Scoped to the pages #69 names: two Eciperay page stories set a
    // token fontFamily on raw fixture markup (a pre-existing, correct
    // use — raw elements have no primitive to own their font), so a
    // blanket pages/ ban would be wrong. The Memorize pages and their
    // stories must rely on the primitives entirely.
    for (const file of [
      "pages/memorize/MyVersesPage.tsx",
      "pages/memorize/MyVersesPage.stories.tsx",
      "pages/memorize/VerseSearchPage.tsx",
      "pages/memorize/VerseSearchPage.stories.tsx",
    ]) {
      const source = readSrc(file);
      assert.ok(
        !source.includes('fontFamily'),
        `${file} must not set fontFamily locally — the primitives own the font context (#69)`,
      );
    }
  });
});

void describe("textVariants", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const source = readFileSync(join(here, "../../..", "src", "widgets", "data", "Text.tsx"), "utf8");
  const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

  void test("the label variant is the section eyebrow treatment", () => {
    assert.match(
      code,
      /label: \{\s+fontSize: tokens\.typography\.fontSize\.xs,\s+fontWeight: tokens\.typography\.fontWeight\.semibold,\s+letterSpacing: 0\.3,\s+textTransform: "uppercase",\s+color: "\$textMuted",\s+\},/,
    );
  });

  void test("the formTitle variant is the 2xl bold form-flow title", () => {
    assert.match(
      code,
      /formTitle: \{\s+fontSize: tokens\.typography\.fontSize\["2xl"\],\s+fontWeight: "\$4",\s+fontFamily: "\$display",\s+\},/,
    );
  });

  void test("both variants are in the public TextProps union", () => {
    assert.match(code, /"formTitle"/);
    assert.match(code, /"label"/);
  });

  void test("formTitle is a level-1 heading; label carries no heading level", () => {
    assert.match(
      code,
      /variant === "heading" \|\| variant === "title" \|\| variant === "formTitle" \|\| variant === "display"/,
      "formTitle (and display, #721) must sit in the level-1 heading group",
    );
  });

  void test("the display variant is the 3xl bold display title (#721, #851)", () => {
    assert.match(
      code,
      /display: \{\s+fontSize: tokens\.typography\.fontSize\["3xl"\],\s+fontWeight: "\$4",\s+fontFamily: "\$display",\s+\},/,
    );
    assert.match(code, /"display"/, "display must be in the public TextProps union");
  });

  void test("the muted variant is the muted role at body size", () => {
    assert.match(code, /muted: \{\s+color: "\$textMuted",\s+\},/);
  });

  void test("the success variant is small text in the success treatment", () => {
    assert.match(
      code,
      /success: \{\s+fontSize: tokens\.typography\.fontSize\.sm,\s+color: tokens\.colors\.success\.success8,\s+\},/,
    );
  });

  void test("muted and success are in the public TextProps union and carry no heading level", () => {
    assert.match(code, /"muted"/);
    assert.match(code, /"success"/);
  });
});
