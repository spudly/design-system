/**
 * The per-component page subpaths (#1270 tranche 3): every
 * module the deleted pages barrel carried, as its own subpath
 * mirroring the on-disk src/pages layout. The barrel's last
 * entry was a cross-layer re-export — the BigFooter shell and
 * its data types, whose own module is
 * src/widgets/content/BigFooter — so that surface ships as
 * the per-component widgets subpath for that module, listed
 * last here in the barrel's order. Kept in its own module so
 * test/packageExports.test.ts stays under the test-file line
 * cap; the contract test pins package.json against this
 * list exactly.
 */
export const pageSubpaths: [string, string][] = [
  ["./pages/eciperay/RecipesPage", "pages/eciperay/RecipesPage"],
  ["./pages/eciperay/RecipeDetailPage", "pages/eciperay/RecipeDetailPage"],
  ["./pages/eciperay/RecipeFormPage", "pages/eciperay/RecipeFormPage"],
  ["./pages/eciperay/EditRecipePage", "pages/eciperay/EditRecipePage"],
  ["./pages/eciperay/ManualEntryPage", "pages/eciperay/ManualEntryPage"],
  ["./pages/eciperay/EditVersionPage", "pages/eciperay/EditVersionPage"],
  ["./pages/eciperay/SignInPage", "pages/eciperay/SignInPage"],
  ["./pages/eciperay/SignUpPage", "pages/eciperay/SignUpPage"],
  ["./pages/eciperay/ForgotPasswordPage", "pages/eciperay/ForgotPasswordPage"],
  ["./pages/eciperay/ResetPasswordPage", "pages/eciperay/ResetPasswordPage"],
  ["./pages/eciperay/ProfilePage", "pages/eciperay/ProfilePage"],
  ["./pages/eciperay/ImportTextPage", "pages/eciperay/ImportTextPage"],
  ["./pages/eciperay/ImportUrlPage", "pages/eciperay/ImportUrlPage"],
  ["./pages/eciperay/ImportImagePage", "pages/eciperay/ImportImagePage"],
  ["./pages/eciperay/ImportReviewPage", "pages/eciperay/ImportReviewPage"],
  ["./pages/eciperay/HomePage", "pages/eciperay/HomePage"],
  ["./pages/eciperay/LandingPage", "pages/eciperay/LandingPage"],
  ["./pages/eciperay/UnifiedLandingPage", "pages/eciperay/UnifiedLandingPage"],
  ["./pages/shared/AdminSectionNav", "pages/shared/AdminSectionNav"],
  ["./pages/shared/recipeRow", "pages/shared/recipeRow"],
  ["./pages/eciperay/AdminPage", "pages/eciperay/AdminPage"],
  ["./pages/eciperay/AdminUsersPage", "pages/eciperay/AdminUsersPage"],
  ["./pages/eciperay/FeedbackPage", "pages/eciperay/FeedbackPage"],
  ["./pages/eciperay/ShoppingListPage", "pages/eciperay/ShoppingListPage"],
  ["./pages/eciperay/MealCookingModePage", "pages/eciperay/MealCookingModePage"],
  ["./pages/eciperay/AuthConfirmationPage", "pages/eciperay/AuthConfirmationPage"],
  ["./pages/eciperay/RouteErrorPage", "pages/eciperay/RouteErrorPage"],
  ["./pages/eciperay/LegalDocumentPage", "pages/eciperay/LegalDocumentPage"],
  ["./widgets/content/BigFooter", "widgets/content/BigFooter"],
];
