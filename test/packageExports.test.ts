/**
 * Export-surface contract test for spudly/design-system#298 as
 * amended by spudly/design-system#411 and #438 Part 1 (Stephen's amendments,
 * 2026-11-03): the package exports page components, plus the
 * minimal theme/config surface the consumer apps build on.
 *
 * The contract:
 * 1. package.json has exactly one export, the root "." — no
 *    "./pages", "./icons", or any other subpath.
 * 2. The root entry (dist/index.js + dist/index.d.ts, built from
 *    src/index.ts) re-exports the pages barrel and exactly the
 *    #411 additions beside it:
 *    the brand themes (`baseTheme`, `eciperayTheme`,
 *    `memorizeTheme`) and their types (`Theme`, `SemanticColors`,
 *    `EciperayTheme`, `MemorizeTheme`) from the themes module;
 *    `createTamaguiConfig` from the Tamagui config module.
 *    (#438's final major removed the former `ChunkErrorBoundary`
 *    root export; the boundary is an internal view now.)
 *    (#671, 2026-11-16, adds Stephen's minimal named exception:
 *    `RecipeIngredientRowView` and `RecipeInstructionRowView`
 *    plus their prop types, for native sortable lists.)
 * 3. Nothing else is on the public surface: no other widget
 *    components, no icons, no composite (form) components, and
 *    no Storybook config factories or other
 *    Tamagui config helpers — those modules stay in the repo as
 *    internal building blocks, reachable by relative path from
 *    this repo's own pages, Storybook apps, and tests, but they
 *    are not exported from the package anywhere.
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
  // #671 (2026-11-16): Stephen's minimal named exception to the
  // #298 pages-only rule — exactly these two sortable row views
  // and their prop types, so native hosts can compose them.
  [
    "./views/eciperay/RecipeIngredientRowView.js",
    ["RecipeIngredientRowView", "RecipeIngredientRowViewProps"],
  ],
  [
    "./views/eciperay/RecipeInstructionRowView.js",
    ["RecipeInstructionRowView", "RecipeInstructionRowViewProps"],
  ],
  // #876 (2026-11-26): Stephen's approved plan adds the same kind
  // of minimal named exception for the floating feedback surface —
  // exactly this view and its prop type, so hosts can compose the
  // bubble + panel around their own feedback form.
  ["./views/shared/FeedbackBubbleView.js", ["FeedbackBubbleView", "FeedbackBubbleViewProps"]],
  // #982 (2026-12-03): the same kind of minimal named exception
  // for the flex-fill swipe shell — exactly this view and its
  // prop type, so hosts compose full-screen swipe surfaces
  // without a host View carrying an inline flex style.
  ["./views/shared/SwipeShellView.js", ["SwipeShellView", "SwipeShellViewProps"]],
  // #983 (2026-12-04): the same kind of minimal named exception
  // for the drag-activator surface — exactly this view and its
  // prop types, so hosts compose the activator button their
  // drag container activates without a hand-built host button
  // carrying inline drag-state styles.
  [
    "./views/eciperay/DragActivatorView.js",
    ["DragActivatorView", "DragActivatorViewProps", "DragActivatorHostProps"],
  ],
  // #1056 (2026-12-05): the same kind of minimal named
  // exception for the image-crop overlay surface — exactly
  // this view and its prop / geometry types, so hosts mount
  // the crop overlay from @spudly/ui instead of a host modal
  // carrying inline crop-frame styles.
  [
    "./views/eciperay/RecipeImageCropView.js",
    [
      "RecipeImageCropView",
      "RecipeImageCropViewProps",
      "RecipeImageCropRect",
      "RecipeImageCropMoveDirection",
      "RecipeImageCropResizeDirection",
      "RecipeImageCropPanHandlers",
    ],
  ],
];

const restoredNames = new Set(restoredByModule.flatMap(([, names]) => names));

const publicNames = new Set([...pagesNames, ...restoredNames]);

const internalBarrels: [string, string][] = [
  ["widgets", "dist/widgets/index.d.ts"],
  ["views", "dist/views/index.d.ts"],
  ["icons", "dist/icons/index.d.ts"],
  ["tokens", "dist/tokens/index.d.ts"],
  ["themes", "dist/themes/index.d.ts"],
  ["tamagui.config", "dist/tamagui.config.d.ts"],
];

void test("package.json exports the root only — no subpaths (#298)", () => {
  const pkg = readJson("package.json");
  assert.deepEqual(Object.keys(pkg.exports), ["."], "the root must be the only export entry");
  assert.equal(pkg.exports["."].types, "./dist/index.d.ts");
  assert.equal(pkg.exports["."].default, "./dist/index.js");
  assert.equal(pkg.main, "./dist/index.js");
  assert.equal(pkg.types, "./dist/index.d.ts");
});

void test("the root entry re-exports the pages barrel and exactly the #411 additions plus the #539 voice surface", () => {
  for (const rel of ["dist/index.js", "dist/index.d.ts"]) {
    const code = readBuiltCode(rel);
    assert.ok(
      code.includes('export * from "./pages/index.js";'),
      `${rel} must re-export the pages barrel`,
    );
    assert.deepEqual(
      exportSpecifiers(code),
      new Set([
        "./pages/index.js",
        "./tokens/index.js",
        "./themes/index.js",
        "./tamagui.config.js",
        "./voice/index.js",
        "./views/eciperay/RecipeIngredientRowView.js",
        "./views/eciperay/RecipeInstructionRowView.js",
        "./views/shared/FeedbackBubbleView.js",
        "./views/shared/SwipeShellView.js",
        "./views/eciperay/DragActivatorView.js",
        "./views/eciperay/RecipeImageCropView.js",
      ]),
      `${rel} must re-export from exactly the pages barrel, the #411 source modules, the #539 voice module, the #671 row-view modules, the #876 feedback-bubble module, the #982 swipe-shell module, the #983 drag-activator module, and the #1056 image-crop module`,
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
            "RecipeIngredientRowView",
            "RecipeInstructionRowView",
            "FeedbackBubbleView",
            "SwipeShellView",
            "DragActivatorView",
            "RecipeImageCropView",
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

void test("the public surface is exactly the pages barrel's names plus the #411 additions and the #539 voice surface", () => {
  assert.ok(pagesNames.size > 0, "the pages barrel exports names");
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

void test("no other widget, icon, token, theme, or config name is on the public surface (#298/#411)", () => {
  for (const [label, rel] of internalBarrels) {
    const internalNames = exportNames(readBuiltCode(rel));
    assert.ok(internalNames.size > 0, `${label} barrel exports names (scan sanity)`);
    for (const name of internalNames) {
      if (restoredNames.has(name)) continue;
      assert.ok(
        !publicNames.has(name),
        `${name} (${label}) must not be exported from the package — pages plus the #411 additions only`,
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
    "Button",
    "Alert",
    "Dialog",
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
