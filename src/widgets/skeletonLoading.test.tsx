import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { register } from "node:module";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import test from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";

// MealPlanDetailPage imports react-native (useWindowDimensions,
// #941), whose Flow-typed source plain Node cannot parse;
// redirect the bare specifier to an inert stub before the page
// modules are imported, mirroring the BoundedList page tests.
// The stub reports a wide viewport, so the page takes its week
// view; the loading tests render the skeleton branch either way.
const reactNativeStubUrl =
  "data:text/javascript,export%20function%20FlatList%28%29%7Breturn%20null%3B%7D%0Aexport%20function%20View%28%29%7Breturn%20null%3B%7D%0Aexport%20function%20useWindowDimensions%28%29%7Breturn%20%7Bwidth%3A1280%2Cheight%3A800%2Cscale%3A2%2CfontScale%3A2%7D%3B%7D%0A";
// eslint-disable-next-line @typescript-eslint/no-deprecated -- node:module register() loads external/data-URL loader hooks before test imports; registerHooks() cannot register hook modules by URL
register(
  `data:text/javascript,${
    encodeURIComponent(
      `export async function resolve(specifier, context, nextResolve) {\n` +
        `  if (specifier === "react-native") return { shortCircuit: true, url: ${JSON.stringify(reactNativeStubUrl)} };\n` +
        `  return nextResolve(specifier, context);\n` +
        `}`,
    )}`,
);

// #278 Phase 2: the skeleton loading system — BoxSkeleton /
// CircleSkeleton / TextSkeleton primitives on the shared
// SkeletonClock, the internal LoadingScope, and Stephen's
// normalization amendment (the loading prop is `loading`
// everywhere; `isLoading` no longer exists in the package).

const noop = () => { /* noop */ };
const root = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readFileSync(join(root, path), "utf8");
const readCode = (path: string) =>
  read(path)
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, {
    withFileTypes: true,
  })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(path);
    else if (
      (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) &&
      !entry.name.endsWith(".test.ts") &&
      !entry.name.endsWith(".test.tsx")
    )
      yield path;
  }
}

// Runtime imports are lazy (inside the SSR tests) so the
// source-scan tests still run and report when the build output is
// missing or broken.
type TestComponent = (props: Record<string, unknown>) => ReactNode;

type TestRuntime = {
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

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as Record<string, unknown>;
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const renderToString = serverModule.renderToString as (element: ReactNode) => string;
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const voiceFixtures = (await import("../../dist/voice/fixtures.js")) as Record<string, unknown>;
    const voiceModule = (await import("../../dist/voice/index.js")) as Record<string, unknown>;
    const loadingScope = (await import("../../dist/contexts/LoadingScope.js")) as Record<string, unknown>;
    const bag: Record<string, unknown> = {
      ...dist,
      ...loadingScope,
      ...voiceFixtures,
      ...voiceModule,
    };
    return {
      ...bag,
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: bag.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: bag.baseTheme,
      VoiceProvider: bag.VoiceProvider as TestComponent,
      fixtureVoice: bag.fixtureVoice,
      getDefaultSkeletonClockOpacity: bag.getDefaultSkeletonClockOpacity as TestRuntime["getDefaultSkeletonClockOpacity"],
      setDefaultSkeletonClockFrozen: bag.setDefaultSkeletonClockFrozen as TestRuntime["setDefaultSkeletonClockFrozen"],
      useLoadingScope: bag.useLoadingScope as TestRuntime["useLoadingScope"],
      AccessTokensPanel: bag.AccessTokensPanel as TestComponent,
      BoxSkeleton: bag.BoxSkeleton as TestComponent,
      Button: bag.Button as TestComponent,
      CandidateList: bag.CandidateList as TestComponent,
      Card: bag.Card as TestComponent,
      CardRow: bag.CardRow as TestComponent,
      CheckboxSelectList: bag.CheckboxSelectList as TestComponent,
      CircleSkeleton: bag.CircleSkeleton as TestComponent,
      CommentItem: bag.CommentItem as TestComponent,
      DiscoveryCard: bag.DiscoveryCard as TestComponent,
      ListItem: bag.ListItem as TestComponent,
      LoadingScope: bag.LoadingScope as TestComponent,
      LogEntryCard: bag.LogEntryCard as TestComponent,
      MasonryGrid: bag.MasonryGrid as TestComponent,
      NutritionGoalsForm: bag.NutritionGoalsForm as TestComponent,
      NutritionPanel: bag.NutritionPanel as TestComponent,
      PreviewCard: bag.PreviewCard as TestComponent,
      RatingsCard: bag.RatingsCard as TestComponent,
      RecipeCommentsView: bag.RecipeCommentsView as TestComponent,
      RecipeIngredientsPanel: bag.RecipeIngredientsPanel as TestComponent,
      RecipeOverviewPanel: bag.RecipeOverviewPanel as TestComponent,
      SecretRevealPanel: bag.SecretRevealPanel as TestComponent,
      SectionCard: bag.SectionCard as TestComponent,
      SkeletonClock: bag.SkeletonClock as TestComponent,
      StepList: bag.StepList as TestComponent,
      SubscriptionView: bag.SubscriptionView as TestComponent,
      TagList: bag.TagList as TestComponent,
      TextSkeleton: bag.TextSkeleton as TestComponent,
      TokenRow: bag.TokenRow as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode) {
  const {
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
  } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  return renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <VoiceProvider voice={fixtureVoice}>{element}</VoiceProvider>
    </TamaguiProvider>,
  );
}

// Bones are the elements carrying the styled component's name;
// count those (the TamaguiProvider adds its own aria-hidden
// config span to every SSR render).
const hiddenBones = (html: string) =>
  (html.match(/name="SkeletonBone" aria-hidden="true"/g) ?? []).length;
void test("the skeleton primitives and the clock are exported from the internal components barrel", async () => {
  const { BoxSkeleton, CircleSkeleton, TextSkeleton, SkeletonClock } = await loadRuntime();
  for (const [name, value] of Object.entries({
    BoxSkeleton,
    CircleSkeleton,
    TextSkeleton,
    SkeletonClock,
  })) {
    assert.equal(typeof value, "function", `${name} must be exported from the components barrel`);
  }
});
void test("LoadingScope and the clock internals stay off every export surface", async () => {
  // Not on the internal surface the other tests load…
  const internalDist: Record<string, unknown> = await loadInternalDist();
  assert.equal(internalDist.LoadingScope, undefined, "LoadingScope is internal — composites only");
  assert.equal(internalDist.useLoadingScope, undefined, "useLoadingScope is internal");
  assert.equal(internalDist.useSkeletonOpacity, undefined, "the clock's reader hook is internal");
  assert.equal(internalDist.SkeletonBone, undefined, "SkeletonBone is an internal building block");
  // …and not on the public surface either: the package root's
  // type entry (dist/index.d.ts, the pages barrel) names none of
  // them — the runtime root is not Node-importable (#298), so the
  // public check scans its declarations.
  const publicTypes = read("dist/index.d.ts");
  for (const name of ["LoadingScope", "useLoadingScope", "useSkeletonOpacity", "SkeletonBone"]) {
    assert.ok(!publicTypes.includes(name), `${name} must not appear in the public type surface`);
  }
  assert.ok(
    !read("src/widgets/index.ts").includes("LoadingScope"),
    "the components barrel must not export LoadingScope",
  );
});
void test("every bone pulses on the one shared clock — primitives own no loop", () => {
  for (const name of ["BoxSkeleton", "CircleSkeleton", "TextSkeleton"]) {
    const code = readCode(`src/widgets/feedback/${name}.tsx`);
    assert.match(
      code,
      /from "\.\/SkeletonClock\.js"/,
      `${name} must build on the shared clock's bone`,
    );
    assert.doesNotMatch(
      code,
      /requestAnimationFrame|Animated|setInterval/,
      `${name} must not run its own animation loop`,
    );
  }
  const clock = readCode("src/widgets/feedback/SkeletonClock.tsx");
  assert.match(clock, /requestAnimationFrame/, "the clock is the one place a frame loop lives");
  assert.match(
    clock,
    /Date\.now\(\) % CYCLE_MS|now % CYCLE_MS/,
    "the phase derives from absolute time, so staggered mounts stay in sync",
  );
  assert.match(
    clock,
    /addEventListener\("change", \(event\) => \{\s+defaultReducedMotion = event\.matches;/,
    "the provider-less default store live-tracks the reduced-motion preference",
  );
});
void test("bones are hidden from assistive tech and filled with the theme border role", async () => {
  const clock = readCode("src/widgets/feedback/SkeletonClock.tsx");
  assert.match(
    clock,
    /platformAccessibilityProps\(\{ accessibilityElementsHidden: true \}\)/,
    "bones hide via the shared accessibility translator",
  );
  assert.match(clock, /theme\.borderColor/, "the fill is the active theme's border role");
  const { TextSkeleton, BoxSkeleton, CircleSkeleton } = await loadRuntime();
  const textHtml = await renderToHtml(<TextSkeleton lines={3} />);
  assert.equal(hiddenBones(textHtml), 3, "a 3-line TextSkeleton renders exactly 3 hidden bones");
  const boxHtml = await renderToHtml(<BoxSkeleton width={120} height={80} />);
  assert.equal(hiddenBones(boxHtml), 1, "a BoxSkeleton renders exactly 1 hidden bone");
  const circleHtml = await renderToHtml(<CircleSkeleton size={48} />);
  assert.equal(hiddenBones(circleHtml), 1, "a CircleSkeleton renders exactly 1 hidden bone");
});
void test("TextSkeleton tolerates non-finite line counts", async () => {
  const { TextSkeleton } = await loadRuntime();
  const nanHtml = await renderToHtml(<TextSkeleton lines={Number.NaN} />);
  assert.equal(hiddenBones(nanHtml), 1, "a NaN line count falls back to exactly 1 bone");
  const infHtml = await renderToHtml(<TextSkeleton lines={Number.POSITIVE_INFINITY} />);
  assert.equal(hiddenBones(infHtml), 1, "an infinite line count falls back to exactly 1 bone");
});
void test("a frozen clock renders static, deterministic output", async () => {
  const { SkeletonClock, TextSkeleton, CircleSkeleton } = await loadRuntime();
  const composition = () => (
    <SkeletonClock frozen={true}>
      <CircleSkeleton size={40} />
      <TextSkeleton lines={2} />
    </SkeletonClock>
  );
  const first = await renderToHtml(composition());
  const second = await renderToHtml(composition());
  assert.equal(first, second, "frozen renders must be byte-identical across renders");
  assert.match(first, /opacity:\s*0\.72/, "the frozen pulse sits at the static mid-opacity");
});
void test("freezing the shared default clock pins provider-less bones at 0.72 (#648)", async () => {
  const { BoxSkeleton, setDefaultSkeletonClockFrozen, getDefaultSkeletonClockOpacity } =
    await loadRuntime();
  assert.equal(
    typeof setDefaultSkeletonClockFrozen,
    "function",
    "the capture harness freezes provider-less bones through the shared default clock",
  );
  setDefaultSkeletonClockFrozen(true);
  const realDateNow = Date.now;
  let resumedOpacity = Number.NaN;
  try {
    // Server rendering always reads the pinned server snapshot
    // (getServerOpacity), so SSR can only prove the snapshot is
    // deterministic — the live freeze is probed through the
    // store's client opacity below (CodeRabbit on PR #662).
    const first = await renderToHtml(<BoxSkeleton width={120} height={80} />);
    const second = await renderToHtml(<BoxSkeleton width={120} height={80} />);
    assert.equal(first, second, "default-clock frozen renders must be byte-identical");
    assert.match(first, /opacity:\s*0\.72/, "provider-less bones sit at the frozen opacity");
    assert.equal(
      getDefaultSkeletonClockOpacity(),
      0.72,
      "the live default clock is pinned at the frozen opacity while frozen",
    );
  } finally {
    // Control the clock instead of waiting for a real-time phase
    // (CodeRabbit on PR #662): pin Date.now at an exact cycle
    // boundary so unfreezing samples phase 0 — the pulse minimum,
    // far from the frozen 0.72 — deterministically, even if the
    // worker pauses between unfreezing and the assertion.
    Date.now = () => 1_200_000;
    try {
      setDefaultSkeletonClockFrozen(false);
      resumedOpacity = getDefaultSkeletonClockOpacity();
    } finally {
      Date.now = realDateNow;
    }
  }
  assert.ok(
    resumedOpacity < 0.6,
    `unfreezing resumes the pulse instead of leaving bones pinned (got ${resumedOpacity})`,
  );
});
void test("LoadingScope carries the loading flag to internal consumers only", async () => {
  const { LoadingScope, useLoadingScope } = await loadRuntime();
  const Probe = () => <span>{useLoadingScope() ? "loading" : "idle"}</span>;
  const active = await renderToHtml(
    <LoadingScope active={true}>
      <Probe />
    </LoadingScope>,
  );
  assert.match(active, />loading</, "inside an active scope the consumer sees the loading state");
  const idle = await renderToHtml(<Probe />);
  assert.match(idle, />idle</, "outside any scope the consumer sees the idle state");
  // The override form (Stephen on #551): a caller's own loading
  // prop passed to the hook wins even outside any scope, so call
  // sites never repeat `loading || scopedLoading` themselves.
  const OverrideProbe = () => <span>{useLoadingScope(true) ? "loading" : "idle"}</span>;
  const overridden = await renderToHtml(<OverrideProbe />);
  assert.match(
    overridden,
    />loading</,
    "the override prop alone puts the consumer in loading state",
  );
});
void test("LoadingScope lives in src/contexts — widgets import it from there", () => {
  assert.ok(
    existsSync(join(root, "src/contexts/LoadingScope.tsx")),
    "the loading-state context's home is src/contexts/LoadingScope.tsx (Stephen on #551)",
  );
  assert.ok(
    !existsSync(join(root, "src/widgets/LoadingScope.tsx")),
    "the context no longer lives in src/widgets",
  );
  for (const name of ["actions/Button", "layout/Card", "layout/CardRow"]) {
    assert.match(
      read(`src/widgets/${name}.tsx`),
      /from "(?:\.\.\/)+contexts\/LoadingScope\.js"/,
      `${name} must import the scope from src/contexts`,
    );
  }
});
void test("TextSkeleton lines occupy their size's line box, bone centered", async () => {
  // Source pins: the size prop, the line-box table (md is the
  // default: 18 box, 12 bone; 3xl: 34 box, 24 bone), and the
  // centered wrapper — no flat 12px bone row, no inter-line gap.
  const source = readCode("src/widgets/feedback/TextSkeleton.tsx");
  assert.match(source, /size\?: TextSkeletonSize/, "TextSkeleton takes a size prop");
  assert.match(source, /md: \{ lineBox: 18, bone: 12 \}/, "the md line box is 18, its bone 12");
  assert.match(source, /"3xl": \{ lineBox: 34, bone: 24 \}/, "the 3xl line box is 34, its bone 24");
  assert.match(
    source,
    /<View key=\{index\} height=\{lineBox\} justifyContent="center">/,
    "each line renders inside a View of its line-box height, bone vertically centered",
  );
  assert.doesNotMatch(source, /gap=/, "line boxes stack with no inter-line gap");
  const { TextSkeleton } = await loadRuntime();
  const md = await renderToHtml(<TextSkeleton lines={2} />);
  assert.equal(hiddenBones(md), 2, "a 2-line TextSkeleton renders exactly 2 bones");
  assert.ok(md.includes("height:18px"), "a default (md) line occupies the 18px line box");
  assert.ok(md.includes("height:12px"), "the md bone is 12px, centered in its box");
  const lg = await renderToHtml(<TextSkeleton size="lg" lines={1} />);
  assert.ok(lg.includes("height:21px"), "an lg line occupies the 21px line box");
  assert.ok(lg.includes("height:14px"), "the lg bone is 14px");
});
void test("primitive props are semantic geometry only — no styling props", () => {
  const box = read("src/widgets/feedback/BoxSkeleton.tsx");
  assert.match(box, /export type BoxSkeletonProps = \{/);
  assert.match(box, /width\?: number \| `\$\{number\}%`/);
  assert.match(box, /height\?: number/);
  assert.doesNotMatch(box, /color|background|style|className|borderRadius\?/);
  const circle = read("src/widgets/feedback/CircleSkeleton.tsx");
  assert.match(circle, /export type CircleSkeletonProps = \{/);
  assert.match(circle, /size\?: number/);
  assert.doesNotMatch(circle, /color|background|style|className/);
  const text = read("src/widgets/feedback/TextSkeleton.tsx");
  assert.match(text, /export type TextSkeletonProps = \{/);
  assert.match(text, /lines\?: number/);
  assert.doesNotMatch(text, /color|background|style|className|width\?|fontSize/);
});
void test("the loading prop is `loading` everywhere — `isLoading` is gone from src", () => {
  for (const path of sourceFiles(join(root, "src"))) {
    const code = readFileSync(path, "utf8")
      .replaceAll(/\/\*[\s\S]*?\*\//g, "")
      .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
    assert.ok(
      !code.includes("isLoading"),
      `${path} still names a prop isLoading — the normalization renames it to loading`,
    );
  }
  // Spot-pin the renamed surfaces, plain and qualified.
  assert.match(read("src/widgets/form/CheckboxSelectList.tsx"), /\bloading\?: boolean/);
  assert.match(read("src/views/eciperay/AccessTokensPanel.tsx"), /\bloading\?: boolean/);
  // RecipesPage's loading props are the qualified forms since
  // #415 (one per section of the unified page): loading +
  // qualifier, never isLoading.
  assert.match(read("src/pages/eciperay/RecipesPage.tsx"), /\bloadingOwn\?: boolean/);
  assert.match(read("src/pages/eciperay/RecipesPage.tsx"), /\bloadingDiscovery\?: boolean/);
  assert.match(read("src/pages/eciperay/RecipeFormPage.tsx"), /\bloadingTags\?: boolean/);
  assert.match(
    read("src/views/eciperay/RecipeIngredientsPanel.tsx"),
    /\bloadingSubstitutions\?: boolean/,
  );
  assert.match(
    read("src/pages/eciperay/RecipeDetailPage.tsx"),
    /\bloadingSubstitutions\?: boolean/,
  );
  assert.match(read("src/pages/eciperay/RecipeDetailPage.tsx"), /\bloading\?: boolean/);
});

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

// Widgets live in per-category directories under src/widgets
// since #710 (form was the first, the rest followed category by
// category); views live in per-host-app directories under
// src/views. Probe the category/host directories before falling
// back to the flat path.
const WIDGET_CATEGORY_DIRS = [
  "actions",
  "content",
  "data",
  "feedback",
  "form",
  "layout",
  "overlays",
] as const;
const widgetPath = (name: string) => {
  for (const cat of WIDGET_CATEGORY_DIRS) {
    if (existsSync(join(root, "src", "widgets", cat, `${name}.tsx`)))
      return `src/widgets/${cat}/${name}.tsx`;
  }
  return `src/widgets/${name}.tsx`;
};
const viewPath = (name: string) => {
  for (const host of ["eciperay", "memorize", "shared"] as const) {
    if (existsSync(join(root, "src", "views", host, `${name}.tsx`)))
      return `src/views/${host}/${name}.tsx`;
  }
  return `src/views/${name}.tsx`;
};
const anyPath = (name: string) => {
  const w = widgetPath(name);
  if (existsSync(join(root, w))) return w;
  return viewPath(name);
};

const T1_SCOPE_WIDGETS = [
  "CardRow",
  "ListItem",
  "DiscoveryCard",
  "PreviewCard",
  "CommentItem",
  "LogEntryCard",
  "TokenRow",
  "MasonryGrid",
  "CheckboxSelectList",
] as const;
void test("T1: every converted list/card widget declares `loading` and reads the LoadingScope", () => {
  for (const name of T1_SCOPE_WIDGETS) {
    const code = readCode(anyPath(name));
    assert.match(code, /\bloading\?: boolean/, `${name} must declare the explicit loading prop`);
    assert.match(code, /useLoadingScope/, `${name} must read the internal LoadingScope`);
    assert.match(
      code,
      /TextSkeleton|BoxSkeleton|SkeletonBone/,
      `${name} must render skeletons (directly, or via a skeletonized child)`,
    );
  }
  // The shells: Card provides the scope (it has no scope to read);
  // SectionCard carries the flag through CardProps.
  const card = readCode("src/widgets/layout/Card.tsx");
  assert.match(card, /\bloading\?: boolean/, "Card must declare the loading prop");
  assert.match(card, /LoadingScope/, "Card must provide the LoadingScope while loading");
  const sectionCard = readCode("src/widgets/content/SectionCard.tsx");
  assert.match(sectionCard, /loading/, "SectionCard must handle the loading flag");
  assert.match(sectionCard, /TextSkeleton/, "SectionCard must skeletonize its title");
});
void test("T1: CheckboxSelectList's centered spinner is gone", () => {
  const code = readCode("src/widgets/form/CheckboxSelectList.tsx");
  assert.doesNotMatch(code, /Spinner/, "the loading list renders skeleton rows, not a spinner");
  assert.match(code, /LOADING_ROW_KEYS/, "the dummy rows come from a frozen constant");
});
void test("T1 SSR: loading rows and cards render skeletons, no real content, actions as skeletons", async () => {
  const { CardRow, ListItem, DiscoveryCard, CommentItem, LogEntryCard, TokenRow } =
    await loadRuntime();
  const cardRow = await renderToHtml(
    <CardRow
      title="Secret Plan"
      subtitle="4 entries"
      onPress={noop}
      actionLabel="Delete"
      onActionPress={noop}
      loading={true}
    />,
  );
  assert.equal(hiddenBones(cardRow), 3, "a loading CardRow renders title + 2-line subtitle bones");
  assert.ok(!cardRow.includes("Secret Plan"), "a loading CardRow shows no real title");
  assert.ok(
    cardRow.includes("Delete"),
    "a loading CardRow keeps its action, as an inert rectangle skeleton",
  );
  assert.match(cardRow, /aria-busy/, "a loading CardRow marks its region busy");
  const listRow = await renderToHtml(
    <ListItem title="Secret Stew" subtitle="Serves 6" onPress={noop} loading={true} />,
  );
  assert.equal(hiddenBones(listRow), 2, "a loading ListItem renders title+subtitle bones");
  assert.ok(!listRow.includes("Secret Stew"), "a loading ListItem shows no real title");
  const discovery = await renderToHtml(
    <DiscoveryCard title="Secret Soup" subtitle="By Maria" href="/recipe/secret" loading={true} />,
  );
  assert.equal(
    hiddenBones(discovery),
    3,
    "a loading DiscoveryCard renders thumbnail + 2 text bones",
  );
  assert.ok(!discovery.includes("Secret Soup"), "a loading DiscoveryCard shows no real title");
  assert.ok(!discovery.includes("/recipe/secret"), "a loading DiscoveryCard renders no link");
  const comment = await renderToHtml(
    <CommentItem
      authorName="Secret Author"
      body="Secret body text"
      canEdit={true}
      canDelete={true}
      onDelete={noop}
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(comment),
    4,
    "a loading CommentItem renders author + 1 body bone + its 2 ghost action bones",
  );
  assert.ok(!comment.includes("Secret Author"), "a loading CommentItem shows no author");
  assert.ok(!comment.includes("Secret body text"), "a loading CommentItem shows no body");
  // Its actions are ghost Buttons: inside the scope they
  // skeletonize as TEXT — one bone per label, the label text
  // itself gone (Stephen on #551) — not as filled rectangles.
  assert.ok(
    !comment.includes(">Edit<") && !comment.includes(">Delete<"),
    "a loading CommentItem's ghost actions render as text bones, not labels",
  );
  const logEntry = await renderToHtml(
    <LogEntryCard
      dateLabel="Oct 12, 2026"
      starRating={4}
      notes="Secret notes"
      onDeletePress={noop}
      deleteAccessibilityLabel="Delete entry"
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(logEntry),
    3,
    "a loading LogEntryCard renders date + rating + notes bones (its structured header)",
  );
  assert.ok(!logEntry.includes("Secret notes"), "a loading LogEntryCard shows no notes");
  assert.ok(!logEntry.includes("Oct 12, 2026"), "a loading LogEntryCard shows no date");
  assert.ok(
    logEntry.includes("Delete"),
    "a loading LogEntryCard keeps its delete action, as an inert rectangle skeleton",
  );
  const tokenRow = await renderToHtml(
    <TokenRow
      name="Secret Token"
      prefix="eci_pat_secret"
      metaLabel="Created Oct 2, 2026"
      onRevoke={noop}
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(tokenRow),
    3,
    "a loading TokenRow renders name (sm) + prefix (xs) + meta (xs) bones",
  );
  assert.ok(!tokenRow.includes("Secret Token"), "a loading TokenRow shows no token name");
  assert.ok(
    tokenRow.includes("Revoke"),
    "a loading TokenRow keeps its revoke action, as an inert rectangle skeleton",
  );
});
void test("T1 SSR: loading PreviewCard and the collections render their dummy items", async () => {
  const { PreviewCard, CheckboxSelectList, MasonryGrid, Button } = await loadRuntime();
  const preview = await renderToHtml(
    <PreviewCard
      title="Your recipe"
      loading={true}
      actions=<Button onPress={noop}>ConfirmAction</Button>
    >
      <span>SecretPreviewBody</span>
    </PreviewCard>,
  );
  assert.equal(hiddenBones(preview), 4, "a loading PreviewCard renders title + 3 body bones");
  assert.ok(!preview.includes("SecretPreviewBody"), "a loading PreviewCard shows no content");
  assert.ok(
    preview.includes("ConfirmAction"),
    "a loading PreviewCard keeps its actions, as inert rectangle skeletons",
  );
  const selectList = await renderToHtml(
    <CheckboxSelectList
      items={[
        {
          id: "a",
          label: "AlphaItem",
        },
        {
          id: "b",
          label: "BetaItem",
        },
      ]}
      selectedIds={[]}
      onToggle={noop}
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(selectList),
    4,
    "a loading CheckboxSelectList renders one row per known item (2 rows x 2 bones)",
  );
  assert.ok(!selectList.includes("AlphaItem"), "a loading CheckboxSelectList shows no real items");
  const unknownSelectList = await renderToHtml(
    <CheckboxSelectList items={[]} selectedIds={[]} onToggle={noop} loading={true} />,
  );
  assert.equal(
    hiddenBones(unknownSelectList),
    6,
    "a loading CheckboxSelectList with no known items renders 3 dummy rows x 2 bones",
  );
  let renderCalls = 0;
  const grid = await renderToHtml(
    <MasonryGrid
      items={[
        {
          id: "x",
        },
        {
          id: "y",
        },
      ]}
      renderItem={() => {
        renderCalls += 1;
        return <span>GridItemBody</span>;
      }}
      loading={true}
    />,
  );
  assert.equal(hiddenBones(grid), 24, "a loading MasonryGrid renders 24 varied-height dummy items");
  assert.equal(renderCalls, 0, "a loading MasonryGrid never calls renderItem with dummy data");
  assert.ok(!grid.includes("GridItemBody"), "a loading MasonryGrid shows no real items");
});
void test("T1: a Button inside a LoadingScope renders the rectangle-skeleton treatment", async () => {
  // Source pins: the scope drives the fill (the theme's border
  // role, SkeletonBone's fill), the press handler is dropped,
  // and the disabled skeleton state withholds the link href.
  const button = readCode("src/widgets/actions/Button.tsx");
  assert.match(button, /const scopedLoading = useLoadingScope\(\)/, "Button reads the scope");
  assert.match(
    button,
    /backgroundColor: "\$borderColor", borderColor: "\$borderColor"/,
    "the skeleton frame and its border take the bone fill",
  );
  assert.match(
    button,
    /onPress=\{scopedLoading \? undefined : onPress\}/,
    "a skeleton button carries no press handler",
  );
  assert.match(
    button,
    /const effectiveDisabled = disabled \|\| scopedLoading/,
    "a skeleton button renders disabled (which withholds the link form's href)",
  );
  assert.match(
    button,
    /accessibilityElementsHidden: scopedLoading \? true : accessibilityElementsHidden/,
    "a skeleton button is hidden from assistive tech",
  );
  const { Button, LoadingScope } = await loadRuntime();
  const scoped = await renderToHtml(
    <LoadingScope active={true}>
      <Button onPress={noop}>ScopedAction</Button>
    </LoadingScope>,
  );
  assert.ok(scoped.includes("ScopedAction"), "the skeleton button keeps its label (its size)");
  assert.match(scoped, /aria-hidden="true"/, "the skeleton button is hidden from assistive tech");
  assert.match(scoped, /aria-disabled="true"/, "the skeleton button renders disabled");
  const scopedLink = await renderToHtml(
    <LoadingScope active={true}>
      <Button href="/secret-destination">ScopedLink</Button>
    </LoadingScope>,
  );
  assert.ok(scopedLink.includes("ScopedLink"), "the skeleton link keeps its label");
  assert.ok(
    !scopedLink.includes("/secret-destination"),
    "the skeleton link's href is withheld — it cannot be followed",
  );
  const plain = await renderToHtml(<Button onPress={noop}>PlainAction</Button>);
  assert.ok(plain.includes("PlainAction"), "a Button outside any scope renders its label");
  assert.ok(
    !plain.includes('aria-disabled="true"'),
    "a Button outside any scope is not disabled by the scope",
  );
  const plainLink = await renderToHtml(<Button href="/visible-destination">PlainLink</Button>);
  assert.ok(
    plainLink.includes('href="/visible-destination"'),
    "a link Button outside any scope keeps its href",
  );
});
void test("T1: the MasonryGrid skeleton fills its columns and the ListItem skeleton hides its hairline", () => {
  const grid = readCode("src/widgets/layout/MasonryGrid.tsx");
  assert.match(
    grid,
    /<View key=\{`loading-\$\{itemIndex\}`\} width="100%">/,
    "a loading MasonryGrid item wrapper takes the column's full width",
  );
  const row = readCode("src/widgets/data/ListItem.tsx");
  assert.match(
    row,
    /borderBottomColor="transparent"/,
    "a loading ListItem's hairline renders transparent",
  );
  assert.equal(
    (row.match(/borderBottomColor=\{tokens\.colors\.gray\.gray2\}/g) ?? []).length,
    1,
    "only the loaded ListItem keeps the visible gray hairline",
  );
});
void test("T1: structured skeletons mirror the loaded layout (CheckboxSelectList, LogEntryCard)", () => {
  // CheckboxSelectList: the box bone sits in the CheckboxField's
  // 44x44 touch-target slot, centered — the loaded field's visual
  // box is centered in its 44px target, so the skeleton's bone
  // starts after the slot, not at the row's left edge.
  const list = readCode("src/widgets/form/CheckboxSelectList.tsx");
  assert.match(
    list,
    /<View width=\{44\} height=\{44\} alignItems="center" justifyContent="center">/,
    "the checkbox bone sits in a 44x44 touch-target slot",
  );
  assert.match(list, /<BoxSkeleton width=\{24\} height=\{24\} \/>/, "the box bone is the 24dp box");
  assert.match(
    list,
    /<TextSkeleton size="md" lines=\{1\} \/>/,
    "the label bone is at the label's size (md)",
  );

  // LogEntryCard: the skeleton header mirrors the loaded header
  // row — a date bone (sm) in a 104-wide slot, and a 72x12 box
  // bone where the star rating sits.
  const entry = readCode("src/views/eciperay/LogEntryCard.tsx");
  assert.match(entry, /<Col width=\{104\}>/, "the date bone sits in a 104-wide slot");
  assert.match(
    entry,
    /<TextSkeleton size="sm" lines=\{1\} \/>/,
    "the date and notes bones are at the sm size",
  );
  assert.match(
    entry,
    /starRating \? <BoxSkeleton width=\{72\} height=\{12\} \/> : null/,
    "the rating bone renders only when a rating is set, at 72x12",
  );
});
void test("T1: a ghost Button inside a LoadingScope renders a text bone, no filled box", async () => {
  // Source pins: ghostness comes from the `ghost` prop or the
  // deprecated `ghost` variant; the skeleton frame stays
  // transparent and borderless; the label is replaced by a
  // SkeletonBone sized from the label.
  const button = readCode("src/widgets/actions/Button.tsx");
  assert.match(
    button,
    /const ghostSkeleton = scopedLoading && \(ghost \|\| variant === "ghost"\)/,
    "ghost skeletonization keys off the ghost prop or the ghost variant",
  );
  assert.match(
    button,
    /backgroundColor: "transparent", borderColor: "transparent", borderWidth: 0/,
    "the ghost skeleton frame has no filled background and no border",
  );
  assert.match(button, /ghostLabelBone/, "the ghost label is replaced by one text bone");
  assert.match(
    button,
    /from "\.\.\/feedback\/SkeletonClock\.js"/,
    "the ghost bone is the shared clock's bone",
  );
  const { Button, LoadingScope } = await loadRuntime();
  const scopedGhost = await renderToHtml(
    <LoadingScope active={true}>
      <Button ghost={true} size="sm" onPress={noop}>
        GhostAction
      </Button>
    </LoadingScope>,
  );
  assert.equal(hiddenBones(scopedGhost), 1, "a scoped ghost Button renders exactly 1 text bone");
  assert.ok(
    !scopedGhost.includes(">GhostAction<"),
    "the ghost skeleton shows no label text — the bone replaces it",
  );
  assert.match(
    scopedGhost,
    /aria-hidden="true"/,
    "the ghost skeleton is hidden from assistive tech",
  );
  const scopedGhostLink = await renderToHtml(
    <LoadingScope active={true}>
      <Button ghost={true} href="/ghost-destination">
        GhostLink
      </Button>
    </LoadingScope>,
  );
  assert.equal(hiddenBones(scopedGhostLink), 1, "a scoped ghost link renders exactly 1 text bone");
  assert.ok(
    !scopedGhostLink.includes("/ghost-destination"),
    "the ghost skeleton link's href is withheld",
  );

  // The deprecated variant spelling skeletonizes the same way.
  const scopedVariant = await renderToHtml(
    <LoadingScope active={true}>
      <Button variant="ghost" onPress={noop}>
        VariantGhost
      </Button>
    </LoadingScope>,
  );
  assert.equal(hiddenBones(scopedVariant), 1, "a scoped variant=ghost Button renders 1 text bone");
  assert.ok(!scopedVariant.includes(">VariantGhost<"), "the variant ghost shows no label text");

  // Outside a scope a ghost Button is unchanged: label, no bone.
  const plainGhost = await renderToHtml(
    <Button ghost={true} onPress={noop}>
      PlainGhost
    </Button>,
  );
  assert.equal(hiddenBones(plainGhost), 0, "an unscoped ghost Button renders no bones");
  assert.ok(plainGhost.includes("PlainGhost"), "an unscoped ghost Button renders its label");
});
void test("T1 SSR: shells propagate loading through LoadingScope; non-loading is unchanged", async () => {
  const { Card, SectionCard, CardRow, CheckboxSelectList, Button } = await loadRuntime();

  // The Card shell's scope skeletonizes a nested row that was
  // never handed a loading prop — no prop-drilling past the shell.
  const card = await renderToHtml(
    <Card loading={true}>
      <CardRow title="Scoped Row Title" onPress={noop} />
    </Card>,
  );
  assert.equal(hiddenBones(card), 1, "a Card in loading scopes its nested row into skeletons");
  assert.ok(!card.includes("Scoped Row Title"), "the scoped row shows no real title");
  const section = await renderToHtml(
    <SectionCard title="Scoped Section Title" loading={true}>
      <CardRow title="Section Row Title" onPress={noop} />
    </SectionCard>,
  );
  assert.equal(hiddenBones(section), 2, "a loading SectionCard renders title + scoped row bones");
  assert.ok(!section.includes("Scoped Section Title"), "the section title is skeletonized");
  assert.ok(!section.includes("Section Row Title"), "the section's row is skeletonized by scope");

  // Nested shells (CodeRabbit on #551): a plain Card or
  // SectionCard nested inside a loading Card must not reset the
  // scope — the section's title skeletonizes, its Button action
  // stays as a rectangle skeleton, and a row two shells deep
  // still skeletonizes.
  const nested = await renderToHtml(
    <Card loading={true}>
      <SectionCard
        title="Nested Section Title"
        action=<Button ghost={true} size="sm" onPress={noop}>
          NestedAction
        </Button>
      >
        <CardRow title="Nested Row Title" onPress={noop} />
      </SectionCard>
    </Card>,
  );
  assert.equal(
    hiddenBones(nested),
    3,
    "nested shells keep the scope: title + row bones + the ghost action's text bone",
  );
  assert.ok(!nested.includes("Nested Section Title"), "the nested section title is skeletonized");
  assert.ok(!nested.includes("Nested Row Title"), "the doubly nested row is skeletonized");
  // The section's action is a ghost Button: it stays in place,
  // skeletonized as TEXT (one bone, no label — Stephen on #551),
  // where a filled button would keep its label as a rectangle.
  assert.ok(
    !nested.includes("NestedAction"),
    "the nested section's ghost action renders as a text bone, not a label",
  );

  // The busy marking survives a caller's own accessibility
  // state (CodeRabbit on #551): a loading Card handed a disabled
  // state renders BOTH aria-disabled and aria-busy.
  const busyCard = await renderToHtml(
    <Card
      loading={true}
      accessibilityState={{
        disabled: true,
      }}
    >
      <CardRow title="Busy Row Title" onPress={noop} />
    </Card>,
  );
  assert.match(busyCard, /aria-busy="true"/, "a loading Card stays busy beside caller state");
  assert.match(busyCard, /aria-disabled="true"/, "the caller's disabled state is preserved");

  // Explicit ARIA wins over the RN state form for every field
  // except busy (CodeRabbit on #551, round 3): a loading Card
  // handed aria-disabled={false} beside a disabled accessibility
  // state renders aria-disabled="false" — and still renders busy.
  const ariaCard = await renderToHtml(
    <Card
      loading={true}
      aria-disabled={false}
      accessibilityState={{
        disabled: true,
      }}
    >
      <CardRow title="Aria Row Title" onPress={noop} />
    </Card>,
  );
  assert.match(ariaCard, /aria-busy="true"/, "busy is forced even beside explicit ARIA state");
  assert.match(
    ariaCard,
    /aria-disabled="false"/,
    "the caller's explicit aria-disabled wins over the state form",
  );
  const idleRow = await renderToHtml(
    <CardRow title="Visible Plan" subtitle="4 entries" onPress={noop} />,
  );
  assert.equal(hiddenBones(idleRow), 0, "a non-loading CardRow renders no bones");
  assert.ok(idleRow.includes("Visible Plan"), "a non-loading CardRow renders its title");
  const idleList = await renderToHtml(
    <CheckboxSelectList
      items={[
        {
          id: "a",
          label: "AlphaItem",
        },
      ]}
      selectedIds={[]}
      onToggle={noop}
    />,
  );
  assert.equal(hiddenBones(idleList), 0, "a non-loading CheckboxSelectList renders no bones");
  assert.ok(idleList.includes("AlphaItem"), "a non-loading CheckboxSelectList renders its items");
});

// ---------------------------------------------------------------------------
// #278 Tranche 2 — data panels and the remaining data widgets:
// NutritionPanel, RatingsCard, RecipeIngredientsPanel,
// RecipeOverviewPanel, SecretRevealPanel, StepList,
// and TagList take the same explicit `loading` prop,
// read the internal LoadingScope, render skeletons mirroring
// their loaded layout (actions kept as inert skeleton Buttons
// inside the scope, hairlines transparent), show no real content
// while loading, and render unchanged while not loading.

const T2_SCOPE_WIDGETS = [
  "StepList",
  "NutritionPanel",
  "RatingsCard",
  "RecipeIngredientsPanel",
  "RecipeOverviewPanel",
  "SecretRevealPanel",
  "TagList",
] as const;
void test("T2: every converted data widget declares `loading` and reads the LoadingScope", () => {
  for (const name of T2_SCOPE_WIDGETS) {
    const code = readCode(anyPath(name));
    assert.match(code, /\bloading\?: boolean/, `${name} must declare the explicit loading prop`);
    assert.match(code, /useLoadingScope/, `${name} must read the internal LoadingScope`);
    assert.match(
      code,
      /TextSkeleton|BoxSkeleton|SkeletonBone/,
      `${name} must render skeletons (directly, or via a skeletonized child)`,
    );
    assert.match(
      code,
      /from "(?:\.\.\/)+contexts\/LoadingScope\.js"/,
      `${name} must import the scope from src/contexts`,
    );
  }
});
void test("T2 SSR: loading NutritionPanel renders the ready layout's skeleton, no real values", async () => {
  const { NutritionPanel } = await loadRuntime();

  // The view-model's own loading state: header bone + the label
  // skeleton (title + serving + calories bones, exactly 3 dummy
  // rows x label/value bones, footnote bone) + disclaimer bone.
  const loading = await renderToHtml(
    <NutritionPanel
      nutrition={{
        state: "loading",
      }}
    />,
  );
  assert.equal(
    hiddenBones(loading),
    13,
    "a loading NutritionPanel renders header + label (title/serving/calories + %DV header + 3x2 rows + footnote) + disclaimer bones",
  );
  assert.ok(!loading.includes("Estimating nutrition"), "the plain loading line is gone");
  assert.match(loading, /aria-busy/, "a loading NutritionPanel marks its region busy");

  // The explicit prop over ready data mirrors the ready
  // nutrients' own count, and its Refresh action stays as a skeleton.
  const readyLoading = await renderToHtml(
    <NutritionPanel
      nutrition={{
        state: "ready",
        facts: {
          servingSizeLabel: "1 cup (240g)",
          caloriesLabel: "520",
          nutrients: [
            {
              kind: "totalFat",
              amountLabel: "16g",
              dailyValueLabel: "21%",
            },
            {
              kind: "protein",
              amountLabel: "42g",
              dailyValueLabel: "84%",
            },
          ],
        },
        disclaimer: "SecretDisclaimer",
        onRefreshPress: noop,
      }}
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(readyLoading),
    11,
    "a ready-but-loading NutritionPanel renders header + label (title/serving/calories + %DV header + 2x2 rows + footnote) + disclaimer bones",
  );
  assert.ok(
    !readyLoading.includes("16g") && !readyLoading.includes("42g"),
    "a loading NutritionPanel shows no real values",
  );
  assert.ok(
    !readyLoading.includes("SecretDisclaimer"),
    "a loading NutritionPanel shows no disclaimer",
  );
  assert.ok(
    readyLoading.includes("Refresh"),
    "a loading NutritionPanel keeps its Refresh action, as an inert rectangle skeleton",
  );
  const idle = await renderToHtml(
    <NutritionPanel
      nutrition={{
        state: "ready",
        facts: {
          servingSizeLabel: "1 cup (240g)",
          caloriesLabel: "520",
          nutrients: [
            {
              kind: "totalFat",
              amountLabel: "16g",
              dailyValueLabel: "21%",
            },
          ],
        },
        disclaimer: "Estimates vary.",
      }}
    />,
  );
  assert.equal(hiddenBones(idle), 0, "a non-loading NutritionPanel renders no bones");
  assert.ok(idle.includes("520"), "a non-loading NutritionPanel renders its label values");
});
void test("T2 SSR: loading RatingsCard and TagList render skeletons, no real content", async () => {
  const { RatingsCard, TagList } = await loadRuntime();
  const ratings = await renderToHtml(
    <RatingsCard
      ratings={{
        community: {
          stars: "★★★★☆",
          label: "4.6 (9)",
        },
        viewer: {
          value: 4,
        },
      }}
      onViewerRatingChange={noop}
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(ratings),
    9,
    "a loading RatingsCard renders eyebrow + star-line + label + eyebrow + 5 star bones",
  );
  assert.ok(!ratings.includes("4.6 (9)"), "a loading RatingsCard shows no community label");
  assert.ok(!ratings.includes("★"), "a loading RatingsCard shows no real stars");
  assert.ok(
    !ratings.includes('aria-label="Rate'),
    "a loading RatingsCard renders no live star controls",
  );
  assert.match(ratings, /aria-busy/, "a loading RatingsCard marks its region busy");
  const idleRatings = await renderToHtml(
    <RatingsCard
      ratings={{
        community: {
          stars: "★★★★☆",
          label: "4.6 (9)",
        },
        viewer: {
          value: 4,
        },
      }}
      onViewerRatingChange={noop}
    />,
  );
  assert.equal(hiddenBones(idleRatings), 0, "a non-loading RatingsCard renders no bones");
  assert.ok(idleRatings.includes("4.6 (9)"), "a non-loading RatingsCard renders its label");
  const tags = await renderToHtml(
    <TagList
      tags={[
        {
          id: "t1",
          name: "SecretTagOne",
          color: "red",
        },
        {
          id: "t2",
          name: "SecretTagTwo",
          color: "blue",
        },
      ]}
      loading={true}
    />,
  );
  assert.equal(hiddenBones(tags), 2, "a loading TagList renders one pill bone per tag");
  assert.ok(!tags.includes("SecretTagOne"), "a loading TagList shows no real tag names");
  assert.match(tags, /aria-busy/, "a loading TagList marks its region busy");
  const emptyTags = await renderToHtml(<TagList tags={[]} loading={true} />);
  assert.equal(
    hiddenBones(emptyTags),
    3,
    "a tag-less loading TagList renders exactly 3 dummy pills",
  );
  const idleTags = await renderToHtml(
    <TagList
      tags={[
        {
          id: "t1",
          name: "VisibleTag",
          color: "red",
        },
      ]}
    />,
  );
  assert.equal(hiddenBones(idleTags), 0, "a non-loading TagList renders no bones");
  assert.ok(idleTags.includes("VisibleTag"), "a non-loading TagList renders its tags");
});
void test("T2 SSR: loading SecretRevealPanel and StepList hide their content", async () => {
  const { SecretRevealPanel, StepList } = await loadRuntime();
  const secret = await renderToHtml(
    <SecretRevealPanel
      secret="fixture-hidden-value"
      onCopy={noop}
      onDismiss={noop}
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(secret),
    3,
    "a loading SecretRevealPanel renders title + hint + secret-box bones",
  );
  assert.ok(
    !secret.includes("fixture-hidden-value"),
    "a loading SecretRevealPanel never shows the secret",
  );
  assert.ok(secret.includes("Copy"), "its Copy action stays, as an inert rectangle skeleton");
  assert.ok(secret.includes("Dismiss"), "its Dismiss action stays, as an inert rectangle skeleton");
  assert.match(secret, /aria-busy/, "a loading SecretRevealPanel marks its region busy");
  const idleSecret = await renderToHtml(
    <SecretRevealPanel secret="fixture-shown-value" onCopy={noop} />,
  );
  assert.equal(hiddenBones(idleSecret), 0, "a non-loading SecretRevealPanel renders no bones");
  assert.ok(
    idleSecret.includes("fixture-shown-value"),
    "a non-loading SecretRevealPanel shows the secret",
  );
  const steps = [
    {
      id: "s1",
      label: "Step 1",
      body: "Secret first step body",
    },
    {
      id: "s2",
      label: "Step 2",
      body: "Secret second step body",
    },
  ];
  const instructions = await renderToHtml(<StepList steps={steps} loading={true} />);
  assert.equal(
    hiddenBones(instructions),
    6,
    "a loading StepList renders eyebrow + 2 body bones per step card",
  );
  assert.ok(
    !instructions.includes("Secret first step body"),
    "a loading StepList shows no step text",
  );
  assert.match(instructions, /aria-busy/, "a loading StepList marks its region busy");
  const idleSteps = await renderToHtml(<StepList steps={steps} />);
  assert.equal(hiddenBones(idleSteps), 0, "a non-loading StepList renders no bones");
  assert.ok(
    idleSteps.includes("Secret first step body"),
    "a non-loading StepList renders its steps",
  );
});
void test("T2 SSR: loading RecipeOverviewPanel mirrors its blocks; no real content", async () => {
  const { RecipeOverviewPanel } = await loadRuntime();
  const overviewProps = {
    imageUrl: "https://example.com/hero.jpg",
    title: "Secret Recipe Title",
    description: "A secret description.",
    statusTone: "success",
    statusLabel: "Perfected",
    servingsLabel: "4",
    prepTimeLabel: "15m",
    cookTimeLabel: "30m",
    tags: [
      {
        id: "dinner",
        name: "Dinner",
        color: "orange",
      },
      {
        id: "chicken",
        name: "Chicken",
        color: "indigo",
      },
      {
        id: "one-pan",
        name: "One pan",
        color: "teal",
      },
    ],
  };
  const loading = await renderToHtml(<RecipeOverviewPanel {...overviewProps} loading={true} />);
  assert.equal(
    hiddenBones(loading),
    9,
    "hero + title + badge + 2 description + 1 metadata pill + 3 tag bones",
  );
  assert.ok(!loading.includes("Secret Recipe Title"), "a loading overview shows no title");
  assert.ok(!loading.includes("Dinner"), "a loading overview shows no tag names");
  assert.match(loading, /aria-busy/, "a loading overview marks its region busy");
  const idle = await renderToHtml(<RecipeOverviewPanel {...overviewProps} />);
  assert.equal(hiddenBones(idle), 0, "a non-loading overview renders no bones");
  assert.ok(idle.includes("Secret Recipe Title"), "a non-loading overview renders its title");
});
void test("T2 SSR: loading RecipeIngredientsPanel skeletonizes controls and rows", async () => {
  const { RecipeIngredientsPanel } = await loadRuntime();
  const view = {
    servings: 4,
    onServingsChange: noop,
    scaleValue: "1",
    onScaleChange: noop,
    ingredients: [
      {
        id: "a",
        label: "Secret chicken",
      },
      {
        id: "b",
        label: "Secret cream",
        isOptional: true,
        isMissing: true,
      },
    ],
    onIngredientPress: noop,
    substitutions: [
      {
        ingredient: "Secret cream",
        suggestions: "Secret substitute",
      },
    ],
  };
  const loading = await renderToHtml(<RecipeIngredientsPanel ingredients={view} loading={true} />);
  assert.equal(
    hiddenBones(loading),
    10,
    "servings label/value + scale label + 2 rows (one with its optional-note bone) + hint + substitutions title/entry bones",
  );
  assert.ok(!loading.includes("Secret chicken"), "a loading panel shows no ingredient labels");
  assert.ok(!loading.includes("Secret substitute"), "a loading panel shows no substitution text");
  assert.ok(
    loading.includes("Custom"),
    "the scale selector's Custom action stays, as an inert rectangle skeleton",
  );
  assert.match(loading, /aria-busy/, "a loading RecipeIngredientsPanel marks its region busy");
  const idle = await renderToHtml(<RecipeIngredientsPanel ingredients={view} />);
  assert.equal(hiddenBones(idle), 0, "a non-loading RecipeIngredientsPanel renders no bones");
  assert.ok(idle.includes("Secret chicken"), "a non-loading panel renders its ingredients");
  assert.ok(idle.includes("Substitutions"), "a non-loading panel renders its substitutions");

  // The substitutions fetch state is a skeleton panel now, not a
  // plain "Finding substitutions…" line.
  const fetching = await renderToHtml(
    <RecipeIngredientsPanel
      ingredients={{
        ...view,
        substitutions: undefined,
        loadingSubstitutions: true,
      }}
    />,
  );
  assert.equal(
    hiddenBones(fetching),
    3,
    "the substitutions fetch renders the skeleton panel (title + one entry's bones)",
  );
  assert.ok(
    fetching.includes("Finding substitutions"),
    "the substitutions fetch announces a screen-reader progress status",
  );
  assert.match(fetching, /aria-busy/, "the fetching substitutions region is marked busy");
  assert.match(
    fetching,
    /role="status"/,
    "the substitutions status is a polite live region, not a visible line",
  );
  assert.ok(
    fetching.indexOf('role="status"') < fetching.indexOf("aria-busy"),
    "the substitutions status renders outside (before) the busy region so it is not deferred by aria-busy",
  );
});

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

const T4_CONVERTED_PAGES = [
  "HomePage",
  "MealPlansPage",
  "MealsHubPage",
  "MealPlanDetailPage",
  "ShoppingListPage",
  "TagsPage",
  "RecipeDetailPage",
  "RecipeFormPage",
  "RecipesPage",
] as const;
void test("T4: every converted page renders skeletons — no Spinner remains in its code", () => {
  for (const name of T4_CONVERTED_PAGES) {
    const code = readCode(`src/pages/eciperay/${name}.tsx`);
    assert.doesNotMatch(code, /Spinner/, `${name} must not render a Spinner (#278 tranche 4)`);
    assert.match(
      code,
      /LoadingScope|TextSkeleton|BoxSkeleton|TagList|CardRow|DiscoveryCard|LogEntryCard/,
      `${name} must render skeletons (directly, or via a skeletonized child)`,
    );
  }
  // The per-page skeleton compositions, pinned:
  assert.match(
    readCode("src/pages/eciperay/RecipeFormPage.tsx"),
    /<TagList tags=\{\[\]\} loading \/>/,
    "RecipeFormPage's tags fetch renders TagList's loading pills, not a spinner",
  );
  assert.match(
    readCode("src/pages/eciperay/RecipesPage.tsx"),
    /function LoadingOwnRows\(\)/,
    "RecipesPage's own section loads as MediaRow-shaped skeleton rows",
  );
  assert.match(
    readCode("src/pages/eciperay/RecipesPage.tsx"),
    /function LoadingDiscoveryRows\(/,
    "RecipesPage's discovery/public sections load as skeleton DiscoveryCards",
  );
  const detail = readCode("src/pages/eciperay/RecipeDetailPage.tsx");
  assert.match(
    detail,
    /LOADING_COOK_LOG_KEYS\.map/,
    "RecipeDetailPage's cook history loads as dummy LogEntryCards",
  );
  assert.match(
    detail,
    /state === "loading"[\s\S]*?<Toolbar>[\s\S]*?<\/Toolbar>[\s\S]*?<ScrollRegion>/,
    "RecipeDetailPage's loading state keeps the pinned toolbar's skeleton above its scroll region, mirroring the ready chrome",
  );
});
void test("T4: the approved spinner survivors keep their Spinners", () => {
  assert.match(
    readCode("src/pages/eciperay/PayPage.tsx"),
    /<Spinner label=\{voice\.payPage\.openingLabel\} \/>/,
    "PayPage's wait is an external secure-payment window — no page content shape to skeletonize (approved survivor)",
  );
  assert.match(
    readCode("src/pages/memorize/VerseSearchPage.tsx"),
    /\{isSearching \? <Spinner label="Loading" \/> : null\}/,
    "VerseSearchPage's inline search keeps its spinner — the field and existing results stay live (approved survivor)",
  );
});

// Pages are the package's public surface (the internal dist
// carries widgets/views). Load the page modules individually,
// never the pages barrel: the barrel also pulls the pages that
// import react-native directly (BoundedList's FlatList), whose
// Flow-typed sources this harness cannot parse.
let pagesPromise: Promise<Record<string, unknown>> | undefined;
function loadPages() {
  pagesPromise ??= (async () => {
    const modules = await Promise.all([
      import("../../dist/pages/eciperay/HomePage.js"),
      import("../../dist/pages/eciperay/MealPlansPage.js"),
      import("../../dist/pages/eciperay/MealsHubPage.js"),
      import("../../dist/pages/eciperay/MealPlanDetailPage.js"),
      import("../../dist/pages/eciperay/ShoppingListPage.js"),
      import("../../dist/pages/eciperay/TagsPage.js"),
      import("../../dist/pages/eciperay/RecipeDetailPage.js"),
    ]);
    return Object.assign({}, ...modules) as Record<string, unknown>;
  })();
  return pagesPromise;
}
void test("T4 SSR: loading MealPlansPage and HomePage render skeleton rows, frames intact", async () => {
  await loadRuntime();
  const { MealPlansPage, HomePage } = await loadPages();
  const plans = await renderToHtml(
    <MealPlansPage
      plans={[
        {
          id: "p1",
          href: "/plans/secret",
          title: "Secret Plan",
          subtitle: "Secret meta",
        },
      ]}
      loading={true}
      createHref="/plans/new"
      onPlanDelete={noop}
    />,
  );
  assert.equal(hiddenBones(plans), 9, "3 dummy CardRows x (title + 2-line subtitle) bones");
  assert.ok(!plans.includes("Secret Plan"), "a loading MealPlansPage shows no real plan titles");
  assert.ok(plans.includes("Meal plans"), "the page heading stays rendered while loading");
  assert.ok(plans.includes("New meal plan"), "the create action stays rendered while loading");
  assert.match(plans, /aria-busy/, "a loading MealPlansPage marks its list busy");
  const plansIdle = await renderToHtml(
    <MealPlansPage
      plans={[
        {
          id: "p1",
          href: "/plans/secret",
          title: "Secret Plan",
          subtitle: "Secret meta",
        },
      ]}
      loading={false}
      createHref="/plans/new"
      onPlanDelete={noop}
    />,
  );
  assert.equal(hiddenBones(plansIdle), 0, "a non-loading MealPlansPage renders no bones");
  assert.ok(plansIdle.includes("Secret Plan"), "a non-loading MealPlansPage renders its plans");
  const home = await renderToHtml(
    <HomePage
      title="Home"
      subtitle="Welcome back"
      browseLabel="Browse recipes"
      addLabel="Add a recipe"
      sharedWithMeLabel="Shared with me"
      recipesTitle="Recently viewed"
      emptyMessage="Nothing here yet"
      recipes={[
        {
          id: "r1",
          href: "/recipes/r1",
          title: "Recipe One",
        },
      ]}
      loading={true}
      browseHref="/recipes"
      addHref="/recipes/new"
      sharedWithMeHref="/shared-with-me"
    />,
  );
  assert.equal(hiddenBones(home), 6, "3 dummy rows x (title + subtitle) bones");
  assert.ok(home.includes("Browse recipes"), "the frame actions stay rendered while loading");
  assert.ok(home.includes("Recently viewed"), "the section heading stays rendered while loading");
});
void test("T4 SSR: loading MealsHubPage and ShoppingListPage render skeleton rows", async () => {
  await loadRuntime();
  const { MealsHubPage, ShoppingListPage } = await loadPages();
  const hub = await renderToHtml(
    <MealsHubPage
      activeTab="meals"
      onSelectTab={noop}
      meals={[
        {
          id: "m1",
          href: "/meals/secret",
          title: "Secret Meal",
          subtitle: "Secret meta",
        },
      ]}
      plans={[]}
      loading={true}
      createMealHref="/meals/new"
      createPlanHref="/plans/new"
      onDeleteMeal={noop}
      onDeletePlan={noop}
    />,
  );
  assert.equal(
    hiddenBones(hub),
    9,
    "3 dummy rows x (title + subtitle bones + the Delete ghost text bone)",
  );
  assert.ok(!hub.includes("Secret Meal"), "a loading MealsHubPage shows no real meal titles");
  assert.ok(hub.includes("New meal"), "the create action stays rendered while loading");
  const list = await renderToHtml(
    <ShoppingListPage
      lines={[
        {
          key: "l1",
          name: "Secret item",
          quantityLabel: "2 lb",
          isChecked: false,
        },
      ]}
      loading={true}
      onToggleLine={noop}
    />,
  );
  assert.equal(hiddenBones(list), 6, "3 dummy rows x (checkbox box + label) bones");
  assert.ok(!list.includes("Secret item"), "a loading ShoppingListPage shows no real lines");
  assert.ok(list.includes("Shopping list"), "the page title stays rendered while loading");
  const listIdle = await renderToHtml(
    <ShoppingListPage
      lines={[
        {
          key: "l1",
          name: "Secret item",
          quantityLabel: "2 lb",
          isChecked: false,
        },
      ]}
      loading={false}
      onToggleLine={noop}
    />,
  );
  assert.equal(hiddenBones(listIdle), 0, "a non-loading ShoppingListPage renders no bones");
  assert.ok(listIdle.includes("Secret item"), "a non-loading ShoppingListPage renders its lines");
});
void test("T4 SSR: loading TagsPage renders skeleton rows, the create form stays live", async () => {
  await loadRuntime();
  const { TagsPage } = await loadPages();
  const tags = await renderToHtml(
    <TagsPage
      tags={[
        {
          id: "t1",
          name: "SecretTag",
          color: "red",
        },
      ]}
      loading={true}
      name=""
      color="red"
      colorOptions={["red", "green"]}
      onNameChange={noop}
      onColorChange={noop}
      onCreate={noop}
      onDelete={noop}
      onStartEdit={noop}
    />,
  );
  assert.equal(
    hiddenBones(tags),
    9,
    "3 dummy rows x (badge pill bone + Edit and Delete ghost text bones)",
  );
  assert.ok(!tags.includes("SecretTag"), "a loading TagsPage shows no real tag names");
  assert.ok(tags.includes("Tag name"), "the create form stays rendered while loading");
  assert.ok(tags.includes("Tags"), "the page title stays rendered while loading");
});
void test("T4 SSR: the union pages' loading states render their skeleton compositions", async () => {
  await loadRuntime();
  const { MealPlanDetailPage, RecipeDetailPage } = await loadPages();
  const plan = await renderToHtml(<MealPlanDetailPage state="loading" />);
  assert.equal(
    hiddenBones(plan),
    15,
    "title (1) + meta (3) + goals card (title 1 + 3 lines) + entries card (title 1 + 3 rows x 2)",
  );
  assert.match(plan, /aria-busy/, "a loading MealPlanDetailPage marks its regions busy");
  assert.ok(plan.includes("Shopping list"), "the action row stays, as skeleton Buttons");
  const detail = await renderToHtml(<RecipeDetailPage state="loading" />);
  assert.equal(
    hiddenBones(detail),
    20,
    "skeleton toolbar (badge 1 + picker 1) + overview (hero 1 + title 1 + description 3 + metadata pill 1) + ingredients (4) + instructions (2) + cook history (3) + nutrition (3)",
  );
  assert.ok(detail.includes("History"), "the section headings stay rendered while loading");
  assert.ok(detail.includes("Nutrition"), "the section headings stay rendered while loading");
});
void test("T4: RecipesPage's loading sections and footers render the skeleton rows", () => {
  // RecipesPage cannot be SSR'd in this harness — it imports
  // react-native through BoundedList, whose Flow-typed sources
  // the Node loader cannot parse (the same reason the page's
  // own contract tests are source scans) — so its wiring is
  // pinned here at the source level; the skeleton rows it
  // renders are the T1-verified DiscoveryCard loading state and
  // the MediaRow-shaped composition below.
  const code = readCode("src/pages/eciperay/RecipesPage.tsx");
  assert.match(code, /case "loadingOwn": \{\s*return <LoadingOwnRows \/>;\s*\}/);
  assert.match(code, /case "loadingOwnMore": \{\s*return <LoadingOwnRows \/>;\s*\}/);
  assert.match(
    code,
    /case "loadingDiscovery": \{\s*return <LoadingDiscoveryRows variant="section" \/>;\s*\}/,
  );
  assert.match(
    code,
    /publicLoading \? \(\s*<LoadingDiscoveryRows \/>\s*\)/,
    "the public web first load",
  );
  assert.match(
    code,
    /isFetchingNextPage \? <LoadingDiscoveryRows \/> : null/,
    "the public web footer",
  );
  assert.match(
    code,
    /isFetchingNextPage && !discoveryLoadMoreErrorMessage \? <LoadingOwnRows \/> : null/,
    "the signed-in web footer",
  );
  assert.match(
    code,
    /function LoadingOwnRows\(\) \{[\s\S]*?<LoadingMediaRow key=\{key\} \/>/,
    "the own skeleton rows render as LoadingMediaRows",
  );
  const mediaRow = readCode("src/widgets/feedback/LoadingMediaRow.tsx");
  assert.match(
    mediaRow,
    /<BoxSkeleton width=\{64\} height=\{64\} \/>/,
    "the own skeleton rows mirror MediaRow's 64dp thumbnail geometry",
  );
  assert.match(
    code,
    /function LoadingDiscoveryRows\([\s\S]*?<DiscoveryCard[\s\S]*?loading/,
    "the discovery skeleton rows are DiscoveryCards in their loading state",
  );
  assert.match(
    code,
    /const LOADING_ROW_KEYS = \["loading-1", "loading-2", "loading-3"\] as const;/,
    "exactly 3 dummy rows per loading section, from the frozen constant",
  );
});

// #278 Tranche 3 — views: the data-bearing views take the same
// explicit `loading` prop, read the internal LoadingScope,
// render skeletons mirroring their loaded layout (actions kept
// as inert skeleton Buttons inside the scope, hairlines
// transparent), show no real content while loading, and render
// unchanged while not loading. The three spinner views
// (RecipeCommentsView, SubscriptionView, and LazySlot's Suspense
// fallback) render skeletons instead of a Spinner.

const T3_PROP_VIEWS = [
  "AccessTokensPanel",
  "AccountDataView",
  "CandidateList",
  "CatalogHeader",
  "ChangedListBanner",
  "FeedbackPreferenceView",
  "LegalSection",
  "NutritionGoalsForm",
  "RecipeCommentsView",
  "RecipeExportPickerView",
  "RecipeImageView",
  "RecipeSharingView",
  "ScaledIngredientsView",
  "SubscriptionView",
  "TransferRecipesView",
] as const;
// #698 tranche 4: CandidateList, ChangedListBanner, and
// LegalSection moved to src/widgets (they own their styling);
// anyPath above resolves widgets and views alike.
void test("T3: every converted view declares `loading` and reads the LoadingScope", () => {
  for (const name of T3_PROP_VIEWS) {
    const code = readCode(anyPath(name));
    assert.match(code, /\bloading\?: boolean/, `${name} must declare the explicit loading prop`);
    assert.match(code, /useLoadingScope/, `${name} must read the internal LoadingScope`);
    assert.match(
      code,
      /from "(?:\.\.\/)+contexts\/LoadingScope\.js"/,
      `${name} must import the scope from src/contexts`,
    );
    assert.match(
      code,
      /TextSkeleton|BoxSkeleton|CircleSkeleton|TokenRow|CommentItem|CheckboxSelectList|SectionMutedText|OverlayTextPanel/,
      `${name} must render skeletons (directly, or via a skeletonized child)`,
    );
  }
});
void test("T3: the spinner views' spinners are gone; LazySlot's fallback is a skeleton", () => {
  for (const name of ["RecipeCommentsView", "SubscriptionView", "LazySlot"]) {
    const code = readCode(viewPath(name));
    assert.doesNotMatch(code, /Spinner/, `${name} must not render a content-loading spinner`);
  }
  const lazySlot = readCode("src/views/shared/LazySlot.tsx");
  assert.match(lazySlot, /BoxSkeleton/, "LazySlot's fallback renders box skeletons");
  assert.match(lazySlot, /TextSkeleton/, "LazySlot's fallback renders text skeletons");
  const tokensPanel = readCode("src/views/eciperay/AccessTokensPanel.tsx");
  assert.doesNotMatch(
    tokensPanel,
    /Loading tokens/,
    "AccessTokensPanel's plain loading line is gone — the list skeletonizes",
  );
});
void test("T3 SSR: loading RecipeCommentsView renders comment skeletons, no real content", async () => {
  const { RecipeCommentsView } = await loadRuntime();
  const loading = await renderToHtml(<RecipeCommentsView comments={[]} loading={true} />);
  assert.equal(hiddenBones(loading), 6, "3 dummy CommentItems x (author bone + 1 body-line bone)");
  assert.ok(!loading.includes("No comments yet"), "the empty state does not show while loading");
  assert.match(loading, /aria-busy/, "a loading RecipeCommentsView marks its region busy");
  const idle = await renderToHtml(
    <RecipeCommentsView
      comments={[
        {
          id: "c1",
          authorName: "Jamie",
          body: "Loved the crust",
        },
      ]}
    />,
  );
  assert.equal(hiddenBones(idle), 0, "a non-loading RecipeCommentsView renders no bones");
  assert.ok(idle.includes("Loved the crust"), "a non-loading view renders its comments");
});
void test("T3 SSR: loading SubscriptionView and AccessTokensPanel hide their real content", async () => {
  const { SubscriptionView, AccessTokensPanel } = await loadRuntime();
  const subscription = await renderToHtml(
    <SubscriptionView
      planLabel="Secret Plus plan"
      statusText="Secret status line"
      onManage={noop}
      onRefresh={noop}
      portalUrl="https://example.com/portal"
      loading={true}
    />,
  );
  assert.ok(hiddenBones(subscription) > 0, "a loading SubscriptionView renders bones");
  assert.ok(!subscription.includes("Secret Plus plan"), "no real plan label while loading");
  assert.ok(!subscription.includes("Secret status line"), "no real status text while loading");
  assert.ok(!subscription.includes("Loading subscription"), "the spinner's loading line is gone");
  assert.match(subscription, /aria-busy/, "a loading SubscriptionView marks its region busy");
  const tokens = await renderToHtml(
    <AccessTokensPanel
      tokens={[]}
      tokenName=""
      onTokenNameChange={noop}
      onCreate={noop}
      createdSecret={null}
      onDismissSecret={noop}
      onRevoke={noop}
      loading={true}
    />,
  );
  assert.ok(
    hiddenBones(tokens) >= 9,
    "a loading AccessTokensPanel renders 3 dummy token rows' bones",
  );
  assert.ok(!tokens.includes("No tokens yet"), "the empty state does not show while loading");
  assert.match(tokens, /aria-busy/, "a loading AccessTokensPanel marks its region busy");
});
void test("T3 SSR: loading CandidateList and NutritionGoalsForm render skeletons", async () => {
  const { CandidateList, NutritionGoalsForm } = await loadRuntime();
  const candidates = await renderToHtml(
    <CandidateList
      title="Ready to activate"
      candidates={[
        {
          id: "v2",
          label: "Secret version two",
        },
        {
          id: "v3",
          label: "Secret version three",
        },
      ]}
      onActivatePress={noop}
      loading={true}
    />,
  );
  assert.ok(hiddenBones(candidates) > 0, "a loading CandidateList renders bones");
  assert.ok(
    !candidates.includes("Secret version two"),
    "a loading CandidateList shows no real labels",
  );
  assert.match(candidates, /aria-busy/, "a loading CandidateList marks its region busy");
  const goals = await renderToHtml(
    <NutritionGoalsForm
      goals={{
        caloriesMin: 1800,
        caloriesMax: 2000,
        proteinGMin: 110,
        proteinGMax: 120,
        carbsGMin: null,
        carbsGMax: null,
        fatGMin: null,
        fatGMax: null,
        satietyScoreMin: null,
        satietyScoreMax: null,
      }}
      onChange={noop}
      onSave={noop}
      loading={true}
    />,
  );
  assert.ok(hiddenBones(goals) > 0, "a loading NutritionGoalsForm renders bones");
  // Standalone-token match: the raw substring "2000" also occurs inside
  // Tamagui's generated class hashes in the SSR CSS (e.g. _b-2023200006,
  // the hash for the #799 indigo tag shade #4338ca), which is not a goal value.
  assert.ok(
    !/(?<![-\d])2000(?!\d)/.test(goals),
    "a loading NutritionGoalsForm shows no real goal values",
  );
  assert.match(goals, /aria-busy/, "a loading NutritionGoalsForm marks its region busy");
});
void test("T5 survivor audit: only the approved survivor files render a Spinner", () => {
  // #278 tranche 5: content loading is skeletons. The only non-story
  // sources that may render a Spinner are the three survivor waits
  // Stephen approved in the 2026-11-08 plan — PayPage's external
  // payment window, and the two inline search-in-flight indicators
  // (AutocompletePicker, VerseSearchPage). Spinner's own file and
  // stories are exempt (stories demonstrate the widget itself, and
  // Center's story uses it as arbitrary example content).
  const allowed = new Set([
    "src/pages/eciperay/PayPage.tsx",
    "src/pages/memorize/VerseSearchPage.tsx",
    "src/widgets/form/AutocompletePicker.tsx",
  ]);
  const rendering = [];
  for (const file of sourceFiles(join(root, "src"))) {
    const rel = file.slice(root.length).replace(/^\//, "");
    if (rel.endsWith(".stories.tsx") || rel === "src/widgets/feedback/Spinner.tsx") continue;
    if (readCode(rel).includes("<Spinner")) rendering.push(rel);
  }
  assert.deepEqual(
    [...rendering].sort(),
    [...allowed].sort(),
    "a Spinner rendered outside the approved survivor files is a #278 regression — " +
      "give the surface a skeleton loading state instead; a survivor that stops " +
      "rendering one must leave this list in the same change",
  );
});
