/**
 * Contract test for spudly/design-system#70: the Pages stories are
 * organized under exactly two top-level page categories, Eciperay
 * and Memorize, with every page story nested under the app it
 * belongs to.
 *
 * The contract:
 * 1. Each real page story (#49) declares its categorized title:
 *    `Pages/Eciperay/<Page>` for the Eciperay pages,
 *    `Pages/Memorize/<Page>` for the Memorize pages.
 * 2. No page story file declares a flat `Pages/<Page>` title — the
 *    pre-#70 single mixed level must not come back.
 * 3. The two #44 demo collections keep their `Pages/Eciperay` /
 *    `Pages/Memorize` titles: they are the category collections,
 *    and pageStories.test.ts pins their story sets separately.
 *
 * Component (non-page) stories are out of scope — #70 is only
 * about the page stories' titles.
 *
 * Source scan, like the other story contract tests: the invariant
 * is a per-file property of the source, and Chromatic consumes the
 * resulting story ids in CI.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const pagesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "pages");

const categorized = [
  ["RecipesPage.stories.tsx", "Pages/Eciperay/RecipesPage"],
  ["RecipeDetailPage.stories.tsx", "Pages/Eciperay/RecipeDetailPage"],
  ["MealPlansPage.stories.tsx", "Pages/Eciperay/MealPlansPage"],
  ["MealPlanDetailPage.stories.tsx", "Pages/Eciperay/MealPlanDetailPage"],
  ["RecipeFormPage.stories.tsx", "Pages/Eciperay/RecipeFormPage"],
  ["EditRecipePage.stories.tsx", "Pages/Eciperay/EditRecipePage"],
  ["EditVersionPage.stories.tsx", "Pages/Eciperay/EditVersionPage"],
  ["ManualEntryPage.stories.tsx", "Pages/Eciperay/ManualEntryPage"],
  ["MealFormPage.stories.tsx", "Pages/Eciperay/MealFormPage"],
  ["MealPlanFormPage.stories.tsx", "Pages/Eciperay/MealPlanFormPage"],
  ["ShoppingListPage.stories.tsx", "Pages/Eciperay/ShoppingListPage"],
  ["MealCookingModePage.stories.tsx", "Pages/Eciperay/MealCookingModePage"],
  ["CookingModePage.stories.tsx", "Pages/Eciperay/CookingModePage"],
  ["MealDetailPage.stories.tsx", "Pages/Eciperay/MealDetailPage"],
  ["MealsHubPage.stories.tsx", "Pages/Eciperay/MealsHubPage"],
  ["SignInPage.stories.tsx", "Pages/Eciperay/SignInPage"],
  ["SignUpPage.stories.tsx", "Pages/Eciperay/SignUpPage"],
  ["ForgotPasswordPage.stories.tsx", "Pages/Eciperay/ForgotPasswordPage"],
  ["ResetPasswordPage.stories.tsx", "Pages/Eciperay/ResetPasswordPage"],
  ["ProfilePage.stories.tsx", "Pages/Eciperay/ProfilePage"],
  ["PayPage.stories.tsx", "Pages/Eciperay/PayPage"],
  ["ConsentPreferencesPage.stories.tsx", "Pages/Eciperay/ConsentPreferencesPage"],
  ["AuthConfirmationPage.stories.tsx", "Pages/Eciperay/AuthConfirmationPage"],
  ["RouteErrorPage.stories.tsx", "Pages/Eciperay/RouteErrorPage"],
  ["ImportTextPage.stories.tsx", "Pages/Eciperay/ImportTextPage"],
  ["ImportUrlPage.stories.tsx", "Pages/Eciperay/ImportUrlPage"],
  ["ImportImagePage.stories.tsx", "Pages/Eciperay/ImportImagePage"],
  ["ImportReviewPage.stories.tsx", "Pages/Eciperay/ImportReviewPage"],
  ["HomePage.stories.tsx", "Pages/Eciperay/HomePage"],
  ["TagsPage.stories.tsx", "Pages/Eciperay/TagsPage"],
  ["FeedbackPage.stories.tsx", "Pages/Eciperay/FeedbackPage"],
  ["AddRecipeMenuPage.stories.tsx", "Pages/Eciperay/AddRecipeMenuPage"],
  ["AiSessionPage.stories.tsx", "Pages/Eciperay/AiSessionPage"],
  ["LegalDocumentPage.stories.tsx", "Pages/Eciperay/LegalDocumentPage"],
  ["MyVersesPage.stories.tsx", "Pages/Memorize/MyVersesPage"],
  ["VerseSearchPage.stories.tsx", "Pages/Memorize/VerseSearchPage"],
  ["MemorizationSessionPage.stories.tsx", "Pages/Memorize/MemorizationSessionPage"],
  ["MemorizeReviewPage.stories.tsx", "Pages/Memorize/MemorizeReviewPage"],
  ["MemorizeSettingsPage.stories.tsx", "Pages/Memorize/MemorizeSettingsPage"],
];

const demoCollections = [
  ["EciperayPages.stories.tsx", "Pages/Eciperay"],
  ["MemorizePages.stories.tsx", "Pages/Memorize"],
];

function readPagesFile(name: string) {
  // #710: pages live under src/pages/<host-app>/ since the
  // pages-by-host-app move; resolve by bare file name.
  for (const host of ["eciperay", "memorize", "shared"]) {
    const candidate = join(pagesDir, host, name);
    if (existsSync(candidate)) return readFileSync(candidate, "utf8");
  }
  return readFileSync(join(pagesDir, name), "utf8");
}

function declaredTitle(source: string) {
  const match = /title: "([^"]+)"/.exec(source);
  return match ? match[1] : null;
}

void test("every page story is nested under its app's category (#70)", () => {
  for (const [file, title] of categorized) {
    assert.equal(
      declaredTitle(readPagesFile(file)),
      title,
      `${file} must declare title "${title}" (#70)`,
    );
  }
});

void test("no page story keeps a flat Pages/<Page> title (#70)", () => {
  for (const [file] of [...categorized, ...demoCollections]) {
    const title = declaredTitle(readPagesFile(file));
    assert.ok(
      title === "Pages/Eciperay" ||
        title === "Pages/Memorize" ||
        // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- boolean title-match disjunction; ?? does not apply to booleans.
        title?.startsWith("Pages/Eciperay/") ||
        title?.startsWith("Pages/Memorize/"),
      `${file} declares "${title}" — page stories live only under Pages/Eciperay or Pages/Memorize (#70)`,
    );
  }
});

void test("the demo collections keep the two category titles (#70)", () => {
  for (const [file, title] of demoCollections) {
    assert.equal(
      declaredTitle(readPagesFile(file)),
      title,
      `${file} must keep title "${title}" — it is the category collection (#70)`,
    );
  }
});
