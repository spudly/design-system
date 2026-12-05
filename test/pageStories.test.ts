/**
 * Coverage test for the full-page demo stories (design-system#44).
 *
 * The six page demo stories are the page-level visual spec: Chromatic
 * screenshots them on every PR, which is the layer that catches
 * page-composition and web-rendering failures at whole-screen scale.
 * (Not spudly/eciperay#162 itself: its root cause was a native-only
 * SearchField glyph defect that rendered correctly on web — the
 * on-device coverage in #43 is what guards that class.) If a page story is deleted or
 * renamed, that coverage silently disappears, so this test pins the
 * set: both story files, all six exports, the per-app theme each
 * file pins, and the fixture rules (static data only — no network, no
 * clocks — so screenshots stay deterministic).
 *
 * The set was eight until #185 retired the RecipesBrowse and
 * SharedWithMe demos: the app rewired onto the real RecipesPage
 * component, whose own stories (including the Shared* stories for
 * the Shared-with-me configuration) carry those screens now, and
 * the #162 filter-bar-above-the-list composition is guarded on the
 * real component by the recipesPage* contract tests. The last test
 * below pins the retirement so the demos cannot quietly return.
 *
 * Converted in #981: the pins now run against the BUILT story
 * modules (dist/pages/<host>/*.stories.js). A compiled CSF module's
 * default export IS its meta — title and pinned theme are read off
 * the module object, and each named export is a story — so the set,
 * the titles, the themes, and the retirement are all checked on
 * the exact modules Storybook loads. The fixture rule is checked
 * on the built fixtures modules' VALUES: no exported datum may
 * carry a network URL or a Date instance. (The former source-text
 * ban on `fetch(` / `Date.now` call sites in the fixtures is not
 * runtime-observable from the module's values and is deleted;
 * a fixture that fetched or clock-read at module scope would
 * still surface here as a load failure or a non-static value.)
 */
import "./registerSvgStub.js";
import "./registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const pagesDist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "pages");

type StoryModule = {
  // A compiled CSF module always carries its meta as the default
  // export — its presence is part of the contract asserted below.
  default: { title?: string; globals?: { theme?: string } };
  [story: string]: unknown;
};

async function loadStoryModule(rel: string): Promise<StoryModule> {
  return (await import(pathToFileURL(join(pagesDist, rel)).href)) as StoryModule;
}

const expected = [
  {
    file: "eciperay/EciperayPages.stories.js",
    title: "Pages/Eciperay",
    theme: "light_warmHarvest",
    stories: ["RecipeDetail", "MealPlans"],
  },
  {
    file: "memorize/MemorizePages.stories.js",
    title: "Pages/Memorize",
    theme: "light_quietDawn",
    stories: ["HomeVerseSearch", "PassageView", "MemorizationSession", "Progress"],
  },
];

void test("all six full-page demo stories exist, in the correct theme per app", async () => {
  for (const { file, title, theme, stories } of expected) {
    const storyModule = await loadStoryModule(file);
    assert.equal(storyModule.default.title, title, `${file} must declare title "${title}"`);
    assert.equal(
      storyModule.default.globals?.theme,
      theme,
      `${file} must pin the ${theme} Storybook theme (the app's brand theme)`,
    );
    for (const story of stories) {
      assert.ok(
        storyModule[story] !== undefined,
        `${file} is missing the ${story} page story (#44 acceptance: the demo screens)`,
      );
    }
  }
});

void test("the retired RecipesBrowse and SharedWithMe demos stay retired (#185)", async () => {
  const storyModule = await loadStoryModule("eciperay/EciperayPages.stories.js");
  for (const retired of ["RecipesBrowse", "SharedWithMe"]) {
    assert.equal(
      storyModule[retired],
      undefined,
      `the ${retired} demo must not return — the RecipesPage stories are that screen's spec since #185`,
    );
  }
});

void test("page fixtures are static data: no network URLs, no Date values", async () => {
  const fixtures: Record<string, unknown> = {};
  for (const file of readdirSync(join(pagesDist, "shared", "fixtures"))) {
    if (!file.endsWith(".js")) continue;
    Object.assign(
      fixtures,
      (await import(pathToFileURL(join(pagesDist, "shared", "fixtures", file)).href)) as Record<
        string,
        unknown
      >,
    );
  }
  const exportNames = Object.keys(fixtures);
  assert.ok(exportNames.length > 0, "the built fixtures modules export data");
  const seen = new Set<unknown>();
  const visit = (value: unknown, path: string): void => {
    if (typeof value === "string") {
      assert.ok(
        !/https?:\/\//.test(value),
        `${path} carries a network URL — page screenshots must be deterministic (#44)`,
      );
      return;
    }
    if (value instanceof Date) {
      assert.fail(`${path} is a Date — page screenshots must be deterministic (#44)`);
    }
    if (value !== null && typeof value === "object") {
      if (seen.has(value)) return;
      seen.add(value);
      for (const [key, child] of Object.entries(value)) visit(child, `${path}.${key}`);
    }
  };
  for (const name of exportNames) visit(fixtures[name], name);
});
