/**
 * Views (#438 Part 2): page fragments shared between pages —
 * forms included. Like pages, views apply no styling of their
 * own; they compose widget components (src/widgets), which
 * own the styling. Published as the `@spudly/ui/views` subpath
 * (#1258 removed the package root entry; each layer ships as its
 * own subpath so hosts split code per entry); pages also reach
 * them by relative path, exactly as they reach widgets.
 */
export { AccessTokensPanel, type AccessTokensPanelProps } from "./eciperay/AccessTokensPanel.js";
export {
  AuthorDisplayView,
  type AuthorDisplayViewProps,
} from "./eciperay/AuthorDisplayView.js";
export {
  FamilySharingView,
  type FamilySharingGrant,
  type FamilySharingViewProps,
} from "./eciperay/FamilySharingView.js";
export {
  ShowLessView,
  type ShowLessEntry,
  type ShowLessViewProps,
} from "./eciperay/ShowLessView.js";
export {
  HiddenRecipesView,
  type HiddenRecipeEntry,
  type HiddenRecipesViewProps,
} from "./eciperay/HiddenRecipesView.js";
export { AccountDataView, type AccountDataViewProps } from "./eciperay/AccountDataView.js";
export { BulkSelectToolbar, type BulkSelectToolbarProps } from "./eciperay/BulkSelectToolbar.js";
export { CatalogHeader, type CatalogHeaderProps } from "./eciperay/CatalogHeader.js";
export {
  RecipeBrowseSwitcherView,
  type RecipeBrowseSwitcherViewProps,
} from "./eciperay/RecipeBrowseSwitcherView.js";
export {
  ChunkErrorBoundary,
  type ChunkErrorBoundaryProps,
  type ChunkErrorBoundaryState,
} from "./shared/ChunkErrorBoundary.js";
export { CommentItem, type CommentItemProps } from "./eciperay/CommentItem.js";
export { ConfirmActionView, type ConfirmActionViewProps } from "./eciperay/ConfirmActionView.js";
export { ConsentBannerView, type ConsentBannerViewProps } from "./shared/ConsentBannerView.js";
export { DetailRow, type DetailRowProps } from "./eciperay/DetailRow.js";
export { DragHandleView, type DragHandleViewProps } from "./eciperay/DragHandleView.js";
export {
  DragActivatorView,
  type DragActivatorHostProps,
  type DragActivatorViewProps,
} from "./eciperay/DragActivatorView.js";
export { EmptyState, type EmptyStateProps } from "./shared/EmptyState.js";
export {
  FeedbackBubbleView,
  type FeedbackBubbleViewProps,
} from "./shared/FeedbackBubbleView.js";
export {
  FeedbackPreferenceView,
  type FeedbackPreferenceViewProps,
} from "./eciperay/FeedbackPreferenceView.js";
export { ForgotPasswordForm, type ForgotPasswordFormProps } from "./eciperay/ForgotPasswordForm.js";
export { InstallBannerView, type InstallBannerViewProps } from "./shared/InstallBannerView.js";
export { LazySlot, type LazySlotProps } from "./shared/LazySlot.js";
export { NavIconView, type NavIconViewProps } from "./shared/NavIconView.js";
export { LogEntryCard, type LogEntryCardProps } from "./eciperay/LogEntryCard.js";
export {
  NutritionGoalsForm,
  type NutritionGoalsFormProps,
  type NutritionGoalsValues,
} from "./eciperay/NutritionGoalsForm.js";
export { RecipeOverviewPanel, type RecipeOverviewPanelProps } from "./eciperay/RecipeOverviewPanel.js";
export {
  RecipeIngredientsPanel,
  type RecipeIngredientsPanelProps,
  type RecipeIngredientsPanelView,
} from "./eciperay/RecipeIngredientsPanel.js";
export { RecipeCommentsView, type RecipeCommentsViewProps } from "./eciperay/RecipeCommentsView.js";
export {
  RecipeExportPickerView,
  type RecipeExportPickerViewProps,
} from "./eciperay/RecipeExportPickerView.js";
export { RecipeImageView, type RecipeImageViewProps } from "./eciperay/RecipeImageView.js";
export {
  RecipePendingImageView,
  type RecipePendingImageViewProps,
} from "./eciperay/RecipePendingImageView.js";
export {
  RecipeImageCropView,
  type RecipeImageCropViewProps,
  type RecipeCropRect,
  type RecipeCropNudgeDirection,
} from "./eciperay/RecipeImageCropView.js";
export {
  RecipeIngredientLinksView,
  type RecipeIngredientLinksViewProps,
  type RecipeIngredientLinkStep,
} from "./eciperay/RecipeIngredientLinksView.js";
export {
  RecipeIngredientLinkingView,
  type RecipeIngredientLinkingViewProps,
  type RecipeIngredientLinkOption,
} from "./eciperay/RecipeIngredientLinkingView.js";
export {
  RecipeIngredientListView,
  type RecipeIngredientField,
  type RecipeIngredientListViewProps,
  type RecipeIngredientRow,
} from "./eciperay/RecipeIngredientListView.js";
export {
  RecipeIngredientRowView,
  type RecipeIngredientRowViewProps,
} from "./eciperay/RecipeIngredientRowView.js";
export {
  RecipeReferencePickerView,
  type RecipeReferencePickerOption,
  type RecipeReferencePickerViewProps,
} from "./eciperay/RecipeReferencePickerView.js";
export {
  RecipeInstructionListView,
  type RecipeInstructionListViewProps,
  type RecipeInstructionRow,
} from "./eciperay/RecipeInstructionListView.js";
export {
  RecipeInstructionRowView,
  type RecipeInstructionRowViewProps,
} from "./eciperay/RecipeInstructionRowView.js";
export {
  RecipeTipsEditorView,
  type RecipeTipsEditorViewProps,
  type RecipeTipRow,
} from "./eciperay/RecipeTipsEditorView.js";
export {
  RecipeTipRowView,
  type RecipeTipRowViewProps,
} from "./eciperay/RecipeTipRowView.js";
export { RecipePreviewView, type RecipePreviewViewProps } from "./eciperay/RecipePreviewView.js";
export {
  RecipeSharingView,
  type RecipeSharingViewProps,
  type RecipeSharingConsentSpan,
} from "./eciperay/RecipeSharingView.js";
export { ResetPasswordForm, type ResetPasswordFormProps } from "./eciperay/ResetPasswordForm.js";
export { RevertAction, type RevertActionProps } from "./eciperay/RevertAction.js";
export { ScaledIngredientsView, type ScaledIngredientsViewProps } from "./eciperay/ScaledIngredientsView.js";
export { SignInForm, type SignInFormProps } from "./eciperay/SignInForm.js";
export { SignUpForm, type SignUpFormProps, type SignUpLegalNoticeSpan } from "./eciperay/SignUpForm.js";
export { StatusMessage, type StatusMessageProps } from "./shared/StatusMessage.js";
export { SwipeShellView, type SwipeShellViewProps } from "./shared/SwipeShellView.js";
export { SubscriptionView, type SubscriptionViewProps } from "./eciperay/SubscriptionView.js";
export {
  TabBarView,
  type TabBarViewPresentation,
  type TabBarViewProps,
  type TabBarViewTab,
  type TabBarViewTabType,
} from "./shared/TabBarView.js";
export { TransferRecipesView, type TransferRecipesViewProps } from "./eciperay/TransferRecipesView.js";
