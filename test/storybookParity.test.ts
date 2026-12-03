/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Coverage-parity contract for the two storybooks (design-system
 * #122, B1 of the #121 completion program).
 *
 * The design system has exactly two storybooks over ONE shared set of
 * CSF files in src/:
 *
 * - the react storybook (web): .storybook/ at the repo root,
 *   @storybook/react-vite, published via Chromatic;
 * - the react-native storybook: apps/storybook, @storybook/react-native
 *   in an Expo host app, which also drives the Android VR captures.
 *
 * Both configs glob the same tree (src/**\/*.stories.@(ts|tsx)), and
 * the react-native side materializes that glob through the generated
 * .rnstorybook/storybook.requires.ts (Metro require.context). Parity
 * is therefore a property of three things, all pinned here:
 *
 * 1. Every widget module in src/widgets, every view module in
 *    src/views (#438 Part 2: the page fragments pages share, forms
 *    included), and every page module in src/pages has a sibling
 *    .stories.tsx with the organized title (Widgets/<Name>,
 *    Views/<Name>, Pages/<App>/<Name>) and at least one story — a
 *    module without a story file is invisible in BOTH storybooks.
 * 2. Both storybook configs declare the same stories glob (modulo the
 *    relative prefix), so neither side can quietly narrow its set.
 * 3. The committed storybook.requires.ts still matches the
 *    react-native config's glob, so the generated registry cannot go
 *    stale against the config it was generated from.
 *
 * The naming formalization is pinned too: the root package.json
 * carries storybook:react / build-storybook:react /
 * storybook:react-native scripts (with the legacy `storybook` and
 * `build-storybook` names kept working as aliases — Chromatic's
 * default build script name is `build-storybook`), and
 * apps/storybook carries storybook:react-native.
 *
 * Colocated manual test steps (`<Base>.test.steps.md`, #530) are
 * documentation, not modules: the scans below skip them like
 * `.test.ts` files.
 *
 * Documented exceptions (not components/pages, so no stories):
 * - src/widgets/accessibility.ts — ARIA helper utilities.
 * - src/widgets/modalRegistry.ts — the internal modal-layer
 *   registry (#394); exercised through the Dialog/StepOverlay
 *   stories.
 * - src/widgets/tagColors.ts — the shared tag-color resolver hook
 *   (#207); exercised through the Badge/ColorPickerField stories.
 * - src/widgets/useVariantGlyphInk.ts — the shared variant glyph
 *   ink hook (#587 phase 2); exercised through the Button/
 *   DropdownButton stories.
 * - src/widgets/layout/PageFrame.tsx — internal page-story scaffolding
 *   shared by the page stories; NOT exported from either barrel, so
 *   it is not part of the @spudly/ui surface. It is exercised through
 *   every page story. If it is ever exported, this test fails and a
 *   story decision is required. (It lived in src/pages until #119's
 *   auth tranche moved it out of the no-page-styling rule's scope.)
 * - src/pages/shared/BoundedList.tsx — internal page scaffolding (#119): the
 *   shared bounded FlatList the fixed-shell list pages render. It
 *   imports react-native, so it cannot be a root-exported component;
 *   NOT exported from src/pages/index.ts, exercised through the
 *   pages that use it (VerseSearchPage, MemorizeReviewPage,
 *   MyVersesPage). Same rule as PageFrame: export means a story
 *   decision is required.
 * - src/pages/shared/StepNavControls.tsx — internal page scaffolding
 *   (#587 phase 3 tranche 5): the step-navigation composition both
 *   cooking-mode pages render inside their StepOverlay; NOT exported
 *   from src/pages/index.ts, exercised through the cooking pages'
 *   stories. Same rule as BoundedList: export means a story
 *   decision is required.
 * - src/pages/shared/recipeRow.tsx — the shared recipe-row composition
 *   (#657) RecipesPage and HomePage render; page-local scaffolding,
 *   NOT exported from src/pages/index.ts, exercised through both
 *   pages' stories. Same rule as BoundedList.
 * - src/pages/shared/fixtures.ts — static story fixtures, not a component.
 *
 * Source scan, like the other story contract tests
 * (pagesStoryCategories.test.ts, pageStories.test.ts): the
 * invariants are per-file properties of the source, and the actual
 * story indexes are produced by Storybook in CI (Chromatic build for
 * react, the VR host app for react-native).
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function read(rel: string) {
  return readFileSync(join(root, rel), "utf8");
}

function storyExportCount(source: string) {
  return [...source.matchAll(/^export const \w+/gm)].length;
}

function declaredTitle(source: string) {
  const match = /title: "([^"]+)"/.exec(source);
  return match ? match[1] : null;
}

/** One module's parity obligations: exported from its area index, a
 * sibling story file exists, the story's title satisfies the area's
 * organization rule, and it exports at least one story. */
type ModuleStoryCheck = {
  dir: string;
  index: string;
  base: string;
  titleDescription: string;
  titleMatches: (title: string | null) => boolean;
  specifier?: string;
};

function assertModuleStory({ dir, index, base, titleDescription, titleMatches, specifier }: ModuleStoryCheck) {
  assert.ok(
    index.includes(`from "${specifier ?? `./${base}.js`}"`),
    `${base} is not exported from its area index.ts`,
  );
  const storyPath = join(dir, `${base}.stories.tsx`);
  assert.ok(
    existsSync(storyPath),
    `${base}.stories.tsx is missing — ${base} has no story in either storybook`,
  );
  const story = readFileSync(storyPath, "utf8");
  const title = declaredTitle(story);
  assert.ok(
    titleMatches(title),
    `${base}.stories.tsx declares "${title}" — expected ${titleDescription}`,
  );
  assert.ok(storyExportCount(story) >= 1, `${base}.stories.tsx exports no stories`);
}

// Internal helpers, not widgets: accessibility.ts / tagColors.ts
// are prop/style translators, keyboardActivation.ts is the shared
// web keyboard-activation handler the pressable rows compose
// (#587 phase 3), modalRegistry.ts is the internal
// modal-layer registry Dialog/StepOverlay register in (#394),
// linkOverlay.tsx is the native-only link layer other components
// compose, LabelRow.tsx is the shared label-row implementation
// LabeledField / LabeledGroup compose, RowTextContent.tsx is the
// shared row title/subtitle block CardRow / TextActionCardRow
// compose (#587 phase 2), useVariantGlyphInk.ts is the shared
// variant glyph ink hook Button / DropdownButton compose
// (#587 phase 2),
// and PageFrame.tsx is
// page-story scaffolding (the demo stories' phone-width frame,
// relocated out of src/pages for #119) — none is a standalone
// component with a story of its own, and none is exported from
// the components barrel. (The internal loading-state context,
// LoadingScope, lives in src/contexts now (#278), outside this
// directory entirely.)
const COMPONENT_STORY_EXCEPTIONS = new Set([
  // BigFooter (#410): internal page chrome — NOT exported from the
  // components barrel (pages render it; its data types are the
  // pages barrel's contract). It has its own stories
  // (Widgets/BigFooter) and is exercised through every page story.
  "BigFooter.tsx",
  // PageContentColumn (#628): internal page chrome — NOT exported
  // from the components barrel (shells/views compose it by direct
  // import; #298 pages-only surface). It has its own stories
  // (Widgets/PageContentColumn), like BigFooter.
  "PageContentColumn.tsx",
  // platform.ts (#119): styling-free re-export of Tamagui's isWeb
  // flag for pages' web/native layout choice. Not a component.
  "platform.ts",
  "accessibility.ts",
  // layout.ts (#746): the shared Row/Col/Spacer style resolver —
  // not a component; exercised through the Row/Col/Spacer stories.
  "layout.ts",
  "keyboardActivation.ts",
  "index.ts",
  "modalRegistry.ts",
  "tagColors.ts",
  "linkOverlay.tsx",
  "LabelRow.tsx",
  "RowTextContent.tsx",
  "useVariantGlyphInk.ts",
  // MediaRow / RatingStars (#119 tranche 4): internal widgets
  // composed by recipeRow (the shared recipe-row adapter) — NOT
  // exported from the components barrel (#298 pages-only surface).
  // Each has its own stories (Widgets/MediaRow,
  // Widgets/RatingStars), like BigFooter.
  "MediaRow.tsx",
  // MediaRowTextContent.tsx (#948): MediaRow's text block, split
  // out for the file-length cap — internal, not exported from
  // the components barrel, no story of its own (exercised
  // through the MediaRow stories, like FieldShell).
  "MediaRowTextContent.tsx",
  "RatingStars.tsx",
  "PageFrame.tsx",
  // FieldShell.tsx (#698 tranche 2): the shared labeled-field shell
  // TextField/SearchField compose — internal, not exported from
  // the components barrel, no story of its own (joined widgets
  // from views in #698; it was a views parity exception before).
  "FieldShell.tsx",
  // FieldError.tsx (#804): the shared field-error rendering every
  // form control composes — internal, not exported from the
  // components barrel, no story of its own (exercised through the
  // controls' WithError stories, like FieldShell).
  "FieldError.tsx",
  // pageBodyBackground.ts (#971): the body-background paint seam
  // ScreenContainer's auth variant composes — a plain utility
  // module, not a component, not exported from the components
  // barrel, no story of its own (exercised through the
  // ScreenContainer stories and its contract test).
  "pageBodyBackground.ts",
]);

void test("every widget component has a story file titled Widgets/<Name>", () => {
  const dir = join(root, "src", "widgets");
  const index = read("src/widgets/index.ts");
  const exceptions = COMPONENT_STORY_EXCEPTIONS;
  // The exception files stay unexported (see header): if one is
  // ever exported from the barrel, it becomes public surface and
  // owes a story decision.
  assert.ok(
    !index.includes('from "./PageFrame.js"'),
    "PageFrame must stay unexported from src/widgets/index.ts (internal scaffolding)",
  );
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    // Category subdirectories (#710): a category directory holds
    // its widgets one level down, with titles
    // Widgets/<Category>/<Name> and barrel specifiers
    // ./<category>/<Name>.js. The directory name is a lowercase
    // token; the title segment is the category's display name from
    // the #710 plan's taxonomy (single-word categories just
    // capitalize the directory name).
    if (entry.isDirectory()) {
      const CATEGORY_TITLES: Record<string, string> = {
        actions: "Actions & Navigation",
        content: "Content",
        data: "Data Display",
        feedback: "Feedback & Loading",
        form: "Form",
        layout: "Layout & Structure",
        overlays: "Overlays & Disclosure",
      };
      const category =
        CATEGORY_TITLES[entry.name] ?? entry.name.charAt(0).toUpperCase() + entry.name.slice(1);
      const subdir = join(dir, entry.name);
      for (const sub of readdirSync(subdir, { withFileTypes: true })) {
        assert.ok(
          sub.isFile(),
          `src/widgets/${entry.name}/${sub.name}: unexpected directory — category scans are one level deep`,
        );
        if (
          exceptions.has(sub.name) ||
          sub.name.endsWith(".stories.tsx") ||
          sub.name.endsWith(".test.ts") ||
          sub.name.endsWith(".test.tsx") ||
          sub.name.endsWith(".test.steps.md")
        )
          continue;
        assert.ok(
          sub.name.endsWith(".tsx"),
          `src/widgets/${entry.name}/${sub.name}: unaccounted file — add it to the parity exceptions with a reason, or give it stories`,
        );
        const subBase = sub.name.replace(/\.tsx$/, "");
        assertModuleStory({
          dir: subdir,
          index,
          base: subBase,
          specifier: `./${entry.name}/${subBase}.js`,
          titleDescription: `title "Widgets/${category}/${subBase}"`,
          titleMatches: (t) => t === `Widgets/${category}/${subBase}`,
        });
      }
      continue;
    }
    if (
      exceptions.has(entry.name) ||
      entry.name.endsWith(".stories.tsx") ||
      entry.name.endsWith(".test.ts") ||
      entry.name.endsWith(".test.tsx") ||
      entry.name.endsWith(".test.steps.md")
    )
      continue;
    assert.ok(
      entry.name.endsWith(".tsx"),
      `src/widgets/${entry.name}: unaccounted file — add it to the parity exceptions with a reason, or give it stories`,
    );
    const base = entry.name.replace(/\.tsx$/, "");
    assertModuleStory({
      dir,
      index,
      base,
      titleDescription: `title "Widgets/${base}"`,
      titleMatches: (t) => t === `Widgets/${base}`,
    });
  }
});

void test("every view component has a story file titled Views/<App>/<Name>", () => {
  const dir = join(root, "src", "views");
  const index = read("src/views/index.ts");
  // useImeCompositionGuard.ts is an internal hook (the shared IME
  // composition guard TextField/SearchField compose, #587 phase 2),
  // not a view component — no story of its own.
  // LabeledListSection.tsx is likewise an internal helper (the
  // labeled-list chrome the two recipe list views compose, #587
  // phase 2), not a view component — no story of its own.
  // AuthFormSubmit.tsx is likewise an internal helper (the
  // error-alert + submit tail the four auth forms compose, #587
  // phase 2), not a view component — no story of its own.
  // FieldShell.tsx and SectionMutedText.tsx joined in #587
  // phase 3 (the labeled-field shell TextField/SearchField
  // compose; the section intro line AccountDataView/
  // TransferRecipesView compose), and useFieldA11y.ts is an
  // internal hook — same terms.
  // storyFrame.tsx is likewise an internal helper (the shared
  // StoryFrame the view stories compose, #668), not a view
  // component — no story of its own.
  // tabIconsById.ts is likewise a data module (the shared #880
  // tab-identity → glyph map TabBarView and TabbedShellPage
  // compose, #933), not a view component — no story of its own.
  const exceptions = new Set([
    "index.ts",
    "storyFrame.tsx",
    "tabIconsById.ts",
    "useImeCompositionGuard.ts",
    "useFieldA11y.ts",
    "LabeledListSection.tsx",
    "AuthFormSubmit.tsx",
    "SectionMutedText.tsx",
  ]);
  // #710: views live in per-host-app subdirectories
  // (src/views/<eciperay|memorize|shared>/), titled
  // Views/<App>/<Name>; the parity scan walks each host directory
  // in turn. The views root itself holds only the barrel and the
  // aggregate voice/component tests.
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile()) {
      assert.ok(
        entry.name === "index.ts" || entry.name.includes(".test."),
        `src/views/${entry.name}: unexpected root file — views live in host-app subdirectories (#710)`,
      );
    }
  }
  for (const host of ["eciperay", "memorize", "shared"]) {
    const hostDir = join(dir, host);
    if (!existsSync(hostDir)) continue;
    const hostTitle = host.charAt(0).toUpperCase() + host.slice(1);
    for (const entry of readdirSync(hostDir, { withFileTypes: true })) {
      assert.ok(entry.isFile(), `src/views/${host}/${entry.name}: unexpected directory`);
      if (
        exceptions.has(entry.name) ||
        entry.name.endsWith(".stories.tsx") ||
        entry.name.endsWith(".test.ts") ||
        entry.name.endsWith(".test.tsx") ||
        entry.name.endsWith(".test.steps.md")
      )
        continue;
      assert.ok(
        entry.name.endsWith(".tsx"),
        `src/views/${host}/${entry.name}: unaccounted file — add it to the parity exceptions with a reason, or give it stories`,
      );
      const base = entry.name.replace(/\.tsx$/, "");
      assertModuleStory({
        dir: hostDir,
        index,
        base,
        specifier: `./${host}/${base}.js`,
        titleDescription: `title "Views/${hostTitle}/${base}"`,
        titleMatches: (t) => t === `Views/${hostTitle}/${base}`,
      });
    }
  }
});

void test("every page component has a story file titled Pages/<App>/<Name>", () => {
  const dir = join(root, "src", "pages");
  const index = read("src/pages/index.ts");
  // Internal files with no story of their own (see header):
  // BoundedList is scaffolding exercised through the page stories;
  // fixtures.ts is data; useCatalogPagination.ts is the shared hook
  // (#285) exercised through the RecipesPage/DiscoverPage stories.
  // None is exported from src/pages/index.ts. (PageFrame, the other
  // scaffolding file, moved to src/widgets for #119 — see the
  // components scan's exceptions.)
  const exceptions = new Set([
    "BoundedList.tsx",
    "StepNavControls.tsx",
    "recipeRow.tsx",
    "fixtures.ts",
    "useCatalogPagination.ts",
    "index.ts",
  ]);
  assert.ok(
    !index.includes('from "./PageFrame.js"'),
    "PageFrame is exported from src/pages/index.ts — it is now public surface and needs its own story decision (see storybookParity header)",
  );
  assert.ok(
    !index.includes('from "./shared/BoundedList.js"'),
    "BoundedList is exported from src/pages/index.ts — it is now public surface and needs its own story decision (see storybookParity header)",
  );
  // #710: pages live in per-host-app subdirectories
  // (src/pages/<eciperay|memorize|shared>/); the parity scan
  // walks each host directory in turn.
  for (const host of ["eciperay", "memorize", "shared"]) {
    const hostDir = join(dir, host);
    for (const entry of readdirSync(hostDir, { withFileTypes: true })) {
      // The colocated Android VR baselines (#530), pinned by
      // test/visualRegressionScope.test.ts.
      if (entry.name === "__snapshots__") continue;
      assert.ok(entry.isFile(), `src/pages/${host}/${entry.name}: unexpected directory`);
      if (
        exceptions.has(entry.name) ||
        entry.name.endsWith(".stories.tsx") ||
        entry.name.endsWith(".test.ts") ||
        entry.name.endsWith(".test.tsx") ||
        entry.name.endsWith(".test.steps.md")
      )
        continue;
      assert.ok(
        entry.name.endsWith(".tsx"),
        `src/pages/${host}/${entry.name}: unaccounted file — add it to the parity exceptions with a reason, or give it stories`,
      );
      const base = entry.name.replace(/\.tsx$/, "");
      assertModuleStory({
        dir: hostDir,
        index,
        base,
        specifier: `./${host}/${base}.js`,
        titleDescription: `a Pages/<App>/${base} title (#70)`,
        titleMatches: (t) => t === `Pages/Eciperay/${base}` || t === `Pages/Memorize/${base}`,
      });
    }
  }
});

void test("every story file is organized under Widgets/, Views/, or Pages/<App>/ and exports stories", () => {
  for (const area of ["widgets", "views", "pages"]) {
    const dir = join(root, "src", area);
    // #710: page stories live one level down, in the host-app dirs.
    const names =
      area === "pages" || area === "views"
        ? ["eciperay", "memorize", "shared"].flatMap((host) =>
            existsSync(join(dir, host))
              ? readdirSync(join(dir, host)).map((name) => join(host, name))
              : [],
          )
        : readdirSync(dir);
    for (const name of names) {
      if (!name.endsWith(".stories.tsx")) continue;
      const story = readFileSync(join(dir, name), "utf8");
      const title = declaredTitle(story);
      assert.ok(
        title !== null &&
          (title.startsWith("Widgets/") ||
            title.startsWith("Views/") ||
            title === "Pages/Eciperay" ||
            title === "Pages/Memorize" ||
            title.startsWith("Pages/Eciperay/") ||
            title.startsWith("Pages/Memorize/")),
        `src/${area}/${name} declares title "${title}" — stories live under Widgets/, Views/, or Pages/<App>/`,
      );
      assert.ok(storyExportCount(story) >= 1, `src/${area}/${name} exports no stories`);
    }
  }
});

/** The stories glob(s) a Storybook config declares, normalized by
 * stripping the relative prefix so the web and react-native configs
 * can be compared for covering the same tree. */
function storyGlobs(configSource: string) {
  return [...configSource.matchAll(/"([^"]*\.stories\.[^"]*)"/g)]
    .map((m) => (m[1] ?? "").replace(/^(\.\.\/)+/, ""))
    .sort();
}

void test("both storybook configs glob the same src story tree", () => {
  const web = storyGlobs(read(".storybook/main.ts"));
  const rn = storyGlobs(read("apps/storybook/.rnstorybook/main.ts"));
  assert.deepEqual(
    web,
    ["src/**/*.stories.@(ts|tsx)"],
    "web .storybook/main.ts stories glob changed — update the parity contract deliberately",
  );
  assert.deepEqual(
    rn,
    web,
    "react-native .rnstorybook/main.ts must glob the same story tree as the web config",
  );
});

void test("the committed react-native story registry matches its config glob", () => {
  const requires = read("apps/storybook/.rnstorybook/storybook.requires.ts");
  assert.ok(
    requires.includes('directory: "../../src"'),
    "storybook.requires.ts does not point at ../../src — regenerate with `npm run generate` in apps/storybook",
  );
  assert.ok(
    requires.includes('files: "**/*.stories.@(ts|tsx)"'),
    "storybook.requires.ts files pattern drifted from the .rnstorybook/main.ts glob — regenerate with `npm run generate` in apps/storybook",
  );
  assert.ok(
    requires.includes("require.context("),
    "storybook.requires.ts must include stories via require.context",
  );
});

void test("package scripts name both storybooks (legacy names kept as aliases)", () => {
  type PackageJson = {
    scripts: Record<string, string>;
  };
  const rootPkg = JSON.parse(read("package.json")) as PackageJson;
  for (const name of ["storybook:react", "build-storybook:react", "storybook:react-native"]) {
    assert.ok(
      rootPkg.scripts[name],
      `root package.json is missing the "${name}" script (#122 naming)`,
    );
  }
  for (const legacy of ["storybook", "build-storybook"]) {
    assert.ok(
      rootPkg.scripts[legacy],
      `root package.json dropped the legacy "${legacy}" script — it must keep working (Chromatic builds with the default "build-storybook" script name)`,
    );
  }
  const appPkg = JSON.parse(read("apps/storybook/package.json")) as PackageJson;
  assert.ok(
    appPkg.scripts["storybook:react-native"],
    'apps/storybook package.json is missing the "storybook:react-native" script (#122 naming)',
  );
});
