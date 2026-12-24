/** Per-module tests split from icons.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../test/sourceRead.js";
import * as icons from "../../test/iconsShared.js";

void test("each icon component passes its glyph data via the base Icon's elements prop (#246)", async () => {
  const { ICONS, elementsOf } = icons;
  for (const [name] of ICONS) {
    await elementsOf(name);
  }
});

void test("each icon carries its glyph's data (official Feather, except the custom Meals plate) (#246)", async () => {
  const { ICONS, dataOf } = icons;
  for (const [name, literal] of ICONS) {
    if (!literal) continue;
    const data = await dataOf(name);
    assert.ok(
      data.includes(literal),
      `${name} is missing its glyph data (${literal.slice(0, 40)}…)`,
    );
  }
  // plus is two bare lines with no path data: pin its line endpoints.
  // alert-circle and info are circles with bare lines (#856): pin
  // their line endpoints the same way as plus.
  const errorData = await dataOf("ErrorIcon");
  assert.ok(errorData.includes('"cx":"12","cy":"12","r":"10"'), "ErrorIcon lost its circle");
  assert.ok(
    errorData.includes('"x1":"12","y1":"8","x2":"12","y2":"12"'),
    "ErrorIcon lost its stem",
  );
  const infoData = await dataOf("InfoIcon");
  assert.ok(infoData.includes('"cx":"12","cy":"12","r":"10"'), "InfoIcon lost its circle");
  assert.ok(infoData.includes('"x1":"12","y1":"16","x2":"12","y2":"12"'), "InfoIcon lost its stem");
  const successData = await dataOf("SuccessIcon");
  assert.ok(successData.includes("22 4 12 14.01 9 11.01"), "SuccessIcon lost its check polyline");
  const add = await dataOf("AddIcon");
  assert.ok(
    add.includes('"x1":"12","y1":"5","x2":"12","y2":"19"'),
    "AddIcon lost its vertical line",
  );
  const close = await dataOf("CloseIcon");
  assert.ok(
    close.includes('"x1":"18","y1":"6","x2":"6","y2":"18"'),
    "CloseIcon lost its falling diagonal line",
  );
  assert.ok(
    close.includes('"x1":"6","y1":"6","x2":"18","y2":"18"'),
    "CloseIcon lost its rising diagonal line",
  );
  assert.ok(
    add.includes('"x1":"5","y1":"12","x2":"19","y2":"12"'),
    "AddIcon lost its horizontal line",
  );
});

void test("no icon carries another icon's glyph (#246)", async () => {
  const { ICONS, dataOf } = icons;
  const literals = ICONS.filter(([, literal]) => literal).map(
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- the filter above keeps only entries with a literal
    ([name, literal]): [string, string] => [name, literal!],
  );
  for (const [name] of ICONS) {
    const data = await dataOf(name);
    for (const [owner, literal] of literals) {
      if (owner === name) continue;
      assert.ok(!data.includes(literal), `${name} also carries ${owner}'s glyph data`);
    }
  }
});

void test("the base Icon renders an SVG with Feather stroke treatment (#246)", async () => {
  const { loadIcon } = icons;
  const { Icon } = await loadIcon("Icon");
  const element = Icon({ elements: [{ kind: "line", x1: "5", y1: "12", x2: "19", y2: "12" }] });
  assert.equal(element.props.viewBox, "0 0 24 24", "Icon lost its 24x24 viewBox");
  assert.equal(element.props.fill, "none", "Icon lost its no-fill treatment");
  assert.equal(element.props.strokeLinecap, "round", "Icon lost its round line caps");
  assert.equal(element.props.strokeLinejoin, "round", "Icon lost its round line joins");
});

void test("the icons module ships as the ./icons subpath (#246, #1258)", () => {
  const pkg = JSON.parse(readRepoFile("package.json")) as {
    exports: Record<string, unknown>;
    dependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
  };
  assert.deepEqual(
    pkg.exports["./icons"],
    { types: "./dist/icons/index.d.ts", default: "./dist/icons/index.js" },
    "package.json must export ./icons onto the icons barrel (#1258)",
  );
  assert.deepEqual(
    Object.keys(pkg.exports),
    [
      "./pages/eciperay/RecipesPage",
      "./pages/eciperay/RecipeDetailPage",
      "./pages/eciperay/RecipeFormPage",
      "./pages/eciperay/EditRecipePage",
      "./pages/eciperay/ManualEntryPage",
      "./pages/eciperay/EditVersionPage",
      "./pages/eciperay/SignInPage",
      "./pages/eciperay/SignUpPage",
      "./pages/eciperay/ForgotPasswordPage",
      "./pages/eciperay/ResetPasswordPage",
      "./pages/eciperay/ProfilePage",
      "./pages/eciperay/ImportTextPage",
      "./pages/eciperay/ImportUrlPage",
      "./pages/eciperay/ImportImagePage",
      "./pages/eciperay/ImportReviewPage",
      "./pages/eciperay/HomePage",
      "./pages/eciperay/LandingPage",
      "./pages/eciperay/UnifiedLandingPage",
      "./pages/shared/AdminSectionNav",
      "./pages/shared/recipeRow",
      "./pages/eciperay/AdminPage",
      "./pages/eciperay/AdminUsersPage",
      "./pages/eciperay/FeedbackPage",
      "./pages/eciperay/ShoppingListPage",
      "./pages/eciperay/MealCookingModePage",
      "./pages/eciperay/AuthConfirmationPage",
      "./pages/eciperay/RouteErrorPage",
      "./pages/eciperay/LegalDocumentPage",
      "./widgets/content/BigFooter",
      "./widgets/overlays/Accordion",
      "./widgets/overlays/AccordionSection",
      "./widgets/feedback/Alert",
      "./widgets/actions/ActionBar",
      "./widgets/data/Avatar",
      "./widgets/form/AutocompletePicker",
      "./widgets/actions/BackLink",
      "./widgets/data/Badge",
      "./widgets/data/BlankWord",
      "./widgets/actions/Button",
      "./widgets/actions/PressAndHoldButton",
      "./widgets/actions/pressAndHoldTracker",
      "./widgets/actions/pressAndHoldVisualState",
      "./widgets/layout/Card",
      "./widgets/form/CheckboxSelectList",
      "./widgets/form/CheckboxField",
      "./widgets/data/ChecklistRow",
      "./widgets/overlays/Collapsible",
      "./widgets/layout/Center",
      "./widgets/form/ColorPickerField",
      "./widgets/overlays/Dialog",
      "./widgets/overlays/BottomSheet",
      "./widgets/overlays/PositionedOverlay",
      "./widgets/content/DiscoveryCard",
      "./widgets/data/Divider",
      "./widgets/form/Dropdown",
      "./widgets/form/DropdownButton",
      "./widgets/feedback/FixedActionBanner",
      "./widgets/overlays/MealPlanPickerPanel",
      "./widgets/feedback/Snackbar",
      "./widgets/layout/FormScreenLayout",
      "./widgets/layout/FullScreenShell",
      "./widgets/layout/MasonryGrid",
      "./widgets/layout/CardRow",
      "./widgets/data/ListItem",
      "./widgets/layout/MainLandmark",
      "./widgets/content/MessageCard",
      "./widgets/data/MetadataBadge",
      "./widgets/content/OptionCard",
      "./widgets/actions/PrevNextNav",
      "./widgets/feedback/ProgressBar",
      "./widgets/actions/ButtonRow",
      "./widgets/feedback/LoadingCardRow",
      "./widgets/feedback/LoadingListItem",
      "./widgets/feedback/LoadingActionCardRow",
      "./widgets/feedback/LoadingMediaRow",
      "./widgets/layout/ScrollSentinel",
      "./widgets/overlays/SearchHelpPopover",
      "./widgets/actions/StackedButtonRow",
      "./widgets/layout/CardGrid",
      "./widgets/layout/ProseColumn",
      "./widgets/data/BulletList",
      "./widgets/content/ChatTranscript",
      "./widgets/form/FieldRow",
      "./widgets/layout/ScreenContainer",
      "./widgets/layout/ScrollRegion",
      "./widgets/form/SecretRevealPanel",
      "./widgets/content/SectionCard",
      "./widgets/form/SelectField",
      "./widgets/form/NumberStepper",
      "./widgets/form/RadioOptionGroup",
      "./widgets/form/SearchField",
      "./widgets/form/PasswordField",
      "./widgets/form/TextAreaField",
      "./widgets/form/TextField",
      "./widgets/form/Slider",
      "./widgets/feedback/BoxSkeleton",
      "./widgets/feedback/CircleSkeleton",
      "./widgets/feedback/SkeletonClock",
      "./widgets/feedback/TextSkeleton",
      "./widgets/feedback/Spinner",
      "./widgets/form/StarRatingInput",
      "./widgets/data/StepDots",
      "./widgets/form/Switch",
      "./widgets/actions/Tabs",
      "./widgets/tagColors",
      "./widgets/data/Text",
      "./widgets/data/Thumbnail",
      "./widgets/actions/TextLink",
      "./widgets/feedback/Toast",
      "./widgets/data/TokenRow",
      "./widgets/data/VerseText",
      "./widgets/actions/BrandLink",
      "./widgets/content/CenteredText",
      "./widgets/form/FieldLabel",
      "./widgets/content/FormHeading",
      "./widgets/form/LabeledField",
      "./widgets/form/LabeledGroup",
      "./widgets/data/MarkableRow",
      "./widgets/layout/PinnedHeaderShell",
      "./widgets/form/PresetValueSelector",
      "./widgets/data/RatingsCard",
      "./widgets/layout/ScrollShell",
      "./widgets/content/SectionHeading",
      "./widgets/layout/SessionShell",
      "./widgets/data/StepList",
      "./widgets/form/SuggestionPanel",
      "./widgets/data/TagList",
      "./widgets/content/TextActionCardRow",
      "./widgets/form/EqualColumns",
      "./widgets/data/NutritionPanel",
      "./widgets/content/PreviewCard",
      "./widgets/overlays/StepOverlay",
      "./widgets/actions/Toolbar",
      "./widgets/actions/TrailingActionsRow",
      "./widgets/data/WeekDayColumn",
      "./widgets/layout/Row",
      "./widgets/layout/Col",
      "./widgets/layout/Spacer",
      "./widgets/layout",
      "./widgets/layout/FramedScrollRegion",
      "./widgets/content/DashedPlaceholder",
      "./widgets/content/OverlayTextPanel",
      "./widgets/feedback/RadioSkeletonRow",
      "./widgets/feedback/CheckboxSkeletonRow",
      "./widgets/layout/AppTopBar",
      "./widgets/data/CandidateList",
      "./widgets/feedback/ChangedListBanner",
      "./widgets/content/LegalSection",
      "./widgets/form/RatingForm",
      "./widgets/feedback/SkeletonPanel",
      "./widgets/content/CreatedSecretPanel",
      "./views/eciperay/AccessTokensPanel",
      "./views/eciperay/AuthorDisplayView",
      "./views/eciperay/FamilySharingView",
      "./views/eciperay/ShowLessView",
      "./views/eciperay/HiddenRecipesView",
      "./views/eciperay/AccountDataView",
      "./views/eciperay/BulkSelectToolbar",
      "./views/eciperay/CatalogHeader",
      "./views/eciperay/RecipeBrowseSwitcherView",
      "./views/shared/ChunkErrorBoundary",
      "./views/eciperay/CommentItem",
      "./views/eciperay/ConfirmActionView",
      "./views/shared/ConsentBannerView",
      "./views/eciperay/DetailRow",
      "./views/eciperay/DragHandleView",
      "./views/eciperay/DragActivatorView",
      "./views/shared/EmptyState",
      "./views/shared/FeedbackBubbleView",
      "./views/eciperay/FeedbackPreferenceView",
      "./views/eciperay/ForgotPasswordForm",
      "./views/shared/InstallBannerView",
      "./views/shared/LazySlot",
      "./views/shared/NavIconView",
      "./views/eciperay/LogEntryCard",
      "./views/eciperay/NutritionGoalsForm",
      "./views/eciperay/RecipeOverviewPanel",
      "./views/eciperay/RecipeIngredientsPanel",
      "./views/eciperay/RecipeCommentsView",
      "./views/eciperay/RecipeExportPickerView",
      "./views/eciperay/RecipeImageView",
      "./views/eciperay/RecipePendingImageView",
      "./views/eciperay/RecipeImageCropView",
      "./views/eciperay/RecipeIngredientLinksView",
      "./views/eciperay/RecipeIngredientLinkingView",
      "./views/eciperay/RecipeIngredientListView",
      "./views/eciperay/RecipeIngredientRowView",
      "./views/eciperay/RecipeReferencePickerView",
      "./views/eciperay/RecipeInstructionListView",
      "./views/eciperay/RecipeInstructionRowView",
      "./views/eciperay/RecipeTipsEditorView",
      "./views/eciperay/RecipeTipRowView",
      "./views/eciperay/RecipePreviewView",
      "./views/eciperay/RecipeSharingView",
      "./views/eciperay/ResetPasswordForm",
      "./views/eciperay/RevertAction",
      "./views/eciperay/ScaledIngredientsView",
      "./views/eciperay/SignInForm",
      "./views/eciperay/SignUpForm",
      "./views/shared/StatusMessage",
      "./views/shared/SwipeShellView",
      "./views/eciperay/SubscriptionView",
      "./views/shared/TabBarView",
      "./views/eciperay/TransferRecipesView",
      "./icons",
      "./contexts",
      "./themes",
      "./tokens",
      "./voice",
      "./tamagui.config",
      "./styles/eciperay.css",
      "./styles/emindray.css",
    ],
    "the #1258 subpaths plus the #1254/#1260 per-brand styles.css artifacts are the only exports — no root entry",
  );
  assert.ok(
    pkg.dependencies["react-native-svg"] ?? pkg.peerDependencies["react-native-svg"],
    "react-native-svg is not declared as a dependency or peer",
  );
});
