/**
 * Export-surface contract test for spudly/design-system#298 as
 * amended by spudly/design-system#411 and #438 Part 1 (Stephen's amendments,
 * 2026-11-03), #1150 (2026-12-09), #1254 (2026-12-18), and #1260
 * (2026-12-18): the package exports page
 * components and — since #1150 — all widget components, plus the
 * minimal theme/config surface the consumer apps build on.
 *
 * The contract:
 * 1. package.json exports the root "." and exactly two subpaths —
 *    no "./pages", "./icons", or any other subpath. The subpaths
 *    are the #1254 exception (2026-12-18), renamed per-brand in
 *    #1260 (Stephen's 2026-12-18 naming directives): "./styles/eciperay.css",
 *    the build-generated Eciperay-brand Tamagui configuration CSS
 *    (dist/styles/eciperay.css) consuming apps serve as a cacheable
 *    stylesheet — and "./styles/emindray.css", the same configuration
 *    CSS generated from the Emindray brand theme (memorizeTheme;
 *    dist/styles/emindray.css). No generic "./styles.css" export ships.
 *    They are build artifacts, not a module surface:
 *    no JavaScript or types are exported through them.
 * 2. The root entry (dist/index.js + dist/index.d.ts, built from
 *    src/index.ts) re-exports the pages barrel and exactly the
 *    #411 additions beside it:
 *    the brand themes (`baseTheme`, `eciperayTheme`,
 *    `memorizeTheme`) and their types (`Theme`, `SemanticColors`,
 *    `EciperayTheme`, `MemorizeTheme`) from the themes module;
 *    `createTamaguiConfig` from the Tamagui config module.
 *    (#438's final major removed the former `ChunkErrorBoundary`
 *    root export; the boundary is an internal view now.)
 *    (#1046, 2026-12-05, removes the #671/#982/#983 view
 *    exceptions — `RecipeIngredientRowView`,
 *    `RecipeInstructionRowView`, `SwipeShellView`, and
 *    `DragActivatorView` plus their prop types — after a
 *    host-usage audit found no consumers; the views are
 *    internal now. #1046's second tranche removes the last
 *    view exception, `FeedbackBubbleView` (#876): the shell
 *    page renders the bubble itself, so the view is internal
 *    too and the pages-only surface has zero exceptions.)
 *    (#1150, 2026-12-09, Stephen's #1137 direction, supersedes
 *    the #298 pages-only freeze for the widget layer only: the
 *    root entry also re-exports the widgets barrel, so hosts
 *    migrating pages in can import the widgets those pages
 *    compose directly from the package root.)
 *    (The host-inlining tranche for #1162/#1164, 2026-12-11,
 *    completes the #1150 direction: the root entry also carries
 *    named exceptions of the #1093 kind for the remaining pieces
 *    the migrated pages compose — the shared and page-fragment
 *    views listed in restoredByModule below, the loading-scope
 *    context, and the BrandMarkName type — so a host can inline
 *    a migrated page against the root alone.)
 * 3. Nothing else beyond pages, widgets, and the additions above
 *    is on the public surface: no icons, no views (except the
 *    named exceptions: the #1093 NavIconView and the #1162/#1164
 *    inlining set), and no Storybook config
 *    factories or other Tamagui config helpers — those modules
 *    stay in the repo as internal building blocks, reachable by
 *    relative path from this repo's own pages, Storybook apps,
 *    and tests, but they are not exported from the package
 *    anywhere.
 *
 * The runtime root entry is not Node-importable (page components
 * may import react-native — the old root-Node-importability rule
 * is superseded by this contract), so the surface is pinned by
 * scanning the built declarations.
 *
 * Converted in #981: the former scans of the SOURCE barrels
 * (src/index.ts, src/pages/index.ts, and the src/ modules behind
 * each restored name and internal barrel) are replaced by scans
 * of the corresponding BUILT declarations (dist/index.d.ts,
 * dist/pages/index.d.ts, dist/<module>.d.ts) — the declarations
 * are the surface consumers actually compile against, and they
 * carry every name the source barrels exported (types included,
 * which the built JS erases). Reads of package.json and of dist
 * output are data/declaration reads, not source reads. Comments
 * are stripped before scanning so prose cannot satisfy or trip
 * the patterns.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  exports: Record<string, { types: string; default: string }>;
  main: string;
  types: string;
};

function readJson(rel: string): PackageJson {
  return JSON.parse(readFileSync(join(root, rel), "utf8")) as PackageJson;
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

/** Every module specifier a file re-exports from (`export ... from "<specifier>"`). */
function exportSpecifiers(code: string): Set<string> {
  const specifiers = new Set<string>();
  for (const match of code.matchAll(/export\s+(?:type\s+)?(?:\{[^}]*\}|\*)\s+from\s+"([^"]+)"/g)) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the regex
    specifiers.add(match[1]!);
  }
  return specifiers;
}

const pagesNames = exportNames(readBuiltCode("dist/pages/index.d.ts"));

/** The exact #411 additions to the public surface, by source module. */
const restoredByModule: [string, string[]][] = [
  ["./tokens/index.js", ["tokens"]],
  [
    "./themes/index.js",
    [
      "baseTheme",
      "eciperayTheme",
      "memorizeTheme",
      "Theme",
      "SemanticColors",
      "EciperayTheme",
      "MemorizeTheme",
      "tagColorNames",
      "warmHarvestTagColors",
      "tagColorNameForHex",
      "TagColorName",
    ],
  ],
  ["./tamagui.config.js", ["createTamaguiConfig"]],
  [
    "./voice/index.js",
    ["VoiceProvider", "useVoice", "Voice", "VoiceFormatter", "VoiceProviderProps"],
  ],
  // #1093 (2026-12-07, Stephen's direction on eciperay #891):
  // exactly one named view exception returns — NavIconView and
  // its prop type, so a react-navigation host can render the
  // DS-chosen nav glyph inside the library's tabBarIcon slot.
  ["./views/shared/NavIconView.js", ["NavIconView", "NavIconViewProps"]],
  // The host-inlining tranche (#1162/#1164, 2026-12-11): named
  // exceptions of the same kind for the pieces the migrated
  // pages compose, so a host can inline a page against the root
  // alone. FeedbackBubbleView and SwipeShellView return here —
  // #1046 removed them as dead exceptions; inlining is the
  // consumer that audit found missing.
  ["./views/shared/LazySlot.js", ["LazySlot", "LazySlotProps"]],
  ["./views/shared/StatusMessage.js", ["StatusMessage", "StatusMessageProps"]],
  ["./views/shared/ConsentBannerView.js", ["ConsentBannerView", "ConsentBannerViewProps"]],
  ["./views/shared/FeedbackBubbleView.js", ["FeedbackBubbleView", "FeedbackBubbleViewProps"]],
  ["./views/shared/InstallBannerView.js", ["InstallBannerView", "InstallBannerViewProps"]],
  [
    "./views/shared/TabBarView.js",
    ["TabBarView", "TabBarViewProps", "TabBarViewPresentation", "TabBarViewTab", "TabBarViewTabType"],
  ],
  ["./views/shared/EmptyState.js", ["EmptyState", "EmptyStateProps"]],
  ["./views/shared/SwipeShellView.js", ["SwipeShellView", "SwipeShellViewProps"]],
  ["./views/eciperay/ConfirmActionView.js", ["ConfirmActionView", "ConfirmActionViewProps"]],
  ["./views/eciperay/RecipePreviewView.js", ["RecipePreviewView", "RecipePreviewViewProps"]],
  [
    "./views/eciperay/ScaledIngredientsView.js",
    ["ScaledIngredientsView", "ScaledIngredientsViewProps"],
  ],
  ["./contexts/LoadingScope.js", ["LoadingScope", "LoadingScopeProps", "useLoadingScope"]],
  // Type-only: the shell page's brand prop carries this name;
  // the BrandMark component and the icons barrel stay internal.
  ["./icons/BrandMark.js", ["BrandMarkName"]],
];

const restoredNames = new Set(restoredByModule.flatMap(([, names]) => names));

const widgetsNames = exportNames(readBuiltCode("dist/widgets/index.d.ts"));

const publicNames = new Set([...pagesNames, ...widgetsNames, ...restoredNames]);

const internalBarrels: [string, string][] = [
  ["views", "dist/views/index.d.ts"],
  ["icons", "dist/icons/index.d.ts"],
  ["tokens", "dist/tokens/index.d.ts"],
  ["themes", "dist/themes/index.d.ts"],
  ["tamagui.config", "dist/tamagui.config.d.ts"],
];

void test("package.json exports the root plus the #1254/#1260 per-brand styles.css subpaths — no other subpaths (#298)", () => {
  const pkg = readJson("package.json");
  assert.deepEqual(
    Object.keys(pkg.exports),
    [".", "./styles/eciperay.css", "./styles/emindray.css"],
    "the root and the #1254/#1260 styles.css exceptions must be the only export entries",
  );
  assert.equal(pkg.exports["."].types, "./dist/index.d.ts");
  assert.equal(pkg.exports["."].default, "./dist/index.js");
  assert.equal(pkg.exports["./styles/eciperay.css"], "./dist/styles/eciperay.css");
  assert.equal(pkg.exports["./styles/emindray.css"], "./dist/styles/emindray.css");
  assert.equal(pkg.main, "./dist/index.js");
  assert.equal(pkg.types, "./dist/index.d.ts");
});

void test("the root entry re-exports the pages and widgets barrels and exactly the #411 additions, the #539 voice surface, and the named exceptions", () => {
  for (const rel of ["dist/index.js", "dist/index.d.ts"]) {
    const code = readBuiltCode(rel);
    assert.ok(
      code.includes('export * from "./pages/index.js";'),
      `${rel} must re-export the pages barrel`,
    );
    assert.ok(
      code.includes('export * from "./widgets/index.js";'),
      `${rel} must re-export the widgets barrel (#1150)`,
    );
    // The #1162/#1164 inlining exceptions add their modules to
    // the specifier set; the type-only BrandMark module appears
    // in the declarations only (its export is erased in the JS).
    const inliningSpecifiers = [
      "./views/shared/LazySlot.js",
      "./views/shared/StatusMessage.js",
      "./views/shared/ConsentBannerView.js",
      "./views/shared/FeedbackBubbleView.js",
      "./views/shared/InstallBannerView.js",
      "./views/shared/TabBarView.js",
      "./views/shared/EmptyState.js",
      "./views/shared/SwipeShellView.js",
      "./views/eciperay/ConfirmActionView.js",
      "./views/eciperay/RecipePreviewView.js",
      "./views/eciperay/ScaledIngredientsView.js",
      "./contexts/LoadingScope.js",
    ];
    assert.deepEqual(
      exportSpecifiers(code),
      new Set([
        "./pages/index.js",
        "./widgets/index.js",
        "./tokens/index.js",
        "./themes/index.js",
        "./tamagui.config.js",
        "./voice/index.js",
        "./views/shared/NavIconView.js",
        ...inliningSpecifiers,
        ...(rel === "dist/index.d.ts" ? ["./icons/BrandMark.js"] : []),
      ]),
      `${rel} must re-export from exactly the pages barrel, the widgets barrel (#1150), the #411 source modules, the #539 voice module, the #1093 nav-icon module, and the #1162/#1164 inlining exception modules`,
    );
    // The built JS drops the type-only names (they are erased at
    // compile time); the built declarations carry the full
    // restored set.
    const expectedNames =
      rel === "dist/index.js"
        ? new Set([
            "tokens",
            "baseTheme",
            "eciperayTheme",
            "memorizeTheme",
            "tagColorNames",
            "warmHarvestTagColors",
            "tagColorNameForHex",
            "createTamaguiConfig",
            "VoiceProvider",
            "useVoice",
            "NavIconView",
            "LazySlot",
            "StatusMessage",
            "ConsentBannerView",
            "FeedbackBubbleView",
            "InstallBannerView",
            "TabBarView",
            "EmptyState",
            "SwipeShellView",
            "ConfirmActionView",
            "RecipePreviewView",
            "ScaledIngredientsView",
            "LoadingScope",
            "useLoadingScope",
          ])
        : restoredNames;
    assert.deepEqual(
      exportNames(code),
      expectedNames,
      `${rel} must name exactly the #411 additions and the #539 voice names beside the pages wildcard`,
    );
  }
});

void test("the pages barrel has no wildcard re-exports (#298)", () => {
  // exportNames collects named exports only: a wildcard re-export
  // added to the barrel would smuggle an internal barrel's names
  // onto the public surface without tripping the checks below, so
  // the barrel must name every export explicitly.
  assert.doesNotMatch(
    readBuiltCode("dist/pages/index.d.ts"),
    /export(?:\s+type)?\s*\*/,
    "dist/pages/index.d.ts must name each export; a wildcard re-export (value or type) can expose internal barrels",
  );
});

void test("the public surface is exactly the pages and widgets barrels' names plus the #411 additions, the #539 voice surface, and the named exceptions", () => {
  assert.ok(pagesNames.size > 0, "the pages barrel exports names");
  assert.ok(widgetsNames.size > 0, "the widgets barrel exports names");
  // Every restored name really exists in the built module the
  // root re-exports it from — the root cannot invent a surface
  // the internal modules do not have. The built declarations
  // carry the full set, type names included.
  for (const [specifier, names] of restoredByModule) {
    const distRel = `dist/${specifier.replace(/^\.\//, "").replace(/\.js$/, ".d.ts")}`;
    const distNames = exportNames(readBuiltCode(distRel));
    for (const name of names) {
      assert.ok(distNames.has(name), `${name} must be exported by ${specifier}'s built module`);
    }
  }
});

void test("no other icon, view, token, theme, or config name is on the public surface (#298/#411, widgets added by #1150)", () => {
  for (const [label, rel] of internalBarrels) {
    const internalNames = exportNames(readBuiltCode(rel));
    assert.ok(internalNames.size > 0, `${label} barrel exports names (scan sanity)`);
    for (const name of internalNames) {
      if (restoredNames.has(name)) continue;
      assert.ok(
        !publicNames.has(name),
        `${name} (${label}) must not be exported from the package — pages, widgets, plus the #411 additions and named exceptions only`,
      );
    }
  }
  // Spot-pin the names downstream apps used to import from the
  // root, so a regression names the offender plainly. The #411
  // names (baseTheme, eciperayTheme, memorizeTheme,
  // createTamaguiConfig) are deliberately NOT here — they are
  // restored, and pinned as present above. ChunkErrorBoundary
  // WAS a #411 restoration, but #438's final major removed it
  // from the root, so it is pinned as absent here.
  for (const banned of [
    "ChunkErrorBoundary",
    "ChunkErrorBoundaryProps",
    "ChunkErrorBoundaryState",
    // #1046: the four dead view exceptions are internal now.
    // (FeedbackBubbleView and SwipeShellView left this list in
    // the #1162/#1164 inlining tranche — they are named root
    // exceptions again, pinned as present in restoredByModule.)
    "RecipeIngredientRowView",
    "RecipeIngredientRowViewProps",
    "RecipeInstructionRowView",
    "RecipeInstructionRowViewProps",
    "DragActivatorView",
    "DragActivatorViewProps",
    "DragActivatorHostProps",
    "SignInForm",
    "Icon",
    "PrintIcon",
    "Tokens",
    "defaultTagColorName",
    "quietDawnTagColors",
    "isTagColorName",
    "resolveTagColorValue",
    "tagColorThemeKey",
    "TagColorValues",
    "createStorybookTamaguiConfig",
    "createOnDeviceStorybookTamaguiConfig",
    "resolveFontFamily",
    "FontPlatform",
    "ResolvedFont",
    "StorybookThemeName",
  ]) {
    assert.ok(!publicNames.has(banned), `${banned} must not be a package export (#298/#411)`);
  }
});
