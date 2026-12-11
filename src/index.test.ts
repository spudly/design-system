/**
 * Index-level test for #1150 (Stephen's #1137 direction): the
 * package root re-exports the widget layer, so the widgets the
 * migrated host pages compose resolve from `@spudly/ui` itself.
 *
 * The runtime root entry is not Node-importable (page components
 * may import react-native), so — following the convention in
 * test/packageExports.test.ts — the root surface is pinned by
 * scanning the built declarations (dist/index.d.ts), while the
 * runtime-defined check loads the widgets barrel through the
 * internal dist helper the other contract tests share.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both).
 */
import "../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../test/internalDist.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Read a built declaration file with its comments stripped, ready to scan. */
function readBuiltCode(rel: string): string {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

/** Every name a barrel module exports: `export { a, type B }` lists plus declarations. */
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
  return names;
}

const widgetNames = [
  "Button",
  "Card",
  "Alert",
  "BackLink",
  "BlankWord",
  "ScreenContainer",
  "StepDots",
  "Text",
  "VerseText",
  "MasonryGrid",
  "BottomSheet",
  "Dialog",
  "Snackbar",
] as const;

void test("the package root re-exports the widgets barrel (#1150)", () => {
  const rootCode = readBuiltCode("dist/index.d.ts");
  assert.ok(
    rootCode.includes('export * from "./widgets/index.js";'),
    "dist/index.d.ts must re-export the widgets barrel from the package root",
  );
  const widgetsNames = exportNames(readBuiltCode("dist/widgets/index.d.ts"));
  assert.ok(widgetsNames.size > 0, "the widgets barrel exports names (scan sanity)");
  for (const name of widgetNames) {
    assert.ok(widgetsNames.has(name), `${name} must be exported by the widgets barrel`);
  }
});

void test("the key widget names resolve and are defined (#1150)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  for (const name of widgetNames) {
    assert.notEqual(dist[name], undefined, `${name} must resolve from the widget layer`);
    assert.ok(
      typeof dist[name] === "function" || typeof dist[name] === "object",
      `${name} must be a function or object`,
    );
  }
});

// The host-inlining tranche (#1162/#1164): every name an inlined
// host copy of a migrated page composes must be on the root
// surface — through the pages/widgets barrels or as a named
// exception in the root entry itself.
const inliningNames = [
  "AdminSectionNav",
  "AppTopBarContextualHeader",
  "AppTopBarSearch",
  "BigFooterShell",
  "BigFooterShellProps",
  "BrandMarkName",
  "ConfirmActionView",
  "ConfirmActionViewProps",
  "ConsentBannerView",
  "ConsentBannerViewProps",
  "ContextualTopBar",
  "EmptyState",
  "EmptyStateProps",
  "FeedbackBubbleView",
  "FeedbackBubbleViewProps",
  "InstallBannerView",
  "InstallBannerViewProps",
  "LazySlot",
  "LazySlotProps",
  "LoadingScope",
  "LoadingScopeProps",
  "RecipePreviewView",
  "RecipePreviewViewProps",
  "RecipeRow",
  "RecipeRowItem",
  "ScaledIngredientsView",
  "ScaledIngredientsViewProps",
  "StatusMessage",
  "StatusMessageProps",
  "SwipeShellView",
  "SwipeShellViewProps",
  "TabBarView",
  "TabBarViewPresentation",
  "TabBarViewProps",
  "TabBarViewTab",
  "TabBarViewTabType",
  "useLoadingScope",
] as const;

void test("the root surface carries the host-inlining names (#1162/#1164)", () => {
  const surface = new Set<string>([
    ...exportNames(readBuiltCode("dist/index.d.ts")),
    ...exportNames(readBuiltCode("dist/pages/index.d.ts")),
    ...exportNames(readBuiltCode("dist/widgets/index.d.ts")),
  ]);
  assert.ok(surface.size > 0, "the root surface exports names (scan sanity)");
  for (const name of inliningNames) {
    assert.ok(surface.has(name), `${name} must be exported from the package root`);
  }
});

void test("the inlining view and widget names resolve and are defined (#1162/#1164)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const runtimeNames = [
    "ConfirmActionView",
    "ConsentBannerView",
    "ContextualTopBar",
    "EmptyState",
    "FeedbackBubbleView",
    "InstallBannerView",
    "LazySlot",
    "RecipePreviewView",
    "ScaledIngredientsView",
    "StatusMessage",
    "SwipeShellView",
    "TabBarView",
  ] as const;
  for (const name of runtimeNames) {
    assert.notEqual(dist[name], undefined, `${name} must resolve from the internal dist`);
    assert.ok(
      typeof dist[name] === "function" || typeof dist[name] === "object",
      `${name} must be a function or object`,
    );
  }
});
