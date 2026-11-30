import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

/**
 * Contract tests for #438 Part 3 (page/frame coverage for the
 * audited widget uses): the Part 0 audit dispositioned 18
 * widget specifiers COVERAGE — hosts imported them directly
 * because no page or view composed the surface. Part 3
 * composes those surfaces in the design system:
 *
 * - 11 new views (src/views, internal — never root-exported)
 *   carrying the profile sections, the recipe sharing /
 *   comments sections, the confirmation dialog, the two
 *   banners, and the cooking ingredients panel;
 * - 5 new pages (CookingModePage, PayPage,
 *   ConsentPreferencesPage, AuthConfirmationPage,
 *   RouteErrorPage) on the public pages surface;
 * - additive data props on RecipeDetailPage (sharing /
 *   comments sections + three confirmation dialogs),
 *   ProfilePage (four typed sections), ImportImagePage (the
 *   import-anyway intent), and RecipesPage (own-section
 *   load-more rows);
 * - StepOverlay's accessory slot, which places the cooking
 *   ingredients panel between the step label and the body.
 *
 * Source-scan style, like the other contract tests.
 */

const read = (rel: string) => readFileSync(rel, "utf8");

const NEW_VIEWS = [
  "AccountDataView",
  "ConfirmActionView",
  "ConsentBannerView",
  "FeedbackPreferenceView",
  "InstallBannerView",
  "RecipeCommentsView",
  "RecipeExportPickerView",
  "RecipeSharingView",
  "ScaledIngredientsView",
  "SubscriptionView",
  "TransferRecipesView",
] as const;

const NEW_PAGES = [
  "AuthConfirmationPage",
  "ConsentPreferencesPage",
  "CookingModePage",
  "PayPage",
  "RouteErrorPage",
] as const;

void test("Part 3 views are exported from the views barrel and stay off the public surface", () => {
  const viewsBarrel = read("src/views/index.ts");
  const pagesBarrel = read("src/pages/index.ts");
  const root = read("src/index.ts");
  for (const name of NEW_VIEWS) {
    assert.match(
      viewsBarrel,
      new RegExp(String.raw`export \{[^}]*\b${name}\b[^}]*\} from "\./(?:eciperay|shared|memorize)/${name}\.js"`),
      `${name} is exported from src/views/index.ts`,
    );
    assert.equal(existsSync(`src/views/eciperay/${name}.tsx`) || existsSync(`src/views/shared/${name}.tsx`), true, `${name}.tsx exists`);
    assert.equal(existsSync(`src/views/eciperay/${name}.stories.tsx`) || existsSync(`src/views/shared/${name}.stories.tsx`), true, `${name} has stories`);
    assert.doesNotMatch(pagesBarrel, new RegExp(String.raw`\b${name}\b`), `${name} is not a page export`);
    assert.doesNotMatch(root, new RegExp(String.raw`\b${name}\b`), `${name} is not root-exported`);
  }
});

void test("Part 3 pages are exported from the pages barrel, with stories", () => {
  const pagesBarrel = read("src/pages/index.ts");
  for (const name of NEW_PAGES) {
    assert.match(
      pagesBarrel,
      new RegExp(String.raw`export \{[^}]*\b${name}\b[^}]*\} from "\./eciperay/${name}\.js"`),
      `${name} is exported from src/pages/index.ts`,
    );
    assert.equal(existsSync(`src/pages/eciperay/${name}.tsx`), true, `${name}.tsx exists`);
    assert.equal(existsSync(`src/pages/eciperay/${name}.stories.tsx`), true, `${name} has stories`);
  }
});

void test("RecipeDetailPage renders the sharing / comments views and the confirmation dialogs from data props", () => {
  const source = read("src/pages/eciperay/RecipeDetailPage.tsx");
  assert.match(source, /sharing\?: RecipeDetailPageSharing \| null/);
  assert.match(source, /comments\?: RecipeDetailPageComments \| null/);
  assert.match(source, /<RecipeSharingView \{\.\.\.sharing\} \/>/);
  assert.match(source, /<RecipeCommentsView \{\.\.\.commentsData\} \/>/);
  // The sharing/comments render slots were removed in #682 — the
  // data props above are the only paths.
  assert.doesNotMatch(source, /renderSharingControls/);
  assert.doesNotMatch(source, /renderComments/);
  assert.match(source, /recipeDeleteConfirmation\?: RecipeDetailPageConfirmation \| null/);
  assert.match(source, /cookLogDeleteConfirmation\?: RecipeDetailPageConfirmation \| null/);
  assert.match(source, /nutritionNotice\?: RecipeDetailPageConfirmation \| null/);
  assert.match(source, /<ConfirmActionView \{\.\.\.props\.recipeDeleteConfirmation\} \/>/);
  assert.match(source, /<ConfirmActionView \{\.\.\.props\.cookLogDeleteConfirmation\} \/>/);
  assert.match(source, /<ConfirmActionView \{\.\.\.props\.nutritionNotice\} \/>/);
});

void test("ProfilePage renders its four covered sections from typed data props", () => {
  const source = read("src/pages/eciperay/ProfilePage.tsx");
  assert.match(source, /subscription\?: ProfilePageSubscription/);
  assert.match(source, /feedbackPreferenceSection\?: ProfilePageFeedbackPreference/);
  assert.match(source, /transfer\?: ProfilePageTransfer/);
  assert.match(source, /accountData\?: ProfilePageAccountData/);
  assert.match(source, /<SubscriptionView \{\.\.\.subscription\} loading=\{!!\(loading \|\| subscription\.loading\)\} \/>/);
  assert.match(source, /<FeedbackPreferenceView \{\.\.\.feedbackPreferenceSection\} loading=\{!!\(loading \|\| feedbackPreferenceSection\.loading\)\} \/>/);
  assert.match(source, /<TransferRecipesView \{\.\.\.transfer\} loading=\{!!\(loading \|\| transfer\.loading\)\} \/>/);
  assert.match(source, /<AccountDataView \{\.\.\.accountData\} loading=\{!!\(loading \|\| accountData\.loading\)\} \/>/);
});

void test("ImportImagePage renders the import-anyway override inside the page", () => {
  const source = read("src/pages/eciperay/ImportImagePage.tsx");
  assert.match(source, /onImportAnyway\?: \(\) => void/);
  assert.match(source, /Import anyway/);
});

void test("RecipesPage carries the own-section load-more rows", () => {
  const source = read("src/pages/eciperay/RecipesPage.tsx");
  assert.match(source, /isFetchingNextOwnPage\?: boolean/);
  assert.match(source, /ownLoadMoreErrorMessage\?: string \| null/);
  assert.match(source, /onOwnLoadMoreRetry\?: \(\) => void/);
  assert.match(source, /kind: "loadingOwnMore"/);
  assert.match(source, /kind: "ownLoadMoreError"/);
});

void test("CookingModePage composes StepOverlay with the ingredients accessory; StepOverlay renders it before the body", () => {
  const page = read("src/pages/eciperay/CookingModePage.tsx");
  assert.match(page, /<StepOverlay/);
  assert.match(page, /accessory=\{/);
  assert.match(page, /<ScaledIngredientsView/);
  // The StepDots + PrevNextNav block is shared with
  // MealCookingModePage in StepNavControls (#587 phase 3
  // tranche 5) — the pins follow it there.
  assert.match(page, /<StepNavControls/);
  const nav = read("src/pages/shared/StepNavControls.tsx");
  assert.match(nav, /<StepDots/);
  assert.match(nav, /<PrevNextNav/);
  const overlay = read("src/widgets/overlays/StepOverlay.tsx");
  assert.match(overlay, /accessory\?: ReactNode/);
  const accessoryAt = overlay.indexOf("{accessory ?");
  const bodyAt = overlay.indexOf('fontSize={tokens.typography.fontSize["2xl"]}');
  assert.ok(accessoryAt !== -1 && bodyAt > accessoryAt, "the accessory renders above the body");
});

void test("ConfirmActionView locks dismissal while pending", () => {
  const source = read("src/views/eciperay/ConfirmActionView.tsx");
  assert.match(source, /if \(!next && pending\)/);
  assert.match(source, /confirmTone = "danger"/);
});

void test("review round: explicit error states, href home control, negative step guard, nested scrolling", () => {
  const comments = read("src/views/eciperay/RecipeCommentsView.tsx");
  assert.match(comments, /error\?: string \| null/);
  assert.match(comments, /<Alert severity="error" message=\{error\} \/>/);
  // The error branch precedes the empty branch in one ternary chain, so
  // the alert and the empty message can never render together.
  assert.match(
    comments,
    /: error \? \(\s*<Alert severity="error" message=\{error\} \/>\s*\) : comments\.length === 0 \? \(\s*<Text variant="muted">\{emptyMessage\}<\/Text>/,
  );
  const picker = read("src/views/eciperay/RecipeExportPickerView.tsx");
  assert.match(picker, /error\?: string \| null/);
  assert.match(picker, /<Alert severity="error" message=\{error\} \/>/);
  // Same precedence: the list (and its empty message) renders only in the
  // error branch's else, so an error suppresses the empty state.
  assert.match(
    picker,
    /\{error && !showSkeleton \? \(\s*<Alert severity="error" message=\{error\} \/>\s*\) : \(\s*<CheckboxSelectList[\s\S]*?emptyMessage=\{emptyMessage\}/,
  );
  const pay = read("src/pages/eciperay/PayPage.tsx");
  assert.match(pay, /homeHref\?: string/);
  assert.doesNotMatch(pay, /onHomePress/);
  assert.match(pay, /<Button variant="primary" href=\{homeHref\}>/);
  const cooking = read("src/pages/eciperay/CookingModePage.tsx");
  assert.match(cooking, /stepIndex >= 0 \? steps\.at\(stepIndex\) : undefined/);
  // The scaled panel's scroll treatment moved into the
  // OverlayTextPanel widget in #698 tranche 3 — the pin
  // follows it there.
  const scaled = read("src/widgets/content/OverlayTextPanel.tsx");
  assert.match(scaled, /nestedScrollEnabled/);
});
