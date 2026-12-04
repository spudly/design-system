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
 * Converted in #981: the titles are read off the BUILT story
 * modules (dist/pages/<host>/*.stories.js) instead of the story
 * sources — a compiled CSF module's default export is its meta,
 * so `default.title` is the exact title Storybook registers, and
 * Chromatic consumes the resulting story ids in CI.
 */
import "./registerSvgStub.js";
import "./registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const pagesDist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "pages");

const categorized = [
  ["RecipesPage.stories.js", "Pages/Eciperay/RecipesPage"],
  ["RecipeDetailPage.stories.js", "Pages/Eciperay/RecipeDetailPage"],
  ["MealPlansPage.stories.js", "Pages/Eciperay/MealPlansPage"],
  ["MealPlanDetailPage.stories.js", "Pages/Eciperay/MealPlanDetailPage"],
  ["RecipeFormPage.stories.js", "Pages/Eciperay/RecipeFormPage"],
  ["EditRecipePage.stories.js", "Pages/Eciperay/EditRecipePage"],
  ["EditVersionPage.stories.js", "Pages/Eciperay/EditVersionPage"],
  ["ManualEntryPage.stories.js", "Pages/Eciperay/ManualEntryPage"],
  ["MealFormPage.stories.js", "Pages/Eciperay/MealFormPage"],
  ["MealPlanFormPage.stories.js", "Pages/Eciperay/MealPlanFormPage"],
  ["ShoppingListPage.stories.js", "Pages/Eciperay/ShoppingListPage"],
  ["MealCookingModePage.stories.js", "Pages/Eciperay/MealCookingModePage"],
  ["CookingModePage.stories.js", "Pages/Eciperay/CookingModePage"],
  ["MealDetailPage.stories.js", "Pages/Eciperay/MealDetailPage"],
  ["MealsHubPage.stories.js", "Pages/Eciperay/MealsHubPage"],
  ["SignInPage.stories.js", "Pages/Eciperay/SignInPage"],
  ["SignUpPage.stories.js", "Pages/Eciperay/SignUpPage"],
  ["ForgotPasswordPage.stories.js", "Pages/Eciperay/ForgotPasswordPage"],
  ["ResetPasswordPage.stories.js", "Pages/Eciperay/ResetPasswordPage"],
  ["ProfilePage.stories.js", "Pages/Eciperay/ProfilePage"],
  ["PayPage.stories.js", "Pages/Eciperay/PayPage"],
  ["ConsentPreferencesPage.stories.js", "Pages/Eciperay/ConsentPreferencesPage"],
  ["AuthConfirmationPage.stories.js", "Pages/Eciperay/AuthConfirmationPage"],
  ["RouteErrorPage.stories.js", "Pages/Eciperay/RouteErrorPage"],
  ["ImportTextPage.stories.js", "Pages/Eciperay/ImportTextPage"],
  ["ImportUrlPage.stories.js", "Pages/Eciperay/ImportUrlPage"],
  ["ImportImagePage.stories.js", "Pages/Eciperay/ImportImagePage"],
  ["ImportReviewPage.stories.js", "Pages/Eciperay/ImportReviewPage"],
  ["HomePage.stories.js", "Pages/Eciperay/HomePage"],
  ["TagsPage.stories.js", "Pages/Eciperay/TagsPage"],
  ["FeedbackPage.stories.js", "Pages/Eciperay/FeedbackPage"],
  ["AddRecipeMenuPage.stories.js", "Pages/Eciperay/AddRecipeMenuPage"],
  ["AiSessionPage.stories.js", "Pages/Eciperay/AiSessionPage"],
  ["LegalDocumentPage.stories.js", "Pages/Eciperay/LegalDocumentPage"],
  ["MyVersesPage.stories.js", "Pages/Memorize/MyVersesPage"],
  ["VerseSearchPage.stories.js", "Pages/Memorize/VerseSearchPage"],
  ["MemorizationSessionPage.stories.js", "Pages/Memorize/MemorizationSessionPage"],
  ["MemorizeReviewPage.stories.js", "Pages/Memorize/MemorizeReviewPage"],
  ["MemorizeSettingsPage.stories.js", "Pages/Memorize/MemorizeSettingsPage"],
];

const demoCollections = [
  ["EciperayPages.stories.js", "Pages/Eciperay"],
  ["MemorizePages.stories.js", "Pages/Memorize"],
];

type StoryModule = { default?: { title?: string } };

async function loadStoryModule(name: string): Promise<StoryModule> {
  // #710: built page stories live under dist/pages/<host-app>/,
  // mirroring the pages-by-host-app source move; resolve by bare
  // file name.
  for (const host of ["eciperay", "memorize", "shared"]) {
    const candidate = join(pagesDist, host, name);
    if (existsSync(candidate)) {
      return (await import(pathToFileURL(candidate).href)) as StoryModule;
    }
  }
  throw new Error(`built story module not found: ${name}`);
}

async function declaredTitle(name: string) {
  const storyModule = await loadStoryModule(name);
  return storyModule.default?.title ?? null;
}

void test("every page story is nested under its app's category (#70)", async () => {
  for (const [file, title] of categorized) {
    assert.equal(await declaredTitle(file), title, `${file} must declare title "${title}" (#70)`);
  }
});

void test("no page story keeps a flat Pages/<Page> title (#70)", async () => {
  for (const [file] of [...categorized, ...demoCollections]) {
    const title = await declaredTitle(file);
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

void test("the demo collections keep the two category titles (#70)", async () => {
  for (const [file, title] of demoCollections) {
    assert.equal(
      await declaredTitle(file),
      title,
      `${file} must keep title "${title}" — it is the category collection (#70)`,
    );
  }
});
