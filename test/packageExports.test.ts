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
 *    one per on-disk layer barrel — except widgets, views,
 *    pages, icons, and contexts, whose barrels are deleted (#1270 tranches 1–5) in favour of
 *    one subpath per module — plus the Tamagui config module, and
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

import { contextSubpaths } from "./contextSubpaths.js";
import { iconSubpaths } from "./iconSubpaths.js";
import { pageSubpaths } from "./pageSubpaths.js";
import { viewSubpaths } from "./viewSubpaths.js";
import { widgetSubpaths } from "./widgetSubpaths.js";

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
const jsSubpaths: [string, string][] = [
  ...pageSubpaths,
  ...widgetSubpaths,
  ...viewSubpaths,
  ...iconSubpaths,
  ...contextSubpaths,
  ["./themes", "themes/index"],
  ["./tokens", "tokens/index"],
  ["./voice", "voice/index"],
  ["./tamagui.config", "tamagui.config"],
];

const stylesSubpaths: [string, string][] = [
  ["./styles/eciperay.css", "./dist/styles/eciperay.css"],
  ["./styles/emindray.css", "./dist/styles/emindray.css"],
];

void test("package.json exports exactly the #1258 subpaths, with widgets, views, pages, icons, and contexts per-component (#1270) — no root entry, no main/types (#1258)", () => {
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
  assert.ok(
    !existsSync(join(root, "dist", "views", "index.js")),
    "dist/views/index.js must not be emitted — the views barrel is removed (#1270)",
  );
  assert.ok(
    !existsSync(join(root, "dist", "views", "index.d.ts")),
    "dist/views/index.d.ts must not be emitted — the views barrel is removed (#1270)",
  );
  assert.ok(
    !existsSync(join(root, "dist", "pages", "index.js")),
    "dist/pages/index.js must not be emitted — the pages barrel is removed (#1270)",
  );
  assert.ok(
    !existsSync(join(root, "dist", "pages", "index.d.ts")),
    "dist/pages/index.d.ts must not be emitted — the pages barrel is removed (#1270)",
  );
  assert.ok(
    !existsSync(join(root, "dist", "icons", "index.js")),
    "dist/icons/index.js must not be emitted — the icons barrel is removed (#1270)",
  );
  assert.ok(
    !existsSync(join(root, "dist", "icons", "index.d.ts")),
    "dist/icons/index.d.ts must not be emitted — the icons barrel is removed (#1270)",
  );
  assert.ok(
    !existsSync(join(root, "dist", "contexts", "index.js")),
    "dist/contexts/index.js must not be emitted — the contexts barrel is removed (#1270)",
  );
  assert.ok(
    !existsSync(join(root, "dist", "contexts", "index.d.ts")),
    "dist/contexts/index.d.ts must not be emitted — the contexts barrel is removed (#1270)",
  );
  assert.ok(!existsSync(join(root, "dist", "index.js")), "dist/index.js must not be emitted — the root is removed");
  assert.ok(
    !existsSync(join(root, "dist", "index.d.ts")),
    "dist/index.d.ts must not be emitted — the root is removed",
  );
});

/** Spot names each subpath's built declarations must carry — the layer's headline surface. */
const spotNamesBySubpath: [string, string, string[]][] = [
  ["./pages/eciperay/RecipesPage", "dist/pages/eciperay/RecipesPage.d.ts", ["RecipesPage", "RecipesPageProps"]],
  ["./pages/eciperay/RecipeDetailPage", "dist/pages/eciperay/RecipeDetailPage.d.ts", ["RecipeDetailPage", "RecipeDetailPageProps"]],
  ["./widgets/content/BigFooter", "dist/widgets/content/BigFooter.d.ts", ["BigFooterShell", "BigFooterShellProps", "BigFooterData"]],
  ["./widgets/actions/Button", "dist/widgets/actions/Button.d.ts", ["Button", "ButtonProps"]],
  ["./widgets/layout/Card", "dist/widgets/layout/Card.d.ts", ["Card", "CardProps"]],
  ["./widgets/overlays/Dialog", "dist/widgets/overlays/Dialog.d.ts", ["Dialog", "DialogProps"]],
  ["./views/shared/NavIconView", "dist/views/shared/NavIconView.d.ts", ["NavIconView", "NavIconViewProps"]],
  ["./views/shared/TabBarView", "dist/views/shared/TabBarView.d.ts", ["TabBarView", "TabBarViewProps", "TabBarViewPresentation", "TabBarViewTab", "TabBarViewTabType"]],
  ["./views/shared/ChunkErrorBoundary", "dist/views/shared/ChunkErrorBoundary.d.ts", ["ChunkErrorBoundary"]],
  ["./views/shared/LazySlot", "dist/views/shared/LazySlot.d.ts", ["LazySlot", "LazySlotProps"]],
  ["./views/shared/StatusMessage", "dist/views/shared/StatusMessage.d.ts", ["StatusMessage", "StatusMessageProps"]],
  ["./views/shared/ConsentBannerView", "dist/views/shared/ConsentBannerView.d.ts", ["ConsentBannerView", "ConsentBannerViewProps"]],
  ["./views/shared/FeedbackBubbleView", "dist/views/shared/FeedbackBubbleView.d.ts", ["FeedbackBubbleView", "FeedbackBubbleViewProps"]],
  ["./views/shared/InstallBannerView", "dist/views/shared/InstallBannerView.d.ts", ["InstallBannerView", "InstallBannerViewProps"]],
  ["./views/shared/EmptyState", "dist/views/shared/EmptyState.d.ts", ["EmptyState", "EmptyStateProps"]],
  ["./views/shared/SwipeShellView", "dist/views/shared/SwipeShellView.d.ts", ["SwipeShellView", "SwipeShellViewProps"]],
  ["./views/eciperay/ConfirmActionView", "dist/views/eciperay/ConfirmActionView.d.ts", ["ConfirmActionView", "ConfirmActionViewProps"]],
  ["./views/eciperay/RecipePreviewView", "dist/views/eciperay/RecipePreviewView.d.ts", ["RecipePreviewView", "RecipePreviewViewProps"]],
  ["./views/eciperay/ScaledIngredientsView", "dist/views/eciperay/ScaledIngredientsView.d.ts", ["ScaledIngredientsView", "ScaledIngredientsViewProps"]],
  ["./icons/Icon", "dist/icons/Icon.d.ts", ["Icon", "IconProps"]],
  ["./icons/iconRegistry", "dist/icons/iconRegistry.d.ts", ["iconNames", "iconsByName", "IconName"]],
  ["./icons/BrandMark", "dist/icons/BrandMark.d.ts", ["BrandMark", "BrandMarkName"]],
  ["./icons/AddIcon", "dist/icons/AddIcon.d.ts", ["AddIcon"]],
  ["./contexts/LoadingScope", "dist/contexts/LoadingScope.d.ts", ["LoadingScope", "useLoadingScope", "LoadingScopeProps"]],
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
    ["RecipesPage", "./pages/eciperay/RecipesPage"],
    ["Button", "./widgets/actions/Button"],
    ["NavIconView", "./views/shared/NavIconView"],
    ["BrandMark", "./icons/BrandMark"],
    ["LoadingScope", "./contexts/LoadingScope"],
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
    ["views/shared/NavIconView", ["NavIconView"]],
    ["views/shared/TabBarView", ["TabBarView"]],
    ["contexts/LoadingScope", ["LoadingScope", "useLoadingScope"]],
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
