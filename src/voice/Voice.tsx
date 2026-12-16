/* eslint-disable max-lines -- single cohesive voice catalog module (every page's copy constants in one registry); splitting it would fragment the voice registry (#902 T4) */
import { createContext, useContext, type ReactNode } from "react";

/**
 * Voice-as-theme text system (#539; direction decided by Stephen
 * 2026-11-07, plan approved 2026-11-09).
 *
 * The DS defines the typed slot object and the provider — and ships
 * NO default strings. Each app authors its complete voice object in
 * its own repo, in its own voice, and supplies it once at the root
 * through VoiceProvider, the same way it supplies a theme. Internal
 * components and shared views read their text from the object via
 * useVoice(), so a shared component's text is defined once per app,
 * not redefined per page.
 *
 * Boundary rules (from the decided direction):
 * - Strings cross into the DS pre-formatted: plurals, dates, and
 *   numbers are resolved app-side. The only exception is a narrow
 *   typed formatter callback for strings built from values only a
 *   widget knows internally (see VoiceFormatter).
 * - No message IDs and no translate function are passed into the DS,
 *   and the DS takes no i18n library dependency — the library stays
 *   each app's choice.
 * - A page may override an individual voice slot only exceptionally;
 *   overrides are the drift risk this design exists to kill.
 *
 * Missing-voice behavior (approved lean): fail fast. Reading the
 * voice with no VoiceProvider above throws a clear error naming the
 * missing provider, so app wiring mistakes surface immediately
 * instead of silently rendering empty strings.
 */

/** A formatter slot: builds a string from values only the widget knows internally. */
export type VoiceFormatter<Args extends readonly unknown[]> = (...args: Args) => string;

export type Voice = {
  /** Text shared across many surfaces. */
  common: {
    cancelLabel: string;
    saveLabel: string;
    deleteLabel: string;
    editLabel: string;
    closeLabel: string;
    retryLabel: string;
    loadingLabel: string;
  };
  /** CommentItem view (tranche 1). */
  commentItem: {
    editLabel: string;
    saveLabel: string;
    cancelLabel: string;
    deleteLabel: string;
  };
  /** RatingsCard widget (tranche 1b). */
  ratingsCard: {
    communityRatingLabel: string;
    noCommunityRatingsLabel: string;
    yourRatingLabel: string;
    staleCommunityRatingHint: string;
    staleViewerRatingHint: string;
  };
  /** CandidateList widget (#1041): the Activate action's text and accessible name. */
  candidateList: {
    activateLabel: string;
    /** Formatter: builds the Activate action's accessible name from the candidate's label. */
    activateAccessibilityLabel: VoiceFormatter<[candidateLabel: string]>;
  };
  /** BackLink widget (tranche 1c): default when no label prop is passed. */
  backLink: {
    label: string;
  };
  /** PrevNextNav widget (tranche 1c): defaults when label props are not passed. */
  prevNextNav: {
    backLabel: string;
    nextLabel: string;
  };
  /** BulkSelectToolbar view (tranche 1c): defaults when label props are not passed. */
  bulkSelectToolbar: {
    selectAllLabel: string;
    clearSelectionLabel: string;
    /** Search-field placeholder default (tranche 1f). */
    searchPlaceholder: string;
    /** Formatter (tranche 1f): builds the selection-count text from the count. */
    selectedLabel: VoiceFormatter<[count: number]>;
  };
  /** StepOverlay widget (tranche 1c): default when no doneLabel prop is passed. */
  stepOverlay: {
    doneLabel: string;
  };
  /** SecretRevealPanel widget (tranche 1d). */
  secretRevealPanel: {
    title: string;
    copyLabel: string;
    hint: string;
    dismissLabel: string;
  };
  /** RecipeOverviewPanel widget (tranche 1e): stat band labels. */
  recipeOverviewPanel: {
    servingsLabel: string;
    prepLabel: string;
    cookLabel: string;
  };
  /** RecipeIngredientsPanel widget (tranche 1e). */
  recipeIngredientsPanel: {
    servingsLabel: string;
    scaleLabel: string;
    customScaleLabel: string;
    customScaleAccessibilityLabel: string;
    decreaseServingsLabel: string;
    increaseServingsLabel: string;
    missingIngredientsHint: string;
    findingSubstitutionsLabel: string;
    substitutionsTitle: string;
  };
  /** RecipeImageView (tranche 2a): defaults when label / emptyMessage props are not passed, plus the view's own chrome. */
  recipeImageView: {
    label: string;
    emptyMessage: string;
    previewLabel: string;
    browseLabel: string;
    uploadingLabel: string;
    takePhotoLabel: string;
    generateLabel: string;
    generatingLabel: string;
    generateAccessibilityLabel: string;
    removeLabel: string;
  };
  /** RecipeIngredientListView (tranche 2a): defaults when label / emptyMessage / addLabel props are not passed, plus the add action's name. */
  recipeIngredientListView: {
    label: string;
    emptyMessage: string;
    addLabel: string;
    addIngredientLabel: string;
    addHeadingLabel: string;
    addHeadingAccessibilityLabel: string;
    addRecipeReferenceLabel: string;
    addRecipeReferenceAccessibilityLabel: string;
  };
  /** RecipeReferencePickerView (#1234): defaults when the picker's placeholder / empty-message props are not passed, plus the search field's name. */
  recipeReferencePickerView: {
    searchPlaceholder: string;
    searchLabel: string;
    emptyMessage: string;
  };
  /** RecipeIngredientRowView (tranche 2a): field placeholders and accessible names built from the row's position. */
  recipeIngredientRowView: {
    quantityPlaceholder: string;
    unitPlaceholder: string;
    namePlaceholder: string;
    /** Formatter: builds the quantity field's accessible name from the row's position. */
    quantityLabel: VoiceFormatter<[position: number]>;
    /** Formatter: builds the unit field's accessible name from the row's position. */
    unitLabel: VoiceFormatter<[position: number]>;
    /** Formatter: builds the name field's accessible name from the row's position. */
    nameLabel: VoiceFormatter<[position: number]>;
    removeLabel: string;
    /** Formatter: builds the remove action's accessible name from the row's position. */
    removeIngredientLabel: VoiceFormatter<[position: number]>;
    /** Formatter: builds a heading row's field accessible name from its position (#1081). */
    headingLabel: VoiceFormatter<[position: number]>;
    headingPlaceholder: string;
    /** Formatter: builds a heading row's remove action name from its position (#1081). */
    removeHeadingLabel: VoiceFormatter<[position: number]>;
    /** Formatter: builds a recipe-reference row's servings field name from its position (#1234). */
    referenceServingsLabel: VoiceFormatter<[position: number]>;
    referenceServingsPlaceholder: string;
    /** Formatter: builds a recipe-reference row's remove action name from its position (#1234). */
    removeReferenceLabel: VoiceFormatter<[position: number]>;
  };
  /** RecipeInstructionListView (tranche 2a): defaults when label / emptyMessage / addLabel props are not passed, plus the add action's name. */
  recipeInstructionListView: {
    label: string;
    emptyMessage: string;
    addLabel: string;
    addInstructionLabel: string;
    addHeadingLabel: string;
    addHeadingAccessibilityLabel: string;
  };
  /** RecipeInstructionRowView (tranche 2a): the step field's accessible name and the remove action, built from the row's position. */
  recipeInstructionRowView: {
    /** Formatter: builds the step field's accessible name from the row's position. */
    stepLabel: VoiceFormatter<[position: number]>;
    removeLabel: string;
    /** Formatter: builds the remove action's accessible name from the row's position. */
    removeStepLabel: VoiceFormatter<[position: number]>;
    /** Formatter: builds a heading row's field accessible name from its position (#1081). */
    headingLabel: VoiceFormatter<[position: number]>;
    headingPlaceholder: string;
    /** Formatter: builds the step title field's accessible name from the step's number (#1081). */
    titleLabel: VoiceFormatter<[position: number]>;
    titlePlaceholder: string;
    /** Formatter: builds a heading row's remove action name from its position (#1081). */
    removeHeadingLabel: VoiceFormatter<[position: number]>;
  };
  /** RecipeTipsEditorView (#1056): defaults when label / emptyMessage / addLabel props are not passed, plus the add action's name. */
  recipeTipsEditorView: {
    label: string;
    emptyMessage: string;
    addLabel: string;
    addTipLabel: string;
  };
  /** RecipePendingImageView (#1056): the pending-image dialog's title, the preview's accessible name, and its use / crop / discard actions. */
  recipePendingImageView: {
    title: string;
    previewLabel: string;
    useLabel: string;
    cropLabel: string;
    discardLabel: string;
    discardAccessibilityLabel: string;
  };
  /** RecipeImageCropView (#1056): the crop dialog's chrome — instructions, the frame/box/handle accessible names, the nudge and resize actions, and the apply / cancel actions. */
  recipeImageCropView: {
    title: string;
    instructions: string;
    imageLabel: string;
    cropAreaLabel: string;
    resizeHandleLabel: string;
    moveLeftLabel: string;
    moveLeftAccessibilityLabel: string;
    moveRightLabel: string;
    moveRightAccessibilityLabel: string;
    moveUpLabel: string;
    moveUpAccessibilityLabel: string;
    moveDownLabel: string;
    moveDownAccessibilityLabel: string;
    growLabel: string;
    growAccessibilityLabel: string;
    shrinkLabel: string;
    shrinkAccessibilityLabel: string;
    applyLabel: string;
    applyingLabel: string;
    cancelLabel: string;
  };
  /** RecipeIngredientLinksView (#1056): the links section's heading, intro, per-step summary lines, unreferenced warning, and its link / suggest actions. */
  recipeIngredientLinksView: {
    heading: string;
    intro: string;
    /** Formatter: builds a step's summary line from its position and its linked ingredient names (already joined, or the none wording). */
    stepSummary: VoiceFormatter<[position: number, names: string]>;
    stepNoneLabel: string;
    /** Formatter: builds the unreferenced-ingredients warning from the joined names. */
    unreferencedWarning: VoiceFormatter<[names: string]>;
    linkLabel: string;
    suggestLabel: string;
    suggestingLabel: string;
  };
  /** RecipeIngredientLinkingView (#1056): the linking walk-through dialog's heading, empty-step wording, prompt, and step navigation actions. */
  recipeIngredientLinkingView: {
    /** Formatter: builds the walk-through heading from the current step and the step total. */
    heading: VoiceFormatter<[step: number, total: number]>;
    noTextMessage: string;
    prompt: string;
    previousLabel: string;
    nextLabel: string;
    doneLabel: string;
  };
  /** RecipeTipRowView (#1056): the tip field's placeholder and accessible name and the remove action, built from the row's position. */
  recipeTipRowView: {
    placeholder: string;
    /** Formatter: builds the tip field's accessible name from the row's position. */
    tipLabel: VoiceFormatter<[position: number]>;
    removeLabel: string;
    /** Formatter: builds the remove action's accessible name from the row's position. */
    removeTipLabel: VoiceFormatter<[position: number]>;
  };
  /** AccessTokensPanel view (tranche 2b): the section's own chrome — title, intro, created-secret panel, create form, and empty state. */
  accessTokensPanel: {
    title: string;
    infoText: string;
    createdSecretTitle: string;
    createdSecretHint: string;
    doneLabel: string;
    tokenNameLabel: string;
    tokenNamePlaceholder: string;
    createLabel: string;
    emptyMessage: string;
  };
  /** AccountDataView (tranche 2b): defaults when title / description / export / delete label props are not passed. */
  accountDataView: {
    title: string;
    description: string;
    exportLabel: string;
    exportPendingLabel: string;
    deleteLabel: string;
    deletePendingLabel: string;
  };
  /** FeedbackPreferenceView (tranche 2b): defaults when title / shortcut / consent / choices label props are not passed. */
  feedbackPreferenceView: {
    title: string;
    shortcutLabel: string;
    shortcutDescription: string;
    consentPromptText: string;
    acceptLabel: string;
    declineLabel: string;
    withdrawLabel: string;
    choicesHintBefore: string;
    choicesLinkLabel: string;
  };
  /** AuthorDisplayView (#873): defaults when title / field / hint / save label props are not passed. */
  authorDisplayView: {
    title: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    hint: string;
    showNameLabel: string;
    saveLabel: string;
  };
  /** FamilySharingView (#873): defaults when title / description / field / action label props are not passed, plus the grant row's composed lines. */
  familySharingView: {
    title: string;
    description: string;
    emailLabel: string;
    emailPlaceholder: string;
    addLabel: string;
    addingLabel: string;
    loadingLabel: string;
    emptyMessage: string;
    removeLabel: string;
    removingLabel: string;
    /** Formatter: builds a grant row's added line from its pre-formatted date. */
    addedLabel: VoiceFormatter<[date: string]>;
    /** Formatter: builds a grant's Remove accessible name from its display label. */
    removeLabelFor: VoiceFormatter<[grantLabel: string]>;
  };
  /** ShowLessView (#873): defaults when title / description / state / action label props are not passed, plus the Undo accessible name. */
  showLessView: {
    title: string;
    description: string;
    loadingLabel: string;
    emptyMessage: string;
    undoLabel: string;
    loadFailedMessage: string;
    /** Formatter: builds an entry's Undo accessible name from its recipe title. */
    undoLabelFor: VoiceFormatter<[recipeTitle: string]>;
  };
  /** HiddenRecipesView (#1108): defaults when title / description / state / action label props are not passed, plus the Unhide accessible name. */
  hiddenRecipesView: {
    title: string;
    description: string;
    loadingLabel: string;
    emptyMessage: string;
    unhideLabel: string;
    loadFailedMessage: string;
    /** Formatter: builds an entry's Unhide accessible name from its recipe title. */
    unhideLabelFor: VoiceFormatter<[recipeTitle: string]>;
  };
  /** SubscriptionView (tranche 2b): defaults when title / manage / refresh / portal label props are not passed. */
  subscriptionView: {
    title: string;
    manageLabel: string;
    managePendingLabel: string;
    refreshLabel: string;
    refreshPendingLabel: string;
    portalLabel: string;
  };
  /** TransferRecipesView (tranche 2b): defaults when title / hint / import label props are not passed. */
  transferRecipesView: {
    title: string;
    hint: string;
    importLabel: string;
    importPendingLabel: string;
  };
  /** SignInForm view (tranche 2c): the form's field labels, submit action, and footer links — the form has no label props, so its copy reads the voice slots directly. */
  signInForm: {
    emailLabel: string;
    passwordLabel: string;
    showPasswordLabel: string;
    hidePasswordLabel: string;
    submitLabel: string;
    submitPendingLabel: string;
    createAccountLabel: string;
    forgotPasswordLabel: string;
  };
  /** SignUpForm view (tranche 2c): the form's field labels, submit action, and sign-in link — the form has no label props, so its copy reads the voice slots directly. */
  signUpForm: {
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    showPasswordLabel: string;
    hidePasswordLabel: string;
    submitLabel: string;
    submitPendingLabel: string;
    signInLabel: string;
  };
  /** ForgotPasswordForm view (tranche 2c): the form's field label, submit action, and back link — the form has no label props, so its copy reads the voice slots directly. */
  forgotPasswordForm: {
    emailLabel: string;
    submitLabel: string;
    submitPendingLabel: string;
    backToSignInLabel: string;
  };
  /** ResetPasswordForm view (tranche 2c): the form's field label and submit action — the form has no label props, so its copy reads the voice slots directly. */
  resetPasswordForm: {
    passwordLabel: string;
    showPasswordLabel: string;
    hidePasswordLabel: string;
    submitLabel: string;
    submitPendingLabel: string;
  };
  /** RecipeCommentsView (tranche 2d): defaults when title / emptyMessage / composer / post label props are not passed. */
  recipeCommentsView: {
    title: string;
    emptyMessage: string;
    composerLabel: string;
    composerPlaceholder: string;
    postLabel: string;
  };
  /** RecipeSharingView (tranche 2d): defaults when title / consent / save / share-link / permalink label props are not passed. */
  recipeSharingView: {
    title: string;
    consentLabel: string;
    saveLabel: string;
    savePendingLabel: string;
    shareLinkLabel: string;
    rotateShareLinkLabel: string;
    copyShareLinkLabel: string;
    permalinkLabel: string;
    copyPermalinkLabel: string;
  };
  /** NutritionGoalsForm (tranche 2d): the section title, field labels, optional placeholder, and save action — the form has no label props, so its copy reads the voice slots directly. */
  nutritionGoalsForm: {
    title: string;
    caloriesLabel: string;
    proteinLabel: string;
    netCarbsLabel: string;
    fatLabel: string;
    satietyScoreLabel: string;
    minLabel: string;
    maxLabel: string;
    optionalPlaceholder: string;
    saveLabel: string;
  };
  /** RatingForm (tranche 2d): defaults when title / notesPlaceholder / secondaryLabel props are not passed, plus the save action's text and accessible name. */
  ratingForm: {
    title: string;
    notesPlaceholder: string;
    secondaryLabel: string;
    saveLabel: string;
  };
  /** ChangedListBanner (tranche 2e): the Revert action's label — the banner's summary line is host data, so only the action reads the voice. */
  changedListBanner: {
    revertLabel: string;
  };
  /** ConsentBannerView (tranche 2e): defaults when acceptLabel / declineLabel props are not passed. */
  consentBannerView: {
    acceptLabel: string;
    declineLabel: string;
  };
  /** InstallBannerView (tranche 2e): default when the dismissAriaLabel prop is not passed. */
  installBannerView: {
    dismissLabel: string;
  };
  /** RecipeExportPickerView (tranche 2e): defaults when searchPlaceholder / emptyMessage / exportPendingLabel props are not passed. */
  recipeExportPickerView: {
    searchPlaceholder: string;
    emptyMessage: string;
    exportPendingLabel: string;
  };
  /** SignInPage (tranche 3a): the page heading — the page has no copy props for its heading, so its copy reads the voice slots directly. */
  signInPage: {
    heading: string;
  };
  /** SignUpPage (tranche 3a): the page heading — the page has no copy props for its heading, so its copy reads the voice slots directly. */
  signUpPage: {
    heading: string;
  };
  /** ForgotPasswordPage (tranche 3a): the page heading and intro line — the page has no copy props for them, so its copy reads the voice slots directly. */
  forgotPasswordPage: {
    heading: string;
    description: string;
  };
  /** ResetPasswordPage (tranche 3a): the page heading and intro line — the page has no copy props for them, so its copy reads the voice slots directly. */
  resetPasswordPage: {
    heading: string;
    description: string;
  };
  /** FeedbackPage (tranche 3b): the page title, hint, submitted thanks, field labels and placeholders, bug checkbox, and submit action — the page has no copy props, so its copy reads the voice slots directly. */
  feedbackPage: {
    title: string;
    description: string;
    submittedMessage: string;
    messageLabel: string;
    messagePlaceholder: string;
    replyEmailLabel: string;
    replyEmailPlaceholder: string;
    bugLabel: string;
    submitLabel: string;
    /** FeedbackPage (#856): the submitted state's next action — resets to the blank form via the host's onResetPress. */
    submittedActionLabel: string;
    submitPendingLabel: string;
  };
  /** RouteErrorPage (tranche 3b): defaults when the title / message / homeLabel props are not passed, per variant. */
  routeErrorPage: {
    notFoundTitle: string;
    notFoundMessage: string;
    errorTitle: string;
    errorMessage: string;
    homeLabel: string;
  };
  /** PayPage (tranche 3c): the per-status card titles and bodies, the opening state's spinner label and message, the retry actions, and the home button's default label — the page's status copy reads the voice slots directly; the home label stays overridable by the host because it names the host's home. */
  payPage: {
    title: string;
    needsTransactionTitle: string;
    unconfiguredBody: string;
    needsTransactionBody: string;
    openingLabel: string;
    openingMessage: string;
    closedBody: string;
    errorBody: string;
    homeLabel: string;
    reopenLabel: string;
    retryLabel: string;
  };
  /** ManualEntryPage (tranche 3c): the shell heading around the recipe form. */
  manualEntryPage: {
    heading: string;
  };
  /** LegalDocumentPage (tranche 3c): the last-updated line — a formatter slot because the pre-formatted date is host data only the page combines with the label. */
  legalDocumentPage: {
    lastUpdatedLabel: VoiceFormatter<[lastUpdated: string]>;
  };
  /** AutocompletePicker widget (tranche 1f): search-field defaults and search-state announcements. */
  autocompletePicker: {
    searchPlaceholder: string;
    searchLabel: string;
    searchingLabel: string;
    noResultsMessage: string;
    /** Formatter: builds the results-count announcement from the count only the picker knows. */
    resultsAvailableLabel: VoiceFormatter<[count: number]>;
    removeLabel: string;
    /** Formatter: builds a selected item's Remove accessible name from its label. */
    removeItemLabel: VoiceFormatter<[itemLabel: string]>;
  };
  /** Alert widget (tranche 1f): the dismiss button's accessible name. */
  alert: {
    dismissLabel: string;
  };
  /** FixedActionBanner widget (tranche 1f): the dismiss action's text and accessible name. */
  fixedActionBanner: {
    dismissLabel: string;
  };
  /** CheckboxSelectList widget (tranche 1f): default empty-state message. */
  checkboxSelectList: {
    emptyMessage: string;
  };
  /** SelectField widget (tranche 1f): form-field fallbacks. */
  selectField: {
    placeholder: string;
    selectOptionLabel: string;
  };
  /** ColorPickerField widget (tranche 1f): form-field fallbacks. */
  colorPickerField: {
    chooseColorLabel: string;
    /** Formatter: builds a swatch's accessible name from its color name. */
    selectColorLabel: VoiceFormatter<[color: string]>;
  };
  /** StarRatingInput widget (tranche 1f): form-field fallbacks. */
  starRatingInput: {
    label: string;
    /** Formatter: builds the read-only display's name from the rating value. */
    ratedLabel: VoiceFormatter<[value: number]>;
    /** Formatter: builds one star's accessible name from its star number. */
    rateLabel: VoiceFormatter<[star: number]>;
  };
  /** NutritionPanel widget (tranche 1b; label copy #722). */
  nutritionPanel: {
    perServingLabel: string;
    refreshLabel: string;
    refreshingLabel: string;
    estimateLabel: string;
    unavailableLabel: string;
    /** The label's title, in large heavy type ("Nutrition Facts"). */
    titleLabel: string;
    /** The calories row's caption ("Calories"). */
    caloriesLabel: string;
    /** The serving-size line's caption ("Serving size"). */
    servingSizeLabel: string;
    /** The right-aligned column header over the %DV values ("% Daily Value*"). */
    dailyValueHeaderLabel: string;
    /** The standard %DV footnote printed inside the label. */
    dailyValueFootnote: string;
    /** Display name per nutrient kind (#722): the widget maps
     * each NutritionFactKind to its voice-owned name. */
    factLabels: {
      totalFat: string;
      saturatedFat: string;
      transFat: string;
      cholesterol: string;
      sodium: string;
      totalCarbohydrate: string;
      dietaryFiber: string;
      totalSugars: string;
      addedSugars: string;
      protein: string;
      netCarbs: string;
      vitaminD: string;
      calcium: string;
      iron: string;
      potassium: string;
    };
  };
};

const VoiceContext = createContext<Voice | null>(null);

export type VoiceProviderProps = {
  /** The app's complete voice object. No defaults are supplied by the DS. */
  voice: Voice;
  /** The app content that consumes the voice through the provider's context; rendered inside the provider. */
  children?: ReactNode;
};

export function VoiceProvider({ voice, children }: VoiceProviderProps) {
  return <VoiceContext.Provider value={voice}>{children}</VoiceContext.Provider>;
}

/**
 * The app-supplied voice object. Throws when no VoiceProvider is
 * above the caller — fail fast, per the approved plan lean.
 */
export function useVoice(): Voice {
  const voice = useContext(VoiceContext);
  if (voice === null) {
    throw new Error(
      "useVoice: no VoiceProvider found. The design system ships no default strings (#539) — the app must supply its complete voice object once at the root via <VoiceProvider voice={...}>.",
    );
  }
  return voice;
}
