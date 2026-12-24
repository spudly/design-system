/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Coverage-parity contract for the two storybooks (design-system
 * #122, B1 of the #121 completion program).
 *
 * The design system has exactly two storybooks over ONE shared set of
 * CSF files in src/:
 *
 * - the react storybook (web): apps/storybook-web (.storybook/ config),
 *   @storybook/react-vite, published via Chromatic;
 * - the react-native storybook: apps/storybook-native, @storybook/react-native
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
 * 3. The naming formalization: the root package.json
 *    carries storybook:react / build-storybook:react /
 *    storybook:react-native scripts (with the legacy `storybook` and
 *    `build-storybook` names kept working as aliases — Chromatic's
 *    default build script name is `build-storybook`), and
 *    apps/storybook-native carries storybook:react-native.
 *
 * Converted in #981: the scans now run over the BUILT tree. The
 * build compiles every src module and every CSF file into dist/
 * with the same layout, so the parity obligations are checked
 * there: a module's built sibling `<Name>.stories.js` must exist,
 * and importing it gives the exact meta Storybook registers
 * (`default.title`) and the story exports it carries. Barrel
 * membership is read off the built area declarations
 * (dist/<area>/index.d.ts) — for widgets, which have no barrel
 * since #1270, membership is the per-component subpath map in
 * package.json. The two storybook config modules are
 * pure config objects, so they are EXECUTED through jiti (the
 * loader nativeStoryLinks.test.ts uses for apps/storybook-native
 * modules) and their `stories` arrays compared as values.
 * DELETED: the former check that the committed
 * storybook.requires.ts still matches the react-native config's
 * glob. The registry is generator output that imports
 * @storybook/react-native and calls require.context — it cannot
 * be loaded in plain Node, and its regeneration is the Storybook
 * generate step of the react-native workflow, not a runtime
 * surface this suite can observe.
 *
 * Colocated manual test steps (`<Base>.test.steps.md`, #530) are
 * documentation, not modules: they are not compiled into dist/,
 * so the built-tree scans never see them.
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
 *   NOT exported as a page subpath, exercised through the
 *   pages that use it (VerseSearchPage,
 *   MyVersesPage). Same rule as PageFrame: export means a story
 *   decision is required.
 * - src/pages/shared/StepNavControls.tsx — internal page scaffolding
 *   (#587 phase 3 tranche 5): the step-navigation composition both
 *   cooking-mode pages render inside their StepOverlay; NOT exported
 *   as a page subpath, exercised through the cooking pages'
 *   stories. Same rule as BoundedList: export means a story
 *   decision is required.
 * - src/pages/shared/recipeRow.tsx — the shared recipe-row composition
 *   (#657) RecipesPage and HomePage render; page-local scaffolding,
 *   NOT exported as a page subpath, exercised through both
 *   pages' stories. Same rule as BoundedList.
 * - src/pages/shared/AdminSectionNav.tsx — internal page scaffolding
 *   (#1018): the shared admin section navigation the admin pages
 *   (TagsPage, AdminPage, AdminUsersPage) render; the component
 *   itself is NOT exported as a page subpath (only its
 *   AdminSectionNavData / AdminSectionNavItem data types are, so
 *   hosts can type the pages' `adminNav` prop), exercised through
 *   the admin pages' stories.
 *   Same rule as BoundedList: export of the component means a story
 *   decision is required.
 * - src/pages/shared/fixtures/ — static story fixtures, not components.
 * - src/widgets/actions/pressAndHoldTracker.ts — framework-free
 *   hold clock PressAndHoldButton drives (#1183); plain utility
 *   functions, not a component, exercised through the
 *   PressAndHoldButton stories and its own unit tests.
 * - src/widgets/actions/pressAndHoldVisualState.ts — framework-free
 *   visual-state/status-copy helpers for PressAndHoldButton
 *   (#1183); plain utility functions, not a component, exercised
 *   through the PressAndHoldButton stories and its own unit tests.
 * - src/widgets/actions/pressAndHoldFill.ts — framework-free
 *   fill-props helper for PressAndHoldButton (#1183); a plain
 *   utility function, not a component, exercised through the
 *   PressAndHoldButton stories and its own unit tests.
 */
import "./registerSvgStub.js";
import "./registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { createJiti } from "jiti";

import { isParitySkippable } from "./sourceRead.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

/** Read a built declaration or data file (dist output / package.json). */
function readBuilt(rel: string) {
  return readFileSync(join(root, rel), "utf8");
}

type StoryModule = {
  default?: { title?: string };
  [story: string]: unknown;
};

async function loadStoryModule(path: string): Promise<StoryModule> {
  return (await import(pathToFileURL(path).href)) as StoryModule;
}

function storyExportCount(storyModule: StoryModule) {
  return Object.keys(storyModule).filter((name) => name !== "default").length;
}

/** One module's parity obligations: exported from its area index, a
 * sibling story file exists in the built tree, the story's title
 * satisfies the area's organization rule, and it exports at least
 * one story. */
type ModuleStoryCheck = {
  dir: string;
  index: string;
  base: string;
  titleDescription: string;
  titleMatches: (title: string | null) => boolean;
  specifier?: string;
};

async function assertModuleStory({
  dir,
  index,
  base,
  titleDescription,
  titleMatches,
  specifier,
}: ModuleStoryCheck) {
  assert.ok(
    index.includes(`from "${specifier ?? `./${base}.js`}"`),
    `${base} is not exported from its area index`,
  );
  const storyPath = join(dir, `${base}.stories.js`);
  assert.ok(
    readdirSync(dir).includes(`${base}.stories.js`),
    `${base}.stories.js is missing from the built tree — ${base} has no story in either storybook`,
  );
  const storyModule = await loadStoryModule(storyPath);
  const title = storyModule.default?.title ?? null;
  assert.ok(
    titleMatches(title),
    `${base}.stories declares "${title}" — expected ${titleDescription}`,
  );
  assert.ok(storyExportCount(storyModule) >= 1, `${base}.stories exports no stories`);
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
// (Names below are the built .js forms of the source files named
// in the comments.)
const COMPONENT_STORY_EXCEPTIONS = new Set([
  // BigFooter (#410): internal page chrome — NOT exported from the
  // components barrel (pages render it; its data types are the
  // pages barrel's contract). It has its own stories
  // (Widgets/BigFooter) and is exercised through every page story.
  "BigFooter.js",
  // PageContentColumn (#628): internal page chrome — NOT exported
  // from the components barrel (shells/views compose it by direct
  // import; #298 pages-only surface). It has its own stories
  // (Widgets/PageContentColumn), like BigFooter.
  "PageContentColumn.js",
  // platform.ts (#119): styling-free re-export of Tamagui's isWeb
  // flag for pages' web/native layout choice. Not a component.
  "platform.js",
  "accessibility.js",
  // searchHelpFixture.ts (#979 final tranche): the shared
  // search-syntax help content the SearchField/AppTopBar
  // stories demo — data, not a component.
  "searchHelpFixture.js",
  // versionToolbar.tsx (#979 final tranche): the shared
  // version-picker toolbar the Toolbar/ActionsComposite
  // stories render — a story helper, not a component.
  "versionToolbar.js",
  // stepDots.tsx (#979 final tranche): the shared step-dot
  // row the StepOverlay stories render — a story helper,
  // not a component.
  "stepDots.js",
  // layout.ts (#746): the shared Row/Col/Spacer style resolver —
  // not a component; exercised through the Row/Col/Spacer stories.
  "layout.js",
  "keyboardActivation.js",
  "index.js",
  "modalRegistry.js",
  "tagColors.js",
  "linkOverlay.js",
  "LabelRow.js",
  // skeletonOverlay.tsx (#979 final tranche): the shared
  // loading-overlay story frame the data stories compose —
  // not a component; exercised through those stories.
  "skeletonOverlay.js",
  "RowTextContent.js",
  "useVariantGlyphInk.js",
  // MediaRow / RatingStars (#119 tranche 4): internal widgets
  // composed by recipeRow (the shared recipe-row adapter) — NOT
  // exported from the components barrel (#298 pages-only surface).
  // Each has its own stories (Widgets/MediaRow,
  // Widgets/RatingStars), like BigFooter.
  "MediaRow.js",
  // MediaRowTextContent.tsx (#948): MediaRow's text block, split
  // out for the file-length cap — internal, not exported from
  // the components barrel, no story of its own (exercised
  // through the MediaRow stories, like FieldShell).
  "MediaRowTextContent.js",
  "RatingStars.js",
  "PageFrame.js",
  // FieldShell.tsx (#698 tranche 2): the shared labeled-field shell
  // TextField/SearchField compose — internal, not exported from
  // the components barrel, no story of its own (joined widgets
  // from views in #698; it was a views parity exception before).
  "FieldShell.js",
  // FieldError.tsx (#804): the shared field-error rendering every
  // form control composes — internal, not exported from the
  // components barrel, no story of its own (exercised through the
  // controls' WithError stories, like FieldShell).
  "FieldError.js",
  // pageBodyBackground.ts (#971): the body-background paint seam
  // ScreenContainer's auth variant composes — a plain utility
  // module, not a component, not exported from the components
  // barrel, no story of its own (exercised through the
  // ScreenContainer stories and its contract test).
  "pageBodyBackground.js",
  // nativePicker.ts (#1014): the picker import seam SelectField's
  // native branch composes — it re-exports the platform Picker
  // through the compiled ESM entry, is not a component of its own,
  // is not exported from the components barrel, and has no story
  // of its own (exercised through the SelectField stories and its
  // contract test, like FieldError).
  "nativePicker.js",
  // nativePicker.native.ts (#1023): the native half of the same
  // picker import seam — Metro selects it ahead of nativePicker.ts
  // on native platforms; it re-exports the platform Picker through
  // the bare specifier, is not a component of its own, is not
  // exported from the components barrel, and has no story of its
  // own (exercised through the SelectField stories, like
  // nativePicker.ts above).
  "nativePicker.native.js",
  // pressAndHoldTracker.ts (#1183): the framework-free hold clock
  // PressAndHoldButton drives — plain utility functions, not a
  // component, no story of its own (exercised through the
  // PressAndHoldButton stories and its own unit tests, like
  // pageBodyBackground.ts above; its barrel exports are the
  // utilities hosts compose, like tagColors.ts / layout.ts).
  "pressAndHoldTracker.js",
  // pressAndHoldVisualState.ts (#1183): the framework-free
  // visual-state and status-copy helpers PressAndHoldButton
  // composes — plain utility functions, not a component, no
  // story of its own (exercised through the PressAndHoldButton
  // stories and its own unit tests, like pressAndHoldTracker.ts
  // above).
  "pressAndHoldVisualState.js",
  // pressAndHoldFill.ts (#1183): the framework-free fill-props
  // helper PressAndHoldButton composes — a plain utility
  // function, not a component, no story of its own (exercised
  // through the PressAndHoldButton stories and its own unit
  // tests, like pressAndHoldVisualState.ts above).
  "pressAndHoldFill.js",
]);

void test("every widget component has a story file titled Widgets/<Name>", async () => {
  const dir = join(dist, "widgets");
  // #1270: there is no widgets barrel — membership is the
  // per-component subpath map in package.json, rendered here in
  // the barrel specifier shape assertModuleStory scans for.
  const pkgExports = (
    JSON.parse(readBuilt("package.json")) as { exports: Record<string, unknown> }
  ).exports;
  const index = Object.keys(pkgExports)
    .filter((key) => key.startsWith("./widgets/"))
    .map((key) => `from ".${key.slice("./widgets".length)}.js"`)
    .join("\n");
  const exceptions = COMPONENT_STORY_EXCEPTIONS;
  // The exception files stay unexported (see header): if one is
  // ever exported from the barrel, it becomes public surface and
  // owes a story decision.
  assert.ok(
    !index.includes("PageFrame.js"),
    "PageFrame must stay unexported as a widget subpath (internal scaffolding)",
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
          `dist/widgets/${entry.name}/${sub.name}: unexpected directory — category scans are one level deep`,
        );
        if (isParitySkippable(sub.name, exceptions)) continue;
        assert.ok(
          sub.name.endsWith(".js"),
          `dist/widgets/${entry.name}/${sub.name}: unaccounted file — add it to the parity exceptions with a reason, or give it stories`,
        );
        const subBase = sub.name.replace(/\.js$/, "");
        await assertModuleStory({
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
    if (isParitySkippable(entry.name, exceptions)) continue;
    assert.ok(
      entry.name.endsWith(".js"),
      `dist/widgets/${entry.name}: unaccounted file — add it to the parity exceptions with a reason, or give it stories`,
    );
    const base = entry.name.replace(/\.js$/, "");
    await assertModuleStory({
      dir,
      index,
      base,
      titleDescription: `title "Widgets/${base}"`,
      titleMatches: (t) => t === `Widgets/${base}`,
    });
  }
});

void test("every view component has a story file titled Views/<App>/<Name>", async () => {
  const dir = join(dist, "views");
  // #1270: there is no views barrel — membership is the
  // per-component subpath map in package.json, rendered here in
  // the barrel specifier shape assertModuleStory scans for.
  const pkgExports = (
    JSON.parse(readBuilt("package.json")) as { exports: Record<string, unknown> }
  ).exports;
  const index = Object.keys(pkgExports)
    .filter((key) => key.startsWith("./views/"))
    .map((key) => `from ".${key.slice("./views".length)}.js"`)
    .join("\n");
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
  // recipeListStory.tsx is likewise an internal helper (the
  // shared story harness the two recipe list views' stories
  // compose, #979 tranche 3), not a view component — no story
  // of its own.
  // authFormStory.tsx is likewise an internal helper (the
  // shared story harness the auth form/page stories compose,
  // #979 final tranche), not a view component — no story
  // of its own.
  // recipeFormStoryHosts.tsx is likewise an internal helper
  // (the shared story hosts — crop state, walk-through state —
  // the recipe form slot stories compose, #1056), not a view
  // component — no story of its own.
  // (Names below are the built .js forms of those source files.)
  const exceptions = new Set([
    "storyFrame.js",
    "recipeFormStoryHosts.js",
    "tabIconsById.js",
    "useImeCompositionGuard.js",
    "useFieldA11y.js",
    "LabeledListSection.js",
    "AuthFormSubmit.js",
    "SectionMutedText.js",
    "recipeListStory.js",
    "authFormStory.js",
  ]);
  // #710: views live in per-host-app subdirectories
  // (dist/views/<eciperay|memorize|shared>/, built from
  // src/views/<host>/), titled Views/<App>/<Name>; the parity
  // scan walks each host directory in turn. The views root itself
  // holds no files — the barrel is gone (#1270) and views live in
  // host-app subdirectories (#710).
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile()) {
      assert.ok(
        false,
        `dist/views/${entry.name}: unexpected root file — views live in host-app subdirectories (#710)`,
      );
    }
  }
  for (const host of ["eciperay", "memorize", "shared"]) {
    const hostDir = join(dir, host);
    if (!existsSync(hostDir)) continue;
    const hostTitle = host.charAt(0).toUpperCase() + host.slice(1);
    for (const entry of readdirSync(hostDir, { withFileTypes: true })) {
      assert.ok(entry.isFile(), `dist/views/${host}/${entry.name}: unexpected directory`);
      if (isParitySkippable(entry.name, exceptions)) continue;
      assert.ok(
        entry.name.endsWith(".js"),
        `dist/views/${host}/${entry.name}: unaccounted file — add it to the parity exceptions with a reason, or give it stories`,
      );
      const base = entry.name.replace(/\.js$/, "");
      await assertModuleStory({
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

void test("every page component has a story file titled Pages/<App>/<Name>", async () => {
  const dir = join(dist, "pages");
  // #1270: there is no pages barrel — membership is the
  // per-component subpath map in package.json, rendered here in
  // the barrel specifier shape assertModuleStory scans for.
  const pkgExports = (
    JSON.parse(readBuilt("package.json")) as { exports: Record<string, unknown> }
  ).exports;
  const index = Object.keys(pkgExports)
    .filter((key) => key.startsWith("./pages/"))
    .map((key) => `from ".${key.slice("./pages".length)}.js"`)
    .join("\n");
  // Internal files with no story of their own (see header):
  // BoundedList is scaffolding exercised through the page stories;
  // the fixtures/ directory is data; useCatalogPagination.ts is the shared hook
  // (#285) exercised through the RecipesPage/DiscoverPage stories.
  // recipeFormStory.ts is the shared recipe-form story hook
  // (#979 tranche 2) exercised through the EditRecipePage and
  // EditVersionPage stories.
  // AdminSectionNav.js (#1018) is likewise internal scaffolding —
  // only its data types are exported from the pages barrel, and it
  // is exercised through the TagsPage/AdminPage/AdminUsersPage stories.
  // None of the components/hooks is exported as a page subpath.
  // (PageFrame, the other scaffolding file, moved to src/widgets
  // for #119 — see the components scan's exceptions.)
  // (Names below are the built .js forms of those source files.)
  const exceptions = new Set([
    "BoundedList.js",
    "StepNavControls.js",
    "recipeRow.js",
    "recipeFormStory.js",
    "mealFormStory.js",
    "AdminSectionNav.js",
    // AdminUsersPage's split modules (#1136): its types, copy
    // defaults, row, and list sections — internal scaffolding
    // exercised through the AdminUsersPage stories, not exported
    // as page subpaths as standalone modules (the public
    // types surface through AdminUsersPage.js). The delete
    // flow's hook and confirmation modules (#1177) and the
    // toggle flow's hook are the same: internal scaffolding
    // exercised through the AdminUsersPage stories.
    "AdminUsersCopy.js",
    "AdminUsersDelete.js",
    "AdminUsersDeleteConfirmation.js",
    "AdminUsersList.js",
    "AdminUsersRow.js",
    "AdminUsersToggle.js",
    "AdminUsersTypes.js",
    "useCatalogPagination.js",
    // UnifiedLandingPage's page-local modules (#1002): its type
    // module and the one-component-per-module lead/section/
    // showcase scaffolding it composes — exercised through the
    // UnifiedLandingPage stories, not exported as
    // a page subpath.
    "UnifiedLandingPageTypes.js",
    "UnifiedLandingPageGuestLead.js",
    "UnifiedLandingPageSignedInLead.js",
    "UnifiedLandingPageRecipeRailSection.js",
    "UnifiedLandingPageFeaturesSection.js",
    "UnifiedLandingPageShowcase.js",
    "UnifiedLandingPageShowcaseExamples.js",
    "UnifiedLandingPageShowcaseComparison.js",
    "UnifiedLandingPageExamplesCarousel.js",
    // The unified landing fixtures (#1002) live at the shared
    // level, not in fixtures/, because they import the story
    // images — the nativeStoryLinks premise test imports every
    // dist/pages/shared/fixtures/*.js module, and an image import
    // chain cannot resolve in the built tree. Data only, exercised
    // through the UnifiedLandingPage stories.
    "unifiedLandingFixture.js",
    "unifiedLandingRailFixture.js",
    "unifiedLandingFeaturesFixture.js",
    "unifiedLandingFeaturesAFixture.js",
    "unifiedLandingFeaturesBFixture.js",
  ]);
  assert.ok(
    !index.includes("PageFrame.js"),
    "PageFrame is exported as a page subpath — it is now public surface and needs its own story decision (see storybookParity header)",
  );
  assert.ok(
    !index.includes("BoundedList.js"),
    "BoundedList is exported as a page subpath — it is now public surface and needs its own story decision (see storybookParity header)",
  );
  // #710: pages live in per-host-app subdirectories
  // (dist/pages/<eciperay|memorize|shared>/, built from
  // src/pages/<host>/); the parity scan walks each host
  // directory in turn.
  for (const host of ["eciperay", "memorize", "shared"]) {
    const hostDir = join(dir, host);
    for (const entry of readdirSync(hostDir, { withFileTypes: true })) {
      // The fixtures directory (#1045) holds the per-fixture data
      // modules — data, not page components with stories.
      if (host === "shared" && entry.name === "fixtures") continue;
      assert.ok(entry.isFile(), `dist/pages/${host}/${entry.name}: unexpected directory`);
      if (isParitySkippable(entry.name, exceptions)) continue;
      assert.ok(
        entry.name.endsWith(".js"),
        `dist/pages/${host}/${entry.name}: unaccounted file — add it to the parity exceptions with a reason, or give it stories`,
      );
      const base = entry.name.replace(/\.js$/, "");
      await assertModuleStory({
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

void test("every story file is organized under Widgets/, Views/, or Pages/<App>/ and exports stories", async () => {
  for (const area of ["widgets", "views", "pages"]) {
    const dir = join(dist, area);
    // #710: page and view stories live one level down, in the
    // host-app dirs; widget stories live in the category dirs.
    const names =
      area === "pages" || area === "views"
        ? ["eciperay", "memorize", "shared"].flatMap((host) =>
            existsSync(join(dir, host))
              ? readdirSync(join(dir, host)).map((name) => join(host, name))
              : [],
          )
        : readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
            entry.isDirectory()
              ? readdirSync(join(dir, entry.name)).map((name) => join(entry.name, name))
              : [entry.name],
          );
    for (const name of names) {
      if (!name.endsWith(".stories.js")) continue;
      const storyModule = await loadStoryModule(join(dir, name));
      const title = storyModule.default?.title ?? null;
      assert.ok(
        title !== null &&
          (title.startsWith("Widgets/") ||
            title.startsWith("Views/") ||
            title === "Pages/Eciperay" ||
            title === "Pages/Memorize" ||
            title.startsWith("Pages/Eciperay/") ||
            title.startsWith("Pages/Memorize/")),
        `dist/${area}/${name} declares title "${title}" — stories live under Widgets/, Views/, or Pages/<App>/`,
      );
      assert.ok(storyExportCount(storyModule) >= 1, `dist/${area}/${name} exports no stories`);
    }
  }
});

type StorybookConfigModule = { default?: { stories?: string[] } };

/** The stories glob(s) a Storybook config declares, normalized by
 * stripping the relative prefix so the web and react-native configs
 * can be compared for covering the same tree. */
function storyGlobs(config: StorybookConfigModule) {
  return (config.default?.stories ?? []).map((glob) => glob.replace(/^(\.\.\/)+/, "")).sort();
}

void test("both storybook configs glob the same src story tree", async () => {
  const jiti = createJiti(import.meta.url);
  const web = storyGlobs(
    await jiti.import<StorybookConfigModule>(join(root, "apps/storybook-web/.storybook/main.ts")),
  );
  const rn = storyGlobs(
    await jiti.import<StorybookConfigModule>(join(root, "apps/storybook-native/.rnstorybook/main.ts")),
  );
  assert.deepEqual(
    web,
    ["src/**/*.stories.@(ts|tsx)"],
    "web apps/storybook-web/.storybook/main.ts stories glob changed — update the parity contract deliberately",
  );
  assert.deepEqual(
    rn,
    web,
    "react-native .rnstorybook/main.ts must glob the same story tree as the web config",
  );
});

void test("package scripts name both storybooks (legacy names kept as aliases)", () => {
  type PackageJson = {
    scripts: Record<string, string>;
  };
  const rootPkg = JSON.parse(readBuilt("package.json")) as PackageJson;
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
  const webPkg = JSON.parse(readBuilt("apps/storybook-web/package.json")) as PackageJson;
  for (const name of ["storybook:react", "build-storybook:react"]) {
    assert.ok(
      webPkg.scripts[name],
      `apps/storybook-web package.json is missing the "${name}" script (#1031)`,
    );
  }
  const appPkg = JSON.parse(readBuilt("apps/storybook-native/package.json")) as PackageJson;
  assert.ok(
    appPkg.scripts["storybook:react-native"],
    'apps/storybook-native package.json is missing the "storybook:react-native" script (#122 naming)',
  );
});
