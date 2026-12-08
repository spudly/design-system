/** Shared harness for the per-module tests split from skeletonLoading.test.tsx (#1103). */
import "./registerSvgStub.js";
import "./registerReactNativeWideStub.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";

import type { ReactNode } from "react";

import { loadSsrCore, renderSsr } from "./ssrRuntime.js";




// MealPlanDetailPage imports react-native (useWindowDimensions,
// #941), whose Flow-typed source plain Node cannot parse;
// redirect the bare specifier to an inert stub before the page
// modules are imported, mirroring the BoundedList page tests.
// The stub reports a wide viewport, so the page takes its week
// view; the loading tests render the skeleton branch either way.

// #278 Phase 2: the skeleton loading system — BoxSkeleton /
// CircleSkeleton / TextSkeleton primitives on the shared
// SkeletonClock, the internal LoadingScope, and Stephen's
// normalization amendment (the loading prop is `loading`
// everywhere; `isLoading` no longer exists in the package).
//
// Converted from source scans to runtime checks in #981: the
// loading behavior of every tranche below is asserted on the
// SSR-rendered output (bone counts, hidden real content,
// actions kept as inert skeletons, busy marking), and the
// prop-name / prop-shape contracts are pinned on the built
// .d.ts surface (built-artifact reads). Deleted: the
// per-widget/view/page `loading`-declaration + LoadingScope
// source scans for tranches 1–4 (the SSR tests exercise the
// loading prop and the scope end-to-end), the shared-clock
// source pins (the clock's observable behavior — frozen
// determinism, the 0.72 frozen opacity, reduced-motion
// defaults — is pinned by the runtime tests below; which
// module owns the frame loop is not observable from rendered
// output), the LoadingScope file-location check (a file's
// home is not a runtime contract), the styled-geometry
// source pins (TextSkeleton's line-box table is asserted via
// the rendered heights below; the MasonryGrid/ListItem
// hairline and structured-skeleton geometry pins are
// styled-component geometry, not observable from rendered
// output), the RecipesPage source pins (the page cannot be
// SSR'd in this harness — it imports react-native through
// BoundedList — and its loading composition is pinned by the
// page's own tests), and the tranche-5 Spinner survivor
// audit plus the spinner-survivor source pins (a src-wide
// scan with no runtime equivalent; each survivor's Spinner
// is exercised by its own page's tests).
//
// Pin-form note (#1010): the `isLoading` walk below is
// scoped to the CURRENT built surface. dist/ also contains
// stale legacy trees with no src counterpart —
// dist/components/ (the pre-widgets/views layout) and the
// flat dist/pages/*.d.ts files (the pre-eciperay/memorize/
// shared page layout) — which still declare a genuine
// `isLoading` prop (e.g. dist/components/
// AccessTokensPanel.d.ts). Their current counterparts
// (dist/views/eciperay/AccessTokensPanel.d.ts,
// dist/pages/eciperay/*.d.ts) declare `loading` only, and
// the pre-conversion pin this replaces scanned src/ only,
// so those stale artifacts were never in its scope. The
// walk skips exactly those two stale locations and keeps
// the raw `isLoading` ban everywhere else in dist/.

export const noop = () => {
  /* noop */
};
export const root = fileURLToPath(new URL("..", import.meta.url));
export const read = (path: string) => readFileSync(join(root, path), "utf8");
// Runtime imports are lazy (inside the SSR tests), following
// the pattern the file's runtime blocks have always used.
export type TestComponent = (props: Record<string, unknown>) => ReactNode;

export type TestRuntime = {
  React: Record<string, unknown>;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  VoiceProvider: TestComponent;
  fixtureVoice: unknown;
  getDefaultSkeletonClockOpacity: () => number;
  setDefaultSkeletonClockFrozen: (frozen: boolean) => void;
  useLoadingScope: (override?: boolean) => boolean;
  AccessTokensPanel: TestComponent;
  BoxSkeleton: TestComponent;
  Button: TestComponent;
  CandidateList: TestComponent;
  Card: TestComponent;
  CardRow: TestComponent;
  CheckboxSelectList: TestComponent;
  CircleSkeleton: TestComponent;
  CommentItem: TestComponent;
  DiscoveryCard: TestComponent;
  ListItem: TestComponent;
  LoadingScope: TestComponent;
  LogEntryCard: TestComponent;
  MasonryGrid: TestComponent;
  NutritionGoalsForm: TestComponent;
  NutritionPanel: TestComponent;
  PreviewCard: TestComponent;
  RatingsCard: TestComponent;
  RecipeCommentsView: TestComponent;
  RecipeIngredientsPanel: TestComponent;
  RecipeOverviewPanel: TestComponent;
  SecretRevealPanel: TestComponent;
  SectionCard: TestComponent;
  SkeletonClock: TestComponent;
  StepList: TestComponent;
  SubscriptionView: TestComponent;
  TagList: TestComponent;
  TextSkeleton: TestComponent;
  TokenRow: TestComponent;
};

export let runtimePromise: Promise<TestRuntime> | undefined;
type RuntimeBag = Record<string, unknown>;

const RUNTIME_COMPONENTS = [
  "AccessTokensPanel", "BoxSkeleton", "Button", "CandidateList", "Card", "CardRow",
  "CheckboxSelectList", "CircleSkeleton", "CommentItem", "DiscoveryCard", "ListItem",
  "LoadingScope", "LogEntryCard", "MasonryGrid", "NutritionGoalsForm", "NutritionPanel",
  "PreviewCard", "RatingsCard", "RecipeCommentsView", "RecipeIngredientsPanel",
  "RecipeOverviewPanel", "SecretRevealPanel", "SectionCard", "SkeletonClock", "StepList",
  "SubscriptionView", "TagList", "TextSkeleton", "TokenRow", "VoiceProvider",
];

function toTestRuntime(
  bag: RuntimeBag,
  parts: { React: unknown; renderToString: unknown; TamaguiProvider: unknown },
): TestRuntime {
  const out: RuntimeBag = {
    ...bag,
    React: parts.React,
    renderToString: parts.renderToString,
    TamaguiProvider: parts.TamaguiProvider,
  };
  for (const name of RUNTIME_COMPONENTS) out[name] = bag[name];
  return out as unknown as TestRuntime;
}

export function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    const voiceFixtures = (await import("../dist/voice/fixtures.js")) as Record<string, unknown>;
    const voiceModule = (await import("../dist/voice/index.js")) as Record<string, unknown>;
    const loadingScope = (await import("../dist/contexts/LoadingScope.js")) as Record<
      string,
      unknown
    >;
    const bag: RuntimeBag = { ...dist, ...loadingScope, ...voiceFixtures, ...voiceModule };
    return toTestRuntime(bag, { React, renderToString, TamaguiProvider });
  })();
  return runtimePromise;
}

export async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true });
}

// Bones are the elements carrying the styled component's name;
// count those (the TamaguiProvider adds its own aria-hidden
// config span to every SSR render).
export const hiddenBones = (html: string) =>
  (html.match(/name="SkeletonBone" aria-hidden="true"/g) ?? []).length;
// ---------------------------------------------------------------------------
// #278 Tranche 1 — list & card widgets: every converted composite
// takes the explicit `loading` prop, reads the internal
// LoadingScope (so a composite parent can skeletonize it without
// prop-drilling), renders skeletons with no real content while
// loading — its actions stay in place as inert skeletons
// (Buttons skeletonize themselves inside the scope — filled
// buttons as rectangles, ghost buttons as text bones, Stephen
// on #551) — and renders unchanged while not loading.
// The collection widget CheckboxSelectList renders
// exactly 3 dummy items while loading when their items are not
// known — and mirrors the known items' count when they are
// (Stephen on #579); MasonryGrid renders 24
// varied-height dummies so its loading state still reads as a
// masonry grid (Stephen on #551). CheckboxSelectList's centered
// spinner is gone.

// ---------------------------------------------------------------------------
// #278 Tranche 2 — data panels and the remaining data widgets:
// NutritionPanel, RatingsCard, RecipeIngredientsPanel,
// RecipeOverviewPanel, SecretRevealPanel, StepList,
// and TagList take the same explicit `loading` prop,
// read the internal LoadingScope, render skeletons mirroring
// their loaded layout (actions kept as inert skeleton Buttons
// inside the scope, hairlines transparent), show no real content
// while loading, and render unchanged while not loading.

// ---------------------------------------------------------------------------
// #278 Tranche 4 — pages: the centered-Spinner-while-loading
// pattern is deleted. A page in `loading` keeps its real frame
// (shell, headings, filters, frame actions) and renders its
// content regions as skeletons — dummy rows in the region's own
// row shape (exactly 3 where a list loads), actions kept as
// inert skeleton Buttons inside the loading scope, no real
// content while loading, non-loading rendering unchanged.
// DiscoverPage converts through RecipesPage's public variant
// (it delegates, #547). The two approved spinner survivors
// (Stephen approved the plan's survivor list, 2026-11-08) keep
// their Spinners: PayPage's external payment window and
// VerseSearchPage's inline search.

// Pages are the package's public surface (the internal dist
// carries widgets/views). Load the page modules individually,
// never the pages barrel: the barrel also pulls the pages that
// import react-native directly (BoundedList's FlatList), whose
// Flow-typed sources this harness cannot parse.
export let pagesPromise: Promise<Record<string, unknown>> | undefined;
export function loadPages() {
  pagesPromise ??= (async () => {
    const modules = await Promise.all([
      import("../dist/pages/eciperay/HomePage.js"),
      import("../dist/pages/eciperay/MealPlansPage.js"),
      import("../dist/pages/eciperay/MealsHubPage.js"),
      import("../dist/pages/eciperay/MealPlanDetailPage.js"),
      import("../dist/pages/eciperay/ShoppingListPage.js"),
      import("../dist/pages/eciperay/TagsPage.js"),
      import("../dist/pages/eciperay/RecipeDetailPage.js"),
    ]);
    return Object.assign({}, ...modules) as Record<string, unknown>;
  })();
  return pagesPromise;
}

// #278 Tranche 3 — views: the data-bearing views take the same
// explicit `loading` prop, read the internal LoadingScope,
// render skeletons mirroring their loaded layout (actions kept
// as inert skeleton Buttons inside the scope, hairlines
// transparent), show no real content while loading, and render
// unchanged while not loading. The three spinner views
// (RecipeCommentsView, SubscriptionView, and LazySlot's Suspense
// fallback) render skeletons instead of a Spinner.

