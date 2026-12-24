/**
 * Merged built-widgets surface for the contract tests (#1270).
 *
 * The widgets layer barrel (dist/widgets/index.js) is gone:
 * every widget module ships as its own per-component subpath
 * (`@spudly/ui/widgets/<category>/<Name>`, mirrored here as the
 * dist module path). The tests in this repo exercise the widgets
 * through one merged surface, so they load each widget module
 * directly and merge them — the same pattern internalDist.ts
 * uses for the other layers. These are file paths inside this
 * repo, not package imports: they bypass the package `exports`
 * map and are not a consumer import path.
 *
 * Loads lazily so a test file's source-scan tests still run when
 * the build output is missing.
 */
const widgetModules: string[] = [
  "widgets/overlays/Accordion",
  "widgets/overlays/AccordionSection",
  "widgets/feedback/Alert",
  "widgets/actions/ActionBar",
  "widgets/data/Avatar",
  "widgets/form/AutocompletePicker",
  "widgets/actions/BackLink",
  "widgets/data/Badge",
  "widgets/data/BlankWord",
  "widgets/actions/Button",
  "widgets/actions/PressAndHoldButton",
  "widgets/actions/pressAndHoldTracker",
  "widgets/actions/pressAndHoldVisualState",
  "widgets/layout/Card",
  "widgets/form/CheckboxSelectList",
  "widgets/form/CheckboxField",
  "widgets/data/ChecklistRow",
  "widgets/overlays/Collapsible",
  "widgets/layout/Center",
  "widgets/form/ColorPickerField",
  "widgets/overlays/Dialog",
  "widgets/overlays/BottomSheet",
  "widgets/overlays/PositionedOverlay",
  "widgets/content/DiscoveryCard",
  "widgets/data/Divider",
  "widgets/form/Dropdown",
  "widgets/form/DropdownButton",
  "widgets/feedback/FixedActionBanner",
  "widgets/overlays/MealPlanPickerPanel",
  "widgets/feedback/Snackbar",
  "widgets/layout/FormScreenLayout",
  "widgets/layout/FullScreenShell",
  "widgets/layout/MasonryGrid",
  "widgets/layout/CardRow",
  "widgets/data/ListItem",
  "widgets/layout/MainLandmark",
  "widgets/content/MessageCard",
  "widgets/data/MetadataBadge",
  "widgets/content/OptionCard",
  "widgets/actions/PrevNextNav",
  "widgets/feedback/ProgressBar",
  "widgets/actions/ButtonRow",
  "widgets/feedback/LoadingCardRow",
  "widgets/feedback/LoadingListItem",
  "widgets/feedback/LoadingActionCardRow",
  "widgets/feedback/LoadingMediaRow",
  "widgets/layout/ScrollSentinel",
  "widgets/overlays/SearchHelpPopover",
  "widgets/actions/StackedButtonRow",
  "widgets/layout/CardGrid",
  "widgets/layout/ProseColumn",
  "widgets/data/BulletList",
  "widgets/content/ChatTranscript",
  "widgets/form/FieldRow",
  "widgets/layout/ScreenContainer",
  "widgets/layout/ScrollRegion",
  "widgets/form/SecretRevealPanel",
  "widgets/content/SectionCard",
  "widgets/form/SelectField",
  "widgets/form/NumberStepper",
  "widgets/form/RadioOptionGroup",
  "widgets/form/SearchField",
  "widgets/form/PasswordField",
  "widgets/form/TextAreaField",
  "widgets/form/TextField",
  "widgets/form/Slider",
  "widgets/feedback/BoxSkeleton",
  "widgets/feedback/CircleSkeleton",
  "widgets/feedback/SkeletonClock",
  "widgets/feedback/TextSkeleton",
  "widgets/feedback/Spinner",
  "widgets/form/StarRatingInput",
  "widgets/data/StepDots",
  "widgets/form/Switch",
  "widgets/actions/Tabs",
  "widgets/tagColors",
  "widgets/data/Text",
  "widgets/data/Thumbnail",
  "widgets/actions/TextLink",
  "widgets/feedback/Toast",
  "widgets/data/TokenRow",
  "widgets/data/VerseText",
  "widgets/actions/BrandLink",
  "widgets/content/CenteredText",
  "widgets/form/FieldLabel",
  "widgets/content/FormHeading",
  "widgets/form/LabeledField",
  "widgets/form/LabeledGroup",
  "widgets/data/MarkableRow",
  "widgets/layout/PinnedHeaderShell",
  "widgets/form/PresetValueSelector",
  "widgets/data/RatingsCard",
  "widgets/layout/ScrollShell",
  "widgets/content/SectionHeading",
  "widgets/layout/SessionShell",
  "widgets/data/StepList",
  "widgets/form/SuggestionPanel",
  "widgets/data/TagList",
  "widgets/content/TextActionCardRow",
  "widgets/form/EqualColumns",
  "widgets/data/NutritionPanel",
  "widgets/content/PreviewCard",
  "widgets/overlays/StepOverlay",
  "widgets/actions/Toolbar",
  "widgets/actions/TrailingActionsRow",
  "widgets/data/WeekDayColumn",
  "widgets/layout/Row",
  "widgets/layout/Col",
  "widgets/layout/Spacer",
  "widgets/layout",
  "widgets/layout/FramedScrollRegion",
  "widgets/content/DashedPlaceholder",
  "widgets/content/OverlayTextPanel",
  "widgets/feedback/RadioSkeletonRow",
  "widgets/feedback/CheckboxSkeletonRow",
  "widgets/layout/AppTopBar",
  "widgets/data/CandidateList",
  "widgets/feedback/ChangedListBanner",
  "widgets/content/LegalSection",
  "widgets/form/RatingForm",
  "widgets/feedback/SkeletonPanel",
  "widgets/content/CreatedSecretPanel",
];

/**
 * Exports a module carries that the removed barrel never
 * re-exported: loading a module whole must not promote its
 * internal building blocks onto the merged surface. The barrel
 * curated SkeletonClock's surface to the clock itself and its
 * default-clock controls — SkeletonBone is an internal building
 * block the skeleton components compose, not a barrel export
 * (LoadingScope.test.tsx pins it off every export surface).
 */
const excludedExports: Record<string, readonly string[]> = {
  "widgets/feedback/SkeletonClock": ["SkeletonBone"],
};

export async function loadWidgetsDist(): Promise<Record<string, unknown>> {
  const merged: Record<string, unknown> = {};
  for (const mod of widgetModules) {
    const loaded = (await import(`../dist/${mod}.js`)) as Record<string, unknown>;
    const excluded = excludedExports[mod];
    if (!excluded) {
      Object.assign(merged, loaded);
    } else {
      for (const [name, value] of Object.entries(loaded)) {
        if (!excluded.includes(name)) merged[name] = value;
      }
    }
  }
  return merged;
}
