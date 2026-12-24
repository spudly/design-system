/**
 * Merged built-views surface for the contract tests (#1270).
 *
 * The views layer barrel (dist/views/index.js) is gone:
 * every view module ships as its own per-component subpath
 * (`@spudly/ui/views/<host>/<Name>`, mirrored here as the
 * dist module path). The tests in this repo exercise the views
 * through one merged surface, so they load each view module
 * directly and merge them — the same pattern widgetsDist.ts
 * uses for the widgets. These are file paths inside this
 * repo, not package imports: they bypass the package `exports`
 * map and are not a consumer import path.
 *
 * Loads lazily so a test file's source-scan tests still run when
 * the build output is missing.
 */
const viewModules: string[] = [
  "views/eciperay/AccessTokensPanel",
  "views/eciperay/AuthorDisplayView",
  "views/eciperay/FamilySharingView",
  "views/eciperay/ShowLessView",
  "views/eciperay/HiddenRecipesView",
  "views/eciperay/AccountDataView",
  "views/eciperay/BulkSelectToolbar",
  "views/eciperay/CatalogHeader",
  "views/eciperay/RecipeBrowseSwitcherView",
  "views/shared/ChunkErrorBoundary",
  "views/eciperay/CommentItem",
  "views/eciperay/ConfirmActionView",
  "views/shared/ConsentBannerView",
  "views/eciperay/DetailRow",
  "views/eciperay/DragHandleView",
  "views/eciperay/DragActivatorView",
  "views/shared/EmptyState",
  "views/shared/FeedbackBubbleView",
  "views/eciperay/FeedbackPreferenceView",
  "views/eciperay/ForgotPasswordForm",
  "views/shared/InstallBannerView",
  "views/shared/LazySlot",
  "views/shared/NavIconView",
  "views/eciperay/LogEntryCard",
  "views/eciperay/NutritionGoalsForm",
  "views/eciperay/RecipeOverviewPanel",
  "views/eciperay/RecipeIngredientsPanel",
  "views/eciperay/RecipeCommentsView",
  "views/eciperay/RecipeExportPickerView",
  "views/eciperay/RecipeImageView",
  "views/eciperay/RecipePendingImageView",
  "views/eciperay/RecipeImageCropView",
  "views/eciperay/RecipeIngredientLinksView",
  "views/eciperay/RecipeIngredientLinkingView",
  "views/eciperay/RecipeIngredientListView",
  "views/eciperay/RecipeIngredientRowView",
  "views/eciperay/RecipeReferencePickerView",
  "views/eciperay/RecipeInstructionListView",
  "views/eciperay/RecipeInstructionRowView",
  "views/eciperay/RecipeTipsEditorView",
  "views/eciperay/RecipeTipRowView",
  "views/eciperay/RecipePreviewView",
  "views/eciperay/RecipeSharingView",
  "views/eciperay/ResetPasswordForm",
  "views/eciperay/RevertAction",
  "views/eciperay/ScaledIngredientsView",
  "views/eciperay/SignInForm",
  "views/eciperay/SignUpForm",
  "views/shared/StatusMessage",
  "views/shared/SwipeShellView",
  "views/eciperay/SubscriptionView",
  "views/shared/TabBarView",
  "views/eciperay/TransferRecipesView",
];

export async function loadViewsDist(): Promise<Record<string, unknown>> {
  const merged: Record<string, unknown> = {};
  for (const mod of viewModules) {
    const loaded = (await import(`../dist/${mod}.js`)) as Record<string, unknown>;
    Object.assign(merged, loaded);
  }
  return merged;
}
