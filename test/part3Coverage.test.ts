/**
 * Contract tests for #438 Part 3 (page/frame coverage for the
 * audited widget uses): the Part 0 audit dispositioned 18
 * widget specifiers COVERAGE — hosts imported them directly
 * because no page or view composed the surface. Part 3
 * composes those surfaces in the design system:
 *
 * - 11 new views (src/views, internal — never root-exported;
 *   four of them — ConfirmActionView, ConsentBannerView,
 *   InstallBannerView, ScaledIngredientsView — later joined the
 *   root surface as named exceptions in the #1162/#1164
 *   host-inlining tranche, so the off-surface pin below covers
 *   the remaining seven) carrying the profile sections, the
 *   recipe sharing / comments sections, the confirmation
 *   dialog, the two banners, and the cooking ingredients panel;
 * - 3 new pages (PayPage — since removed to its host,
 *   #1230; AuthConfirmationPage,
 *   RouteErrorPage — since removed to its host, #1283) on the public pages surface;
 * - additive data props on RecipeDetailPage (sharing /
 *   comments sections + three confirmation dialogs),
 *   ProfilePage (four typed sections), ImportImagePage (the
 *   import-anyway intent), and RecipesPage (own-section
 *   load-more rows);
 * - StepOverlay's accessory slot, which places the cooking
 *   ingredients panel between the step label and the body.
 *
 * Converted in #981 from the former source scans:
 * - Export/enumeration contracts now run against the BUILT
 *   surface: the views must be values on the internal dist
 *   surface (loadInternalDist) with built story modules beside
 *   them, the pages must be exported by their built modules and
 *   named in the built pages declarations, and none of the views
 *   may appear on the public surface (the built root + pages
 *   declarations).
 * - The additive-prop contracts are pinned on the built page
 *   DECLARATIONS (dist/pages/eciperay/<Page>.d.ts): the prop
 *   names and their view-model types are the consumer-facing
 *   contract, and the declarations carry them verbatim.
 * - The review-round behavioral pins that SSR can see are now
 *   runtime tests: RecipeCommentsView and RecipeExportPickerView
 *   render their error Alert INSTEAD of the empty state / list,
 *   and StepOverlay renders its accessory above the step body.
 * - DELETED as not runtime-observable: the JSX-composition pins
 *   (which view element each page renders, in which spread
 *   form), ConfirmActionView's pending dismissal lock (an
 *   interaction handler — no SSR signal), PayPage's
 *   home control element form (its `homeHref` prop — and the
 *   absence of `onHomePress` — were pinned on the built
 *   declarations below until the page's removal to its host),
 *   RecipesPage's internal load-more row
 *   kinds (an internal row representation; the three load-more
 *   props are pinned on the declarations), and
 *   OverlayTextPanel's `nestedScrollEnabled` (a native-only
 *   scroll prop the web build cannot surface).
 *
 * Fix note (#981 follow-up): the StepOverlay SSR render now
 * passes `voice: true` to the shared harness — StepOverlay
 * calls useVoice, and the bare render threw for want of a
 * VoiceProvider.
 */
import "./registerSvgStub.js";
import "./registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { loadInternalDist } from "./internalDist.js";
import { loadSsrCore, renderSsr } from "./ssrRuntime.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Read a built declaration file (dist output only). */
const readDecl = (rel: string) => readFileSync(join(root, rel), "utf8");

const NEW_VIEWS = [
  "AccountDataView",
  "FeedbackPreferenceView",
  "RecipeCommentsView",
  "RecipeExportPickerView",
  "RecipeSharingView",
  "SubscriptionView",
  "TransferRecipesView",
] as const;

const NEW_PAGES = ["AuthConfirmationPage"] as const;

void test("Part 3 views are exported from the internal dist surface and their per-component ./views subpaths, and are not page exports", async () => {
  const distSurface = await loadInternalDist();
  const pagesDecl = Object.keys(
    (JSON.parse(readDecl("package.json")) as { exports: Record<string, unknown> }).exports,
  )
    .filter((key) => key.startsWith("./pages/"))
    .join("\n");
  for (const name of NEW_VIEWS) {
    assert.equal(
      typeof distSurface[name],
      "function",
      `${name} is exported from the internal dist surface (the merged per-component view modules)`,
    );
    assert.ok(
      ["eciperay", "shared", "memorize"].some((host) =>
        existsSync(join(root, "dist", "views", host, `${name}.stories.js`)),
      ),
      `${name} has a built story module`,
    );
    assert.doesNotMatch(
      pagesDecl,
      new RegExp(String.raw`\b${name}\b`),
      `${name} is not a page export`,
    );
    assert.match(
      readDecl(`dist/views/eciperay/${name}.d.ts`),
      new RegExp(String.raw`\b${name}\b`),
      `${name} is exported from its per-component view module (the ./views/eciperay/${name} subpath, #1270)`,
    );
  }
});

void test("Part 3 pages are exported from their per-component page subpaths, with stories", async () => {
  const pagesSubpaths = Object.keys(
    (JSON.parse(readDecl("package.json")) as { exports: Record<string, unknown> }).exports,
  );
  for (const name of NEW_PAGES) {
    const pageModule = (await import(
      pathToFileURL(join(root, "dist", "pages", "eciperay", `${name}.js`)).href
    )) as Record<string, unknown>;
    assert.equal(
      typeof pageModule[name],
      "function",
      `${name} is exported from its built page module`,
    );
    assert.ok(
      pagesSubpaths.includes(`./pages/eciperay/${name}`),
      `${name} is exported from its per-component page subpath (the ./pages/eciperay/${name} subpath, #1270)`,
    );
    assert.match(
      readDecl(`dist/pages/eciperay/${name}.d.ts`),
      new RegExp(String.raw`\b${name}\b`),
      `${name} is exported from its built page module`,
    );
    assert.ok(
      existsSync(join(root, "dist", "pages", "eciperay", `${name}.stories.js`)),
      `${name} has a built story module`,
    );
  }
});

void test("RecipeDetailPage's built declarations carry the sharing / comments data props and the confirmation props", () => {
  const decl = readDecl("dist/pages/eciperay/RecipeDetailPage.d.ts");
  assert.match(decl, /sharing\?: RecipeDetailPageSharing \| null/);
  assert.match(decl, /comments\?: RecipeDetailPageComments \| null/);
  assert.match(decl, /recipeDeleteConfirmation\?: RecipeDetailPageConfirmation \| null/);
  assert.match(decl, /cookLogDeleteConfirmation\?: RecipeDetailPageConfirmation \| null/);
  assert.match(decl, /nutritionNotice\?: RecipeDetailPageConfirmation \| null/);
});

void test("ProfilePage's built declarations carry its four covered sections as typed data props", () => {
  const decl = readDecl("dist/pages/eciperay/ProfilePage.d.ts");
  assert.match(decl, /subscription\?: ProfilePageSubscription/);
  assert.match(decl, /feedbackPreferenceSection\?: ProfilePageFeedbackPreference/);
  assert.match(decl, /transfer\?: ProfilePageTransfer/);
  assert.match(decl, /accountData\?: ProfilePageAccountData/);
});

void test("ImportImagePage's built declarations carry the import-anyway intent", () => {
  const decl = readDecl("dist/pages/eciperay/ImportImagePage.d.ts");
  assert.match(decl, /onImportAnyway\?: \(\) => void/);
});

void test("RecipesPage's built declarations carry the own-section load-more props", () => {
  const decl = readDecl("dist/pages/eciperay/RecipesPage.d.ts");
  assert.match(decl, /isFetchingNextOwnPage\?: boolean/);
  assert.match(decl, /ownLoadMoreErrorMessage\?: string \| null/);
  assert.match(decl, /onOwnLoadMoreRetry\?: \(\) => void/);
});

void test("StepOverlay renders its accessory above the step body (SSR)", async () => {
  const { h, dist } = await loadSsrCore();
  const StepOverlay = dist.StepOverlay as import("react").ComponentType<Record<string, unknown>>;
  const html = await renderSsr(
    h(
      StepOverlay,
      {
        title: "Cooking",
        stepLabel: "Step 1 of 3",
        body: "Brown the chicken on both sides.",
        accessory: h("span", null, "AccessoryMarker"),
      },
      null,
    ),
    // StepOverlay reads the voice object (useVoice), so this
    // render needs the fixture VoiceProvider like the sibling
    // SSR tests below — without it the render throws
    // "useVoice: no VoiceProvider found" (#981 fix).
    { voice: true, stripStyle: true },
  );
  const accessoryAt = html.indexOf("AccessoryMarker");
  const bodyAt = html.indexOf("Brown the chicken on both sides.");
  assert.ok(accessoryAt !== -1, "the accessory renders");
  assert.ok(bodyAt !== -1, "the step body renders");
  assert.ok(accessoryAt < bodyAt, "the accessory renders above the body");
});

void test("RecipeCommentsView renders its error instead of the empty state (SSR)", async () => {
  const { h, dist } = await loadSsrCore();
  const RecipeCommentsView = dist.RecipeCommentsView as import("react").ComponentType<
    Record<string, unknown>
  >;
  const html = await renderSsr(
    h(
      RecipeCommentsView,
      { comments: [], error: "Comments failed to load", emptyMessage: "No comments yet" },
      null,
    ),
    { voice: true, stripStyle: true },
  );
  assert.ok(html.includes("Comments failed to load"), "the error message renders");
  assert.ok(
    !html.includes("No comments yet"),
    "the empty message is suppressed while the error shows",
  );
});

void test("RecipeExportPickerView renders its error instead of the item list (SSR)", async () => {
  const { h, dist } = await loadSsrCore();
  const RecipeExportPickerView = dist.RecipeExportPickerView as import("react").ComponentType<
    Record<string, unknown>
  >;
  const html = await renderSsr(
    h(
      RecipeExportPickerView,
      {
        search: "",
        onSearchChange: () => null,
        items: [{ id: "a", label: "Recipe A" }],
        selectedIds: [],
        onToggle: () => null,
        onSelectAll: () => null,
        onClearSelection: () => null,
        error: "Export list failed to load",
        emptyMessage: "No recipes to export",
      },
      null,
    ),
    { voice: true, stripStyle: true },
  );
  assert.ok(html.includes("Export list failed to load"), "the error message renders");
  assert.ok(!html.includes("Recipe A"), "the item list is suppressed while the error shows");
  assert.ok(
    !html.includes("No recipes to export"),
    "the empty message is suppressed while the error shows",
  );
});
