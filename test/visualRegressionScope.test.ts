/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
// Tests for the affected-stories scoping of issue #114
// (tools/visualRegression/scope.ts + storyGraph.ts): story-id
// derivation, CSF story-file parsing, the changed-file -> story-set
// mapper over a synthetic import graph, the full-run fallback
// triggers, and a real-repo invariant pinning the derived capture
// set against the committed baselines so the mapper cannot drift
// away from what the pipeline actually captures.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import process from "node:process";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { readRepoFile } from "./sourceRead.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

// The tools/visualRegression modules are loaded by path at
// runtime, so the dynamic imports are typed here from the
// modules' actual exports (signatures verified against the sources).
type ParsedStoryFile = { title: string | null; storyExports: string[] };
type StoryGraphModule = {
  sanitizeStoryPart: (part: string) => string;
  storyId: (title: string, exportName: string) => string;
  storyNameFromExport: (key: string) => string;
  parseStoryFile: (text: string) => ParsedStoryFile;
};
type ScopeResult = { mode: string; reasons: string[]; standard: string[]; narrow: string[] };
type ScopeModule = {
  computeScope: (input: {
    repoRoot: string;
    changedFiles: string[];
    forceFull?: boolean;
  }) => ScopeResult;
  isFallbackPath: (file: string) => boolean;
};
type CoverageRow = { group: string; theme: string; stories: number; baselines: number };
type BaselineFiles = Map<string, Set<string>>;
type CoverageListingModule = {
  buildCoverageRows: (
    scope: { standard: string[]; narrow: string[] },
    baselineFiles: BaselineFiles,
  ) => CoverageRow[];
  generateCoverageDocs: (repoRoot: string, docs: string) => string;
  readBaselineFiles: (repoRoot: string) => BaselineFiles;
  renderCoverageTable: (rows: CoverageRow[]) => string;
  themeOfStory: (id: string) => string;
};
type StoryIndexEntry = { file: string; base: string; exportSlug: string; storyId: string };
type StoryIndex = { byId: Map<string, StoryIndexEntry>; byFileKey: Map<string, StoryIndexEntry> };
type CommittedBaseline = { storyId: string; theme: string; narrow: boolean; relPath: string };
type ParsedBaselineFileName = { base: string; exportSlug: string; narrow: boolean; theme: string };
type BaselineResolverModule = {
  baselineRelPath: (
    index: StoryIndex,
    storyId: string,
    theme: string,
    narrow?: boolean,
  ) => string | null;
  listCommittedBaselines: (repoRoot: string) => {
    index: StoryIndex;
    baselines: CommittedBaseline[];
    orphans: string[];
  };
  parseBaselineFileName: (name: string) => ParsedBaselineFileName | null;
};

const { sanitizeStoryPart, storyId, storyNameFromExport, parseStoryFile } = (await import(
  join(repoRoot, "tools/visualRegression/storyGraph.ts")
)) as unknown as StoryGraphModule;
const { computeScope, isFallbackPath } = (await import(
  join(repoRoot, "tools/visualRegression/scope.ts")
)) as unknown as ScopeModule;
const {
  buildCoverageRows,
  generateCoverageDocs,
  readBaselineFiles,
  renderCoverageTable,
  themeOfStory,
} = (await import(
  join(repoRoot, "tools/visualRegression/coverageListing.ts")
)) as unknown as CoverageListingModule;
const { baselineRelPath, listCommittedBaselines, parseBaselineFileName } = (await import(
  join(repoRoot, "tools/visualRegression/baselineResolver.ts")
)) as unknown as BaselineResolverModule;

void test("story id derivation mirrors Storybook's sanitize + startCase", () => {
  assert.equal(sanitizeStoryPart("Pages/Eciperay/RecipesPage"), "pages-eciperay-recipespage");
  assert.equal(storyNameFromExport("CookLogFormOpen"), "Cook Log Form Open");
  assert.equal(storyNameFromExport("Default"), "Default");
  assert.equal(
    storyId("Pages/Eciperay/RecipesPage", "FilterChooserOpen"),
    "pages-eciperay-recipespage--filter-chooser-open",
  );
  assert.equal(storyId("Pages/Eciperay", "MealPlans"), "pages-eciperay--meal-plans");
});

void test("parseStoryFile reads the meta title, not fixture titles", () => {
  const text = [
    'import type { Meta, StoryObj } from "@storybook/react-native";',
    "const meta = {",
    '  title: "Pages/Eciperay/RecipesPage",',
    "  component: RecipesPage,",
    "} satisfies Meta<typeof RecipesPage>;",
    "export default meta;",
    "const recipes = [{ id: '1', title: 'Soup' }];",
    "export const Default: Story = {};",
    "export const Empty: Story = {};",
    "",
  ].join("\n");
  const parsed = parseStoryFile(text);
  assert.equal(parsed.title, "Pages/Eciperay/RecipesPage");
  assert.deepEqual(parsed.storyExports, ["Default", "Empty"]);
});

void test("parseStoryFile falls back to the unique slash-bearing title", () => {
  const text = [
    "export default {",
    '  title: "Widgets/Button",',
    "};",
    "export const Primary = {};",
    "",
  ].join("\n");
  assert.equal(parseStoryFile(text).title, "Widgets/Button");
  assert.equal(parseStoryFile("export const A = {};\n").title, null);
});

// A tiny synthetic src tree with capture-prefixed story titles:
// Leaf is rendered by page A only, Shared by both pages.
function syntheticRepo() {
  const root = mkdtempSync(join(tmpdir(), "dsvr-scope-"));
  const put = (rel: string, text: string) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  put("src/widgets/Leaf.tsx", "export const Leaf = () => null;\n");
  put("src/widgets/Shared.tsx", "export const Shared = () => null;\n");
  put(
    "src/pages/eciperay/PageA.tsx",
    'import { Leaf } from "../../widgets/Leaf.js";\nimport { Shared } from "../../widgets/Shared.js";\nexport const PageA = () => null;\n',
  );
  put(
    "src/pages/eciperay/PageB.tsx",
    'import { Shared } from "../../widgets/Shared.js";\nexport const PageB = () => null;\n',
  );
  put(
    "src/pages/eciperay/RecipesPage.stories.tsx",
    'import { PageA } from "./PageA.js";\nconst meta = { title: "Pages/Eciperay/RecipesPage" };\nexport default meta;\nexport const Default = {};\nexport const Empty = {};\n',
  );
  put(
    "src/pages/eciperay/PageB.stories.tsx",
    'import { PageB } from "./PageB.js";\nconst meta = { title: "Pages/Eciperay/PageB" };\nexport default meta;\nexport const Default = {};\n',
  );
  return root;
}

void test("mapper: changed files map to story ids through the import graph", () => {
  const root = syntheticRepo();
  const leaf = computeScope({ repoRoot: root, changedFiles: ["src/widgets/Leaf.tsx"] });
  assert.equal(leaf.mode, "scoped");
  assert.deepEqual(leaf.standard, [
    "pages-eciperay-recipespage--default",
    "pages-eciperay-recipespage--empty",
  ]);
  // RecipesPage stories also carry the narrow variant.
  assert.deepEqual(leaf.narrow, [
    "pages-eciperay-recipespage--default",
    "pages-eciperay-recipespage--empty",
  ]);
  const shared = computeScope({ repoRoot: root, changedFiles: ["src/widgets/Shared.tsx"] });
  assert.deepEqual(shared.standard, [
    "pages-eciperay-pageb--default",
    "pages-eciperay-recipespage--default",
    "pages-eciperay-recipespage--empty",
  ]);
  assert.deepEqual(shared.narrow, leaf.narrow);
  const storyFile = computeScope({
    repoRoot: root,
    changedFiles: ["src/pages/eciperay/PageB.stories.tsx"],
  });
  assert.deepEqual(storyFile.standard, ["pages-eciperay-pageb--default"]);
  const pageItself = computeScope({
    repoRoot: root,
    changedFiles: ["src/pages/eciperay/PageA.tsx"],
  });
  assert.deepEqual(pageItself.standard, leaf.standard);
  const docsOnly = computeScope({ repoRoot: root, changedFiles: ["docs/guide.md"] });
  assert.equal(docsOnly.mode, "scoped");
  assert.deepEqual(docsOnly.standard, []);
  assert.deepEqual(docsOnly.narrow, []);
});

void test("fallback: shared/harness paths force the full set", () => {
  const root = syntheticRepo();
  const triggers = [
    "src/tokens/spacing.ts",
    "src/themes/eciperay.ts",
    "src/tamagui.config.ts",
    "tools/visualRegression/run.ts",
    "apps/storybook/App.tsx",
    ".github/workflows/ci.yml",
    "package.json",
    "package-lock.json",
    "tsconfig.json",
  ];
  for (const file of triggers) {
    const scope = computeScope({ repoRoot: root, changedFiles: [file] });
    assert.equal(scope.mode, "full", `${file} must force a full run`);
  }
  // One fallback file among mappable ones still forces full.
  const mixed = computeScope({
    repoRoot: root,
    changedFiles: ["src/widgets/Leaf.tsx", "src/tokens/spacing.ts"],
  });
  assert.equal(mixed.mode, "full");
});

void test("fallback: deleted src files, unparseable stories, explicit override", () => {
  const root = syntheticRepo();
  const deleted = computeScope({ repoRoot: root, changedFiles: ["src/widgets/Gone.tsx"] });
  assert.equal(deleted.mode, "full");
  const forced = computeScope({ repoRoot: root, changedFiles: [], forceFull: true });
  assert.equal(forced.mode, "full");
  writeFileSync(join(root, "src/pages/Broken.stories.tsx"), "export const A = {};\n");
  const broken = computeScope({ repoRoot: root, changedFiles: ["src/widgets/Leaf.tsx"] });
  assert.equal(broken.mode, "full");
  assert.match(broken.reasons[0], /Broken\.stories\.tsx/);
});

void test("coverage listing: rows derive from the scope and the files on disk (#284)", () => {
  const scope = {
    standard: [
      "pages-eciperay-recipespage--default",
      "pages-eciperay-recipespage--empty",
      "pages-memorize-myversespage--default",
    ],
    narrow: ["pages-eciperay-recipespage--default"],
  };
  const baselineFiles = new Map([
    [
      "light_warmHarvest",
      new Set([
        "pages-eciperay-recipespage--default.png",
        "pages-eciperay-recipespage--default-narrow.png",
      ]),
    ],
    ["light_quietDawn", new Set(["pages-memorize-myversespage--default.png"])],
  ]);
  const rows = buildCoverageRows(scope, baselineFiles);
  assert.deepEqual(rows, [
    { group: "pages-eciperay-recipespage", theme: "light_warmHarvest", stories: 2, baselines: 1 },
    {
      group: "pages-eciperay-recipespage — narrow variant",
      theme: "light_warmHarvest",
      stories: 1,
      baselines: 1,
    },
    { group: "pages-memorize-myversespage", theme: "light_quietDawn", stories: 1, baselines: 1 },
  ]);
  const table = renderCoverageTable(rows);
  assert.match(table, /\| \*\*Total\*\*.*\| +\*\*4\*\* \| +\*\*3\*\* \|/);
});

void test("colocated baselines resolve through the story index (#530)", () => {
  const { index, baselines, orphans } = listCommittedBaselines(repoRoot);
  // No orphans: every committed baseline PNG sits under a
  // __snapshots__/ directory and names a story file + export in
  // the index, so a renamed story cannot silently strand its
  // PNGs outside the resolver.
  assert.deepEqual(orphans, []);
  assert.ok(baselines.length > 0);
  for (const b of baselines) {
    // Round-trip both directions: the colocated path re-derives
    // from the storyId, and the file name parses back to the
    // same theme/variant.
    assert.equal(baselineRelPath(index, b.storyId, b.theme, b.narrow), b.relPath);
    const parsed = parseBaselineFileName(b.relPath.split("/").at(-1) ?? "");
    assert.ok(parsed, b.relPath);
    assert.equal(parsed.theme, b.theme);
    assert.equal(parsed.narrow, b.narrow);
  }
  assert.equal(
    baselineRelPath(index, "pages-eciperay-recipespage--default", "light_warmHarvest", true),
    "src/pages/eciperay/__snapshots__/RecipesPage--default--narrow--light_warmHarvest.png",
  );
  assert.equal(baselineRelPath(index, "pages-eciperay-nope--default", "light_warmHarvest"), null);
});

void test("isFallbackPath classifies the guardrail list", () => {
  assert.equal(isFallbackPath("tools/visualRegression/scope.ts"), true);
  assert.equal(isFallbackPath("src/widgets/actions/Button.tsx"), false);
  assert.equal(isFallbackPath("metro.config.js"), true);
  assert.equal(isFallbackPath("README.md"), false);
});

// Helpers for the real-repo completeness gate below (issue #128),
// at module scope per the repo lint rules. The coverage-listing
// derivation itself lives in tools/visualRegression/coverageListing.ts
// (issue #284) — the listing assertion below is a pure verification
// that the committed table matches what the generator derives from
// the capture set and the baseline files on disk.

// The baseline-to-story direction of the completeness gate:
// every committed baseline must be derivable from the capture
// set. This runs unconditionally — it does not depend on the
// baselines being complete, so an orphaned baseline (a renamed
// or removed story's PNG) is caught on the PR that causes it.
function assertBaselinesDerivable(scope: ScopeResult, baselineFiles: BaselineFiles) {
  const standard = new Set(scope.standard);
  const narrow = new Set(scope.narrow);
  for (const files of baselineFiles.values()) {
    for (const file of files) {
      if (file.endsWith("-narrow.png") && !standard.has(file.slice(0, -".png".length))) {
        // A story whose own name ends in Narrow (e.g. the
        // MealsHubPage PlansTabLongListNarrow regression cases)
        // has a STANDARD baseline whose file name also ends in
        // "-narrow.png" — the exact standard match above wins;
        // only a file with no standard story of that name is a
        // narrow-variant baseline.
        assert.ok(narrow.has(file.slice(0, -"-narrow.png".length)), `narrow baseline ${file}`);
      } else {
        assert.ok(standard.has(file.slice(0, -".png".length)), `baseline ${file}`);
      }
    }
  }
}

// The story-to-baseline direction: every derivable in-scope
// story must HAVE a committed baseline. Enforced on the release
// PR only (see enforceBaselineGate below): baselines are
// generated there, so an ordinary PR may legitimately add a
// story whose baseline does not exist yet.
function assertScopeCoveredByBaselines(scope: ScopeResult, baselineFiles: BaselineFiles) {
  for (const id of scope.standard) {
    assert.ok(
      baselineFiles.get(themeOfStory(id))?.has(`${id}.png`),
      `missing committed baseline for ${id} (${themeOfStory(id)})`,
    );
  }
  for (const id of scope.narrow) {
    assert.ok(
      baselineFiles.get("light_warmHarvest")?.has(`${id}-narrow.png`),
      `missing committed narrow baseline for ${id}`,
    );
  }
}

// Release-only VR (Stephen's directive, 2026-11-02): native VR
// runs only on the changesets release PR, which is also where
// baselines are generated. The real-repo test below therefore
// splits its enforcement: the parts that do not depend on the
// baselines being complete — the pinned story counts, the
// baseline-to-story direction, and the generated coverage
// listing — run on EVERY PR, so a PR that adds, renames, or
// removes a story must update the counts, drop obsolete
// baselines, and refresh the listing itself (baseline
// automation does none of those, and its listing refresh only
// runs when baselines change, so a stale listing would
// otherwise surface for the first time on the release PR).
// Only the missing-baseline direction is gated on the release
// PR (ci.yml sets DSVR_ENFORCE_BASELINE_GATE=true for release
// PRs): an ordinary PR may add a story without committed
// baselines, and the release PR's VR run generates them before
// the release ships.
const enforceBaselineGate = process.env.DSVR_ENFORCE_BASELINE_GATE === "true";

void test("real repo: derived capture set matches the committed baselines", () => {
  // Completeness gate (issue #128): the mapper's story inventory
  // and the committed baselines must agree in BOTH directions —
  // every baseline derivable and the coverage listing in
  // docs/android-visual-regression.md matching both (checked
  // everywhere), and every derivable in-scope story HAS a
  // committed baseline (that direction checked on the release
  // PR only — see the gate comment above). The
  // Current light set: 151 standard-width stories (126 light_warmHarvest + 20
  // light_quietDawn on disk minus the 3 Reading-screen stories the capture app
  // excludes, ReadingView replicating Memorize's reading screen and landing in
  // B4; the #168 DiscoverPage/DiscoveryCard baselines joined through merges
  // after the #169 +11 / #170 +2 page growth, and #171 added the
  // LandingPage story (+1 standard)). (Component stories are not
  // in the capture set — STANDARD_PREFIXES covers Pages only; the
  // #119 tranches' component stories are Chromatic-covered.)
  const EXPECTED_LIGHT_STORY_COUNT = 285; // +4: bring-current merge of main added the #1119 MonthViewLongTitles / #1121 MonthViewDraggable / #1122 EditableFlatList / #1127 LongProvenanceUrl stories, on top of 281 // +10: #1136 added the ten AdminUsersPage stories (WithUsers / SearchFiltered / SearchNoResults / ToggleInFlight / ToggleSucceeded / ToggleFailed / OwnAdminToggleDisabled / Loading / LoadFailed / Empty), on top of 271 // +3: #1140 added the RecipesPage GroupedOwnSections / BrowseModes / IngredientMode stories (+3 narrow too — every RecipesPage story carries the narrow variant), on top of 268 // +3: #1111 added the AdminPage stories (WithSections / Empty / WithoutNav), on top of 265 // +2: #1112 added the AdminDataQualityPage InFlight / Succeeded stories, on top of 263 // +4: #1056 added the RecipeFormPage PendingImage / ImageCrop / IngredientLinks / IngredientLinking stories, on top of 259 // +3: #1081 added the RecipeFormPage Sectioned / RecipeDetailPage SectionedInstructions / CookingModePage SectionedSteps stories, on top of 256 // +6: #1002 added the UnifiedLandingPage stories, on top of 250 // +2: #1069 added the AppShellPage ContextualHeaderDesktopWeb / ContextualHeaderMobileWeb stories, on top of 248 // +3: #1068 added the RecipeDetailPage PendingImageWide / PendingImageSquare / PendingImageArrived stories, on top of 245 // +3: #1062 added the MealPlanDetailPage EntryPicker / MovePicker / MoveTrigger stories, on top of 242 // +2: #1046 added the AppShellPage WithFeedbackBubble / WithFeedbackBubbleOpen stories, on top of 240 // +1: #1016 added the MealPlanDetailPage UndoNotice story, on top of 239 // +5: #1001 added the five AdminDataQualityPage stories (WithRows / EditingProvenance / FailingActions / Loading / Empty), on top of 234 // +1: #984 added the RecipesPage WithPageTitle story (+1 narrow too — every RecipesPage story carries the narrow variant), on top of 233 // +1: #996 added the ImportImagePage Loading story, on top of 232 // +2 net: #974 added the AppShellPage ContextualHeader / ContextualHeaderFavorited and RecipeDetailPage GuestInSlimBarShell stories (+3) and removed the RecipeDetailPage SignedInClonePending story (-1, its committed baseline deleted with it), on top of 230 // +1: #982 added the CookingModePage SwipeNavigation story, on top of 229 // +1: #987 added the ProfilePage LoadError story, on top of 228 // −2: the #973 rework removed the RecipesPage FilterChooserOpen / WithFiltersAdded stories with the CatalogFiltersBar (their committed baselines are deleted with them), on top of 230 // +1: #964 added the EditVersionPage WithEditName story and +1: #965 added the MealPlanDetailPage DragAndDrop story, on top of 228 (+1: #956 added the ImportTextPage Preloaded story, on top of 227 (+4: #954 added the MealPlanDetailPage MonthView / MonthViewSparse / MonthViewOverflow / MonthViewDropTarget stories and +3: #957 added the ImportReviewPage WithProvenance / WithProvenanceTypeNoValue / WithProvenanceCookbookValue stories, on top of 220 (+1: #948 added the RecipeDetailPage WithWarnings story, on top of 219 (+3: #945 added the RecipeDetailPage AttributionWithLink / AttributionTextOnly / SignedOutAttribution stories, on top of 216 (+1: #941 added the MealPlanDetailPage WeekViewTruncated story, on top of 215 (+2 net: #936 removed the RecipeDetailPage ActivationConfirmationOpen story (-1) and added VersionsHistory / RestoreConfirmationOpen / VersionsHistoryReadOnly (+3), on top of 213 (+1: the #933 AppShellPage WithTabBar story, on top of 212 (+1: the #930 HomePage WithCookLogForm story, on top of 211 (+3: the #919 per-step ingredients stories (CookingModePage PerStepIngredients + StepPanelHidden, MealCookingModePage WithStepIngredients) on top of 208 (+1: the AiSessionPage Loading story, #874 tranche 6, and +1: the MealFormPage Loading story, #874 tranche 7; 206: +1 MealPlanFormPage Loading story, #874 tranche 5; 205: +1 ProfilePage Loading story, #874 tranche 2)

  // the standard set grew by the eight B3a recipe-form stories,
  // #124, the sixteen B3b meals/shopping stories, #125, the
  // twenty-three B3c account/auth stories, #126, the three
  // B4 Memorize settings stories, #127, and the TagsPage
  // inline-edit story, eciperay#254; #185 then retired the
  // RecipesBrowse/SharedWithMe demos and the four
  // SharedWithMePage stories (−6 standard) and added the four
  // Shared* RecipesPage stories (+4 standard, +4 narrow — every
  // RecipesPage story carries the narrow variant), and #242
  // added the VerseSearchPage added-state story (+1 standard),
  // and #255 added the four auth pages' Loading stories
  // (+4 standard) and #254 added the ImportUrlPage
  // Interactive story (+1 standard), #169 added the eight
  // PublicRecipePage stories and three PublicPageFrame stories
  // (+11 standard), #170 added the two LegalDocumentPage
  // stories (+2 standard), and #168 added the eight
  // DiscoverPage stories (+8 standard), and #292 added the
  // RecipesPage LoadingMore story (+1 standard, +1 narrow —
  // every RecipesPage story carries the narrow variant), and
  // #311 added the LandingPage and LegalDocumentPage Wide
  // stories (+2 standard — the wide-viewport manual-QA stories)
  // and #310 added the ImportReviewPage WithImage story
  // (+1 standard — the hero-banner re-check needs an
  // image-bearing story), and #332 added the
  // MealCookingModePage LongBody story (+1 standard — the
  // tall-body scroll case for StepOverlay), and #357 added the
  // RecipeDetailPage CreateDraft story (+1 standard — the
  // create-a-draft callback case), and #374 added the
  // TagsPage FailingSaves story (+1 standard — the
  // create/edit/delete error-surface case), and eciperay#338
  // added the MealCookingModePage LoadError story (+1 standard
  // — the cook-plan load-error surface), and #414 added the
  // MealPlanDetailPage WeeklyTotals story (+1 standard — the
  // weekly-totals / per-day-averages band case), and #415 retired
  // the four Shared* RecipesPage stories (−4 standard, −4 narrow)
  // and added its OwnOnly / DiscoveryOnly / DiscoveryError
  // stories (+3 standard, +3 narrow — every RecipesPage story
  // carries the narrow variant), and #424 retired the
  // MemorizeSettingsPage SyncConflict story and renamed
  // NoApiKeyDriveDisconnected to NoApiKey (−1 standard —
  // Drive sync removed from Memorize), and #439 retired the
  // MemorizeSettingsPage NoApiKey story (−1 standard — the
  // API key section removed from Memorize settings), and
  // #440 added the
  // MealDetailPage and MealFormPage WithDirectIngredients
  // stories (+2 standard — the direct-ingredients section
  // cases), and #438 Part 3 added the sixteen coverage
  // stories (+16 standard — the five new pages' stories:
  // CookingModePage ×3, PayPage ×5, ConsentPreferencesPage ×2,
  // AuthConfirmationPage ×2, RouteErrorPage ×2; plus the
  // RecipeDetailPage SharingAndComments and ProfilePage
  // WithCoverageSections integration stories) — their baselines
  // are generated by the pipeline's auto-commit flow), and
  // #438 Part 5 added the six TabbedShellPage stories
  // (+6 standard — the Memorize tabbed-shell frame cases), and
  // #473 retired the three PublicPageFrame stories
  // (−3 standard — the PublicPageFrame page is removed; its
  // baselines are deleted with it), and #437 added the five
  // AppShellPage stories (+5 standard — the routed-shell frame
  // cases; their baselines are generated by the pipeline's
  // auto-commit flow), and #479 added the MealsHubPage
  // Loading story (+1 standard — the meals-hub loading-state
  // case; its baseline is generated by the pipeline's
  // auto-commit flow).
  // #535 added the three WithEmailError auth-page stories
  // (+3 standard — the SignInPage / SignUpPage /
  // ForgotPasswordPage field-level email error cases; their
  // baselines are generated by the pipeline's auto-commit
  // flow), and #532 added the RecipeDetailPage
  // ActivationConfirmationOpen story (+1 standard — the
  // version-activation confirmation case; its baseline is
  // generated by the pipeline's auto-commit flow), and #542
  // added the AppShellPage WithSearch story (+1 standard — the
  // header-search shell case; its baseline is generated by the
  // pipeline's auto-commit flow), and #559 added the two
  // RecipesPage stories (+2 standard, +2 narrow — the
  // DiscoveryLoadMoreError and OwnLoadMoreWhileDiscoveryError
  // cases; their baselines are generated by the pipeline's
  // auto-commit flow), and #130 T7 added the PublicRecipePage
  // CommentsAsData story (+1 standard — the comments-as-data
  // case; its baseline is generated by the pipeline's
  // auto-commit flow). The #278 tranche 4 merge (PR #580,
  // landed after #579 and #581 reached main) brought the
  // derived standard set to 180 — the constant above is the
  // value computeScope derives from the merged tree. #660 then
  // added the three MealPlanDetailPage week-view stories
  // (+3 standard — WeekView, NonSevenDay, EmptyDay; their
  // baselines are generated by the pipeline's auto-commit flow).
  // #705 added the two MealsHubPage PlansTabLongListNarrow stories
  // (+2 standard — the narrow-width long-list footer-overlap
  // regression cases, loaded and loading; their baselines are
  // generated by the pipeline's auto-commit flow).
  // #721 added the two RecipeDetailPage hero-aspect stories
  // (+2 standard — PortraitHero and PanoramaHero, the clamped
  // aspect-ratio cases; their baselines are generated by the
  // pipeline's auto-commit flow).
  // #729 added the two cooking pages' NoFooter stories
  // (+2 standard — the no-footer host composition regression
  // cases for CookingModePage and MealCookingModePage; their
  // baselines are generated by the pipeline's auto-commit flow).
  // #765 added the five shell-notice / route-error-action stories
  // (+5 standard — RouteErrorPage WithAction, AppShellPage
  // WithNotice / WithNoticeAction, TabbedShellPage WithNotice /
  // WithNoticeAction; their baselines are generated by the
  // pipeline's auto-commit flow).
  // #784 removed DiscoverPage and its nine stories
  // (−9 standard — Default, Empty, ErrorState, FilterChooserOpen,
  // Filtered, Loading, LoadingMore, LoadingOverlay,
  // WithFiltersAdded; their committed baselines are deleted
  // with the page).
  // #791 added the RecipesPage DiscoveryWithActions story
  // (+1 standard, +1 narrow — every RecipesPage story carries
  // the narrow variant; its baselines are generated by the
  // pipeline's auto-commit flow).
  // #757 retired PublicRecipePage and its ten stories
  // (−10 standard — Default, Minimal, Ingredients, Loading,
  // NotFound, Unavailable, SignedOut, SignedInNonOwner,
  // SignedInClonePending, CommentsAsData; their committed
  // baselines are deleted with the page) and added the eight
  // RecipeDetailPage guest stories (+8 standard — SignedOut,
  // SignedInNonOwner, SignedInClonePending, CommentsAsData,
  // SignedOutMinimal, SignedOutIngredients, NotFound,
  // Unavailable; their baselines are generated by the
  // pipeline's auto-commit flow).
  // #852 added the three WithLeadImage stories
  // (+3 standard, +1 narrow — the HomePage / MealPlansPage /
  // RecipesPage photography-led lead cases; every RecipesPage
  // story carries the narrow variant; their baselines are
  // generated by the pipeline's auto-commit flow).
  // eciperay #646 tranche 1 added the MealPlanDetailPage
  // Editable / DayView / EditableError stories and the
  // MealPlanFormPage DetailsOnly story (+4 standard; their
  // baselines are generated by the pipeline's auto-commit flow).
  // #871 added the CookingModePage CookLogFormOpen story
  // and #877 added the FeedbackPage FormWithCancel story
  // (+1 standard; its baseline is generated by the
  // pipeline's auto-commit flow).
  // #874 added the four page Loading stories
  // (+4 standard — MealDetailPage, MyVersesPage,
  // CookingModePage, and ConsentPreferencesPage skeleton
  // states; their baselines are generated by the pipeline's
  // auto-commit flow). The merge of #883 into this branch
  // brought #871's CookLogFormOpen story (+1 standard),
  // whose count bump the merge had dropped — restored here
  // (192 → 193) with its coverage listing.
  // #879 added the seven page-banner stories
  // (+7 standard — AppShellPage WithConsentBanner /
  // WithInstallBanner / WithBanners, TabbedShellPage
  // WithConsentBanner / WithInstallBanner, LandingPage
  // WithConsentBanner / WithBanners; their baselines are
  // generated by the pipeline's auto-commit flow).
  // Combined on merge: 197 + 7 = 204 (main reached 197 once
  // #889 landed #874's four Loading stories on top of the 193
  // this branch last pinned; verified by running computeScope
  // against the merged tree and against origin/main).
  // #936 removed the RecipeDetailPage ActivationConfirmationOpen
  // story (-1 standard — its committed baseline is deleted with
  // it) and added the three versions-history stories
  // (+3 standard — VersionsHistory, RestoreConfirmationOpen,
  // VersionsHistoryReadOnly; their baselines are generated by
  // the pipeline's auto-commit flow): 213 + 2 = 215.
  const scope = computeScope({ repoRoot, changedFiles: [], forceFull: true });
  assert.equal(scope.standard.length, EXPECTED_LIGHT_STORY_COUNT);
  assert.equal(scope.narrow.length, 18);
  const baselineFiles = readBaselineFiles(repoRoot);
  assertBaselinesDerivable(scope, baselineFiles);
  if (enforceBaselineGate) {
    assertScopeCoveredByBaselines(scope, baselineFiles);
  }
  const docs = readRepoFile("docs/android-visual-regression.md");
  assert.equal(
    docs,
    generateCoverageDocs(repoRoot, docs),
    "docs coverage listing matches the generated table (run tools/visualRegression/coverageListing.ts)",
  );
});
