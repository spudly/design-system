/**
 * Export-surface contract test for spudly/design-system#1258
 * (Stephen's approved plan, 2026-12-18, Option A): @spudly/ui
 * 20.0.0 removes the package root entry and ships per-entry
 * subpath exports instead, so hosts import each layer directly
 * (`@spudly/ui/pages`, `@spudly/ui/widgets`, …) and bundlers can
 * split code per entry without workarounds.
 *
 * The contract:
 * 1. package.json `exports` carries exactly the subpaths below —
 *    one per on-disk layer barrel — except widgets, whose barrel
 *    is deleted (#1270 tranche 1) in favour of one subpath per
 *    widget module — plus the Tamagui config module, and
 *    the #1254/#1260 per-brand styles.css artifacts. There is NO
 *    "." root entry, and the legacy top-level `main`/`types`
 *    fields (which pointed at the root) are gone with it.
 * 2. Every JS subpath carries `types` + `default` conditions
 *    pointing at the existing dist emit for that layer; the
 *    styles entries stay bare artifact strings (no JS/types).
 * 3. `sideEffects` is declared as a CSS-only glob array: no JS
 *    module in the package performs work on import (no CSS imports in JS —
 *    the styles ship as the separate ./styles/* entries — and no
 *    top-level registrations; the Tamagui config is installed
 *    only when a host calls `createTamaguiConfig`), so bundlers
 *    may drop unused JS modules from any entry, while the
 *    exported per-brand CSS files are treated as side-effectful
 *    so a bare stylesheet import is never discarded.
 * 4. The built root entry is gone: dist/index.js and
 *    dist/index.d.ts are not emitted (src/index.ts is deleted).
 * 5. Every name the removed root used to carry (the pages and
 *    widgets barrels, the #411 themes/tokens/config additions,
 *    the #539 voice surface, and the #1093/#1162/#1164 named
 *    exceptions) resolves from the subpath that owns its layer —
 *    the union of the subpath surfaces covers the old root
 *    surface, and each layer's surface stays its own (a name
 *    does not leak onto a sibling subpath).
 *
 * The page layer is not Node-importable (page components may
 * import react-native) and the icons layer loads
 * react-native-svg, so — following the convention this file has
 * always used — those surfaces are pinned by scanning the built
 * declarations, while the Node-loadable layers are also imported
 * at runtime. Comments are stripped before scanning so prose
 * cannot satisfy or trip the patterns.
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Read a built (dist) or data file verbatim, by repo-relative path. */
function readBuilt(rel: string): string {
  return readFileSync(join(root, rel), "utf8");
}

/** Read a built/data file with its comments stripped, ready to scan. */
function readBuiltCode(rel: string): string {
  return readBuilt(rel)
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

type PackageJson = {
  exports: Record<string, { types: string; default: string } | string>;
  main?: string;
  types?: string;
  sideEffects?: boolean | string[];
};

function readPackageJson(): PackageJson {
  return JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as PackageJson;
}

/** Every name a barrel module exports: `export { a, type B }` lists plus `export const/function/type` declarations. */
function exportNames(code: string): Set<string> {
  const names = new Set<string>();
  for (const match of code.matchAll(/export\s+(?:declare\s+)?(?:type\s+)?\{([^}]*)\}/g)) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the regex
    for (const part of match[1]!.split(",")) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the regex
      const name = part
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/)
        .pop()!
        .trim();
      if (name) names.add(name);
    }
  }
  for (const match of code.matchAll(
    /export\s+(?:declare\s+)?(?:const|let|var|function|class|type|interface)\s+([A-Za-z0-9_$]+)/g,
  )) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the regex
    names.add(match[1]!);
  }
  return names;
}

/** The JS subpaths and the dist module each one resolves to. */
/** The per-component widget subpaths (#1270 tranche 1): every module the
 * deleted widgets barrel carried, as its own subpath mirroring the
 * on-disk src/widgets layout. */
const widgetSubpaths: [string, string][] = [
  ["./widgets/overlays/Accordion", "widgets/overlays/Accordion"],
  ["./widgets/overlays/AccordionSection", "widgets/overlays/AccordionSection"],
  ["./widgets/feedback/Alert", "widgets/feedback/Alert"],
  ["./widgets/actions/ActionBar", "widgets/actions/ActionBar"],
  ["./widgets/data/Avatar", "widgets/data/Avatar"],
  ["./widgets/form/AutocompletePicker", "widgets/form/AutocompletePicker"],
  ["./widgets/actions/BackLink", "widgets/actions/BackLink"],
  ["./widgets/data/Badge", "widgets/data/Badge"],
  ["./widgets/data/BlankWord", "widgets/data/BlankWord"],
  ["./widgets/actions/Button", "widgets/actions/Button"],
  ["./widgets/actions/PressAndHoldButton", "widgets/actions/PressAndHoldButton"],
  ["./widgets/actions/pressAndHoldTracker", "widgets/actions/pressAndHoldTracker"],
  ["./widgets/actions/pressAndHoldVisualState", "widgets/actions/pressAndHoldVisualState"],
  ["./widgets/layout/Card", "widgets/layout/Card"],
  ["./widgets/form/CheckboxSelectList", "widgets/form/CheckboxSelectList"],
  ["./widgets/form/CheckboxField", "widgets/form/CheckboxField"],
  ["./widgets/data/ChecklistRow", "widgets/data/ChecklistRow"],
  ["./widgets/overlays/Collapsible", "widgets/overlays/Collapsible"],
  ["./widgets/layout/Center", "widgets/layout/Center"],
  ["./widgets/form/ColorPickerField", "widgets/form/ColorPickerField"],
  ["./widgets/overlays/Dialog", "widgets/overlays/Dialog"],
  ["./widgets/overlays/BottomSheet", "widgets/overlays/BottomSheet"],
  ["./widgets/overlays/PositionedOverlay", "widgets/overlays/PositionedOverlay"],
  ["./widgets/content/DiscoveryCard", "widgets/content/DiscoveryCard"],
  ["./widgets/data/Divider", "widgets/data/Divider"],
  ["./widgets/form/Dropdown", "widgets/form/Dropdown"],
  ["./widgets/form/DropdownButton", "widgets/form/DropdownButton"],
  ["./widgets/feedback/FixedActionBanner", "widgets/feedback/FixedActionBanner"],
  ["./widgets/overlays/MealPlanPickerPanel", "widgets/overlays/MealPlanPickerPanel"],
  ["./widgets/feedback/Snackbar", "widgets/feedback/Snackbar"],
  ["./widgets/layout/FormScreenLayout", "widgets/layout/FormScreenLayout"],
  ["./widgets/layout/FullScreenShell", "widgets/layout/FullScreenShell"],
  ["./widgets/layout/MasonryGrid", "widgets/layout/MasonryGrid"],
  ["./widgets/layout/CardRow", "widgets/layout/CardRow"],
  ["./widgets/data/ListItem", "widgets/data/ListItem"],
  ["./widgets/layout/MainLandmark", "widgets/layout/MainLandmark"],
  ["./widgets/content/MessageCard", "widgets/content/MessageCard"],
  ["./widgets/data/MetadataBadge", "widgets/data/MetadataBadge"],
  ["./widgets/content/OptionCard", "widgets/content/OptionCard"],
  ["./widgets/actions/PrevNextNav", "widgets/actions/PrevNextNav"],
  ["./widgets/feedback/ProgressBar", "widgets/feedback/ProgressBar"],
  ["./widgets/actions/ButtonRow", "widgets/actions/ButtonRow"],
  ["./widgets/feedback/LoadingCardRow", "widgets/feedback/LoadingCardRow"],
  ["./widgets/feedback/LoadingListItem", "widgets/feedback/LoadingListItem"],
  ["./widgets/feedback/LoadingActionCardRow", "widgets/feedback/LoadingActionCardRow"],
  ["./widgets/feedback/LoadingMediaRow", "widgets/feedback/LoadingMediaRow"],
  ["./widgets/layout/ScrollSentinel", "widgets/layout/ScrollSentinel"],
  ["./widgets/overlays/SearchHelpPopover", "widgets/overlays/SearchHelpPopover"],
  ["./widgets/actions/StackedButtonRow", "widgets/actions/StackedButtonRow"],
  ["./widgets/layout/CardGrid", "widgets/layout/CardGrid"],
  ["./widgets/layout/ProseColumn", "widgets/layout/ProseColumn"],
  ["./widgets/data/BulletList", "widgets/data/BulletList"],
  ["./widgets/content/ChatTranscript", "widgets/content/ChatTranscript"],
  ["./widgets/form/FieldRow", "widgets/form/FieldRow"],
  ["./widgets/layout/ScreenContainer", "widgets/layout/ScreenContainer"],
  ["./widgets/layout/ScrollRegion", "widgets/layout/ScrollRegion"],
  ["./widgets/form/SecretRevealPanel", "widgets/form/SecretRevealPanel"],
  ["./widgets/content/SectionCard", "widgets/content/SectionCard"],
  ["./widgets/form/SelectField", "widgets/form/SelectField"],
  ["./widgets/form/NumberStepper", "widgets/form/NumberStepper"],
  ["./widgets/form/RadioOptionGroup", "widgets/form/RadioOptionGroup"],
  ["./widgets/form/SearchField", "widgets/form/SearchField"],
  ["./widgets/form/PasswordField", "widgets/form/PasswordField"],
  ["./widgets/form/TextAreaField", "widgets/form/TextAreaField"],
  ["./widgets/form/TextField", "widgets/form/TextField"],
  ["./widgets/form/Slider", "widgets/form/Slider"],
  ["./widgets/feedback/BoxSkeleton", "widgets/feedback/BoxSkeleton"],
  ["./widgets/feedback/CircleSkeleton", "widgets/feedback/CircleSkeleton"],
  ["./widgets/feedback/SkeletonClock", "widgets/feedback/SkeletonClock"],
  ["./widgets/feedback/TextSkeleton", "widgets/feedback/TextSkeleton"],
  ["./widgets/feedback/Spinner", "widgets/feedback/Spinner"],
  ["./widgets/form/StarRatingInput", "widgets/form/StarRatingInput"],
  ["./widgets/data/StepDots", "widgets/data/StepDots"],
  ["./widgets/form/Switch", "widgets/form/Switch"],
  ["./widgets/actions/Tabs", "widgets/actions/Tabs"],
  ["./widgets/tagColors", "widgets/tagColors"],
  ["./widgets/data/Text", "widgets/data/Text"],
  ["./widgets/data/Thumbnail", "widgets/data/Thumbnail"],
  ["./widgets/actions/TextLink", "widgets/actions/TextLink"],
  ["./widgets/feedback/Toast", "widgets/feedback/Toast"],
  ["./widgets/data/TokenRow", "widgets/data/TokenRow"],
  ["./widgets/data/VerseText", "widgets/data/VerseText"],
  ["./widgets/actions/BrandLink", "widgets/actions/BrandLink"],
  ["./widgets/content/CenteredText", "widgets/content/CenteredText"],
  ["./widgets/form/FieldLabel", "widgets/form/FieldLabel"],
  ["./widgets/content/FormHeading", "widgets/content/FormHeading"],
  ["./widgets/form/LabeledField", "widgets/form/LabeledField"],
  ["./widgets/form/LabeledGroup", "widgets/form/LabeledGroup"],
  ["./widgets/data/MarkableRow", "widgets/data/MarkableRow"],
  ["./widgets/layout/PinnedHeaderShell", "widgets/layout/PinnedHeaderShell"],
  ["./widgets/form/PresetValueSelector", "widgets/form/PresetValueSelector"],
  ["./widgets/data/RatingsCard", "widgets/data/RatingsCard"],
  ["./widgets/layout/ScrollShell", "widgets/layout/ScrollShell"],
  ["./widgets/content/SectionHeading", "widgets/content/SectionHeading"],
  ["./widgets/layout/SessionShell", "widgets/layout/SessionShell"],
  ["./widgets/data/StepList", "widgets/data/StepList"],
  ["./widgets/form/SuggestionPanel", "widgets/form/SuggestionPanel"],
  ["./widgets/data/TagList", "widgets/data/TagList"],
  ["./widgets/content/TextActionCardRow", "widgets/content/TextActionCardRow"],
  ["./widgets/form/EqualColumns", "widgets/form/EqualColumns"],
  ["./widgets/data/NutritionPanel", "widgets/data/NutritionPanel"],
  ["./widgets/content/PreviewCard", "widgets/content/PreviewCard"],
  ["./widgets/overlays/StepOverlay", "widgets/overlays/StepOverlay"],
  ["./widgets/actions/Toolbar", "widgets/actions/Toolbar"],
  ["./widgets/actions/TrailingActionsRow", "widgets/actions/TrailingActionsRow"],
  ["./widgets/data/WeekDayColumn", "widgets/data/WeekDayColumn"],
  ["./widgets/layout/Row", "widgets/layout/Row"],
  ["./widgets/layout/Col", "widgets/layout/Col"],
  ["./widgets/layout/Spacer", "widgets/layout/Spacer"],
  ["./widgets/layout", "widgets/layout"],
  ["./widgets/layout/FramedScrollRegion", "widgets/layout/FramedScrollRegion"],
  ["./widgets/content/DashedPlaceholder", "widgets/content/DashedPlaceholder"],
  ["./widgets/content/OverlayTextPanel", "widgets/content/OverlayTextPanel"],
  ["./widgets/feedback/RadioSkeletonRow", "widgets/feedback/RadioSkeletonRow"],
  ["./widgets/feedback/CheckboxSkeletonRow", "widgets/feedback/CheckboxSkeletonRow"],
  ["./widgets/layout/AppTopBar", "widgets/layout/AppTopBar"],
  ["./widgets/data/CandidateList", "widgets/data/CandidateList"],
  ["./widgets/feedback/ChangedListBanner", "widgets/feedback/ChangedListBanner"],
  ["./widgets/content/LegalSection", "widgets/content/LegalSection"],
  ["./widgets/form/RatingForm", "widgets/form/RatingForm"],
  ["./widgets/feedback/SkeletonPanel", "widgets/feedback/SkeletonPanel"],
  ["./widgets/content/CreatedSecretPanel", "widgets/content/CreatedSecretPanel"],
];

const jsSubpaths: [string, string][] = [
  ["./pages", "pages/index"],
  ...widgetSubpaths,
  ["./views", "views/index"],
  ["./icons", "icons/index"],
  ["./contexts", "contexts/index"],
  ["./themes", "themes/index"],
  ["./tokens", "tokens/index"],
  ["./voice", "voice/index"],
  ["./tamagui.config", "tamagui.config"],
];

const stylesSubpaths: [string, string][] = [
  ["./styles/eciperay.css", "./dist/styles/eciperay.css"],
  ["./styles/emindray.css", "./dist/styles/emindray.css"],
];

void test("package.json exports exactly the #1258 subpaths, with widgets per-component (#1270) — no root entry, no main/types (#1258)", () => {
  const pkg = readPackageJson();
  assert.deepEqual(Object.keys(pkg.exports), [
    ...jsSubpaths.map(([subpath]) => subpath),
    ...stylesSubpaths.map(([subpath]) => subpath),
  ]);
  assert.equal(pkg.exports["."], undefined, "the root entry is removed (Option A — no compat root)");
  assert.equal(pkg.main, undefined, "the legacy main field pointed at the removed root entry");
  assert.equal(pkg.types, undefined, "the legacy types field pointed at the removed root entry");
  for (const [subpath, distModule] of jsSubpaths) {
    assert.deepEqual(
      pkg.exports[subpath],
      { types: `./dist/${distModule}.d.ts`, default: `./dist/${distModule}.js` },
      `${subpath} must carry types + default conditions onto the existing dist emit`,
    );
  }
  for (const [subpath, artifact] of stylesSubpaths) {
    assert.equal(
      pkg.exports[subpath],
      artifact,
      `${subpath} stays a bare build-artifact entry (#1254/#1260)`,
    );
  }
});

void test("sideEffects is declared [\"**/*.css\"] — JS is side-effect-free, CSS imports are kept (#1258)", () => {
  const pkg = readPackageJson();
  assert.deepEqual(
    pkg.sideEffects,
    ["**/*.css"],
    "styles ship as the separate ./styles/* entries and no JS module registers anything at import time, so JS modules are side-effect-free, but the exported CSS must be treated as side-effectful so bundlers do not discard a bare stylesheet import",
  );
});

void test("every subpath resolves to a built module, and the built root entry is gone (#1258)", () => {
  for (const [, distModule] of jsSubpaths) {
    assert.ok(existsSync(join(root, "dist", `${distModule}.js`)), `dist/${distModule}.js must exist`);
    assert.ok(
      existsSync(join(root, "dist", `${distModule}.d.ts`)),
      `dist/${distModule}.d.ts must exist`,
    );
  }
  for (const [, artifact] of stylesSubpaths) {
    assert.ok(existsSync(join(root, artifact)), `${artifact} must exist`);
  }
  assert.ok(
    !existsSync(join(root, "dist", "widgets", "index.js")),
    "dist/widgets/index.js must not be emitted — the widgets barrel is removed (#1270)",
  );
  assert.ok(
    !existsSync(join(root, "dist", "widgets", "index.d.ts")),
    "dist/widgets/index.d.ts must not be emitted — the widgets barrel is removed (#1270)",
  );
  assert.ok(!existsSync(join(root, "dist", "index.js")), "dist/index.js must not be emitted — the root is removed");
  assert.ok(
    !existsSync(join(root, "dist", "index.d.ts")),
    "dist/index.d.ts must not be emitted — the root is removed",
  );
});

/** Spot names each subpath's built declarations must carry — the layer's headline surface. */
const spotNamesBySubpath: [string, string, string[]][] = [
  ["./pages", "dist/pages/index.d.ts", ["RecipesPage", "RecipeDetailPage"]],
  ["./widgets/actions/Button", "dist/widgets/actions/Button.d.ts", ["Button", "ButtonProps"]],
  ["./widgets/layout/Card", "dist/widgets/layout/Card.d.ts", ["Card", "CardProps"]],
  ["./widgets/overlays/Dialog", "dist/widgets/overlays/Dialog.d.ts", ["Dialog", "DialogProps"]],
  ["./views", "dist/views/index.d.ts", ["NavIconView", "TabBarView", "ChunkErrorBoundary"]],
  ["./icons", "dist/icons/index.d.ts", ["Icon", "BrandMark", "iconNames"]],
  ["./contexts", "dist/contexts/index.d.ts", ["LoadingScope", "useLoadingScope", "LoadingScopeProps"]],
  [
    "./themes",
    "dist/themes/index.d.ts",
    ["baseTheme", "eciperayTheme", "memorizeTheme", "warmHarvestTagColors", "TagColorName"],
  ],
  ["./tokens", "dist/tokens/index.d.ts", ["tokens", "Tokens"]],
  ["./voice", "dist/voice/index.d.ts", ["VoiceProvider", "useVoice", "Voice", "VoiceProviderProps"]],
  ["./tamagui.config", "dist/tamagui.config.d.ts", ["createTamaguiConfig"]],
];

void test("every subpath's built declarations carry its layer's headline names (#1258)", () => {
  for (const [subpath, rel, spotNames] of spotNamesBySubpath) {
    const names = exportNames(readBuiltCode(rel));
    assert.ok(names.size > 0, `${subpath} exports names (scan sanity)`);
    for (const name of spotNames) {
      assert.ok(names.has(name), `${name} must be exported from ${subpath}`);
    }
  }
});

void test("the union of the subpath surfaces covers every name the removed root carried (#1258)", () => {
  const union = new Set<string>();
  for (const [, rel] of spotNamesBySubpath) {
    for (const name of exportNames(readBuiltCode(rel))) union.add(name);
  }
  // The old root surface: the pages and widgets barrels plus the
  // #411 additions, the #539 voice surface, and the named
  // exceptions (#1093, #1162/#1164 host-inlining set).
  const formerRootNames = [
    "RecipesPage",
    "Button",
    "Card",
    "tokens",
    "baseTheme",
    "eciperayTheme",
    "memorizeTheme",
    "tagColorNames",
    "warmHarvestTagColors",
    "tagColorNameForHex",
    "TagColorName",
    "Theme",
    "SemanticColors",
    "EciperayTheme",
    "MemorizeTheme",
    "createTamaguiConfig",
    "VoiceProvider",
    "useVoice",
    "Voice",
    "VoiceFormatter",
    "VoiceProviderProps",
    "NavIconView",
    "NavIconViewProps",
    "LazySlot",
    "LazySlotProps",
    "StatusMessage",
    "StatusMessageProps",
    "ConsentBannerView",
    "ConsentBannerViewProps",
    "FeedbackBubbleView",
    "FeedbackBubbleViewProps",
    "InstallBannerView",
    "InstallBannerViewProps",
    "TabBarView",
    "TabBarViewProps",
    "TabBarViewPresentation",
    "TabBarViewTab",
    "TabBarViewTabType",
    "EmptyState",
    "EmptyStateProps",
    "SwipeShellView",
    "SwipeShellViewProps",
    "ConfirmActionView",
    "ConfirmActionViewProps",
    "RecipePreviewView",
    "RecipePreviewViewProps",
    "ScaledIngredientsView",
    "ScaledIngredientsViewProps",
    "LoadingScope",
    "useLoadingScope",
    "LoadingScopeProps",
    "BrandMarkName",
  ] as const;
  for (const name of formerRootNames) {
    assert.ok(union.has(name), `${name} was on the removed root and must resolve from a subpath`);
  }
});

void test("each layer's surface stays its own — headline names do not leak onto sibling subpaths (#1258)", () => {
  const namesBySubpath = new Map(
    spotNamesBySubpath.map(([subpath, rel]) => [subpath, exportNames(readBuiltCode(rel))]),
  );
  const exclusive: [string, string][] = [
    ["RecipesPage", "./pages"],
    ["Button", "./widgets/actions/Button"],
    ["NavIconView", "./views"],
    ["BrandMark", "./icons"],
    ["LoadingScope", "./contexts"],
    ["baseTheme", "./themes"],
    ["tokens", "./tokens"],
    ["VoiceProvider", "./voice"],
    ["createTamaguiConfig", "./tamagui.config"],
  ];
  for (const [name, owner] of exclusive) {
    for (const [subpath, names] of namesBySubpath) {
      if (subpath === owner) continue;
      assert.ok(!names.has(name), `${name} belongs to ${owner} and must not surface on ${subpath}`);
    }
  }
});

void test("the Node-loadable subpath modules resolve at runtime and define their headline names (#1258)", async () => {
  // Pages (react-native) and icons (react-native-svg) are
  // declaration-pinned above, as before; the remaining layers
  // load in plain Node.
  const runtimeSpots: [string, string[]][] = [
    ["widgets/actions/Button", ["Button"]],
    ["widgets/layout/Card", ["Card"]],
    ["widgets/overlays/Dialog", ["Dialog"]],
    ["views/index", ["NavIconView", "TabBarView"]],
    ["contexts/index", ["LoadingScope", "useLoadingScope"]],
    ["themes/index", ["baseTheme", "eciperayTheme", "memorizeTheme"]],
    ["tokens/index", ["tokens"]],
    ["voice/index", ["VoiceProvider", "useVoice"]],
    ["tamagui.config", ["createTamaguiConfig"]],
  ];
  for (const [distModule, spotNames] of runtimeSpots) {
    const mod = (await import(`../dist/${distModule}.js`)) as Record<string, unknown>;
    for (const name of spotNames) {
      assert.notEqual(mod[name], undefined, `${name} must resolve at runtime from dist/${distModule}.js`);
    }
  }
});
