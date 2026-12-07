/* eslint-disable test-colocation/exact-base-name -- multi-module test: it pins the skeleton-loading treatment across the skeleton primitives, the LoadingScope context, and the loading states of many pages, so no single sibling module is its subject; it cannot move to the shared test/ directory either, because this repo's eslint config caps files under test/** at 300 lines (max-lines) and this file is over 1,200 counted lines */
import "../../test/registerSvgStub.js";
import "../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import test from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";
import { loadSsrCore, renderSsr } from "../../test/ssrRuntime.js";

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

const noop = () => {
  /* noop */
};
const root = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readFileSync(join(root, path), "utf8");
// Runtime imports are lazy (inside the SSR tests), following
// the pattern the file's runtime blocks have always used.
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
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();

    const voiceFixtures = (await import("../../dist/voice/fixtures.js")) as Record<string, unknown>;
    const voiceModule = (await import("../../dist/voice/index.js")) as Record<string, unknown>;
    const loadingScope = (await import("../../dist/contexts/LoadingScope.js")) as Record<
      string,
      unknown
    >;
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
      getDefaultSkeletonClockOpacity:
        bag.getDefaultSkeletonClockOpacity as TestRuntime["getDefaultSkeletonClockOpacity"],
      setDefaultSkeletonClockFrozen:
        bag.setDefaultSkeletonClockFrozen as TestRuntime["setDefaultSkeletonClockFrozen"],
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
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true });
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
});
void test("bones are hidden from assistive tech and filled with the theme border role", async () => {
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
void test("TextSkeleton lines occupy their size's line box, bone centered", async () => {
  const { TextSkeleton } = await loadRuntime();
  const md = await renderToHtml(<TextSkeleton lines={2} />);
  assert.equal(hiddenBones(md), 2, "a 2-line TextSkeleton renders exactly 2 bones");
  assert.ok(md.includes("height:18px"), "a default (md) line occupies the 18px line box");
  assert.ok(md.includes("height:12px"), "the md bone is 12px, centered in its box");
  const lg = await renderToHtml(<TextSkeleton size="lg" lines={1} />);
  assert.ok(lg.includes("height:21px"), "an lg line occupies the 21px line box");
  assert.ok(lg.includes("height:14px"), "the lg bone is 14px");
});
void test("primitive props are semantic geometry only — no styling props (built type surface)", () => {
  const box = read("dist/widgets/feedback/BoxSkeleton.d.ts");
  assert.match(box, /width\?: number \| `\$\{number\}%`/);
  assert.match(box, /height\?: number/);
  assert.doesNotMatch(box, /color|background|style|className/);
  const circle = read("dist/widgets/feedback/CircleSkeleton.d.ts");
  assert.match(circle, /size\?: number/);
  assert.doesNotMatch(circle, /color|background|style|className/);
  const text = read("dist/widgets/feedback/TextSkeleton.d.ts");
  assert.match(text, /lines\?: number/);
  assert.doesNotMatch(text, /color|background|style|className|width\?|fontSize/);
});
void test("the loading prop is `loading` everywhere — `isLoading` is gone from the built type surface", () => {
  // The normalization (#278) is a prop-name contract: it is
  // pinned on the built .d.ts surface (a built-artifact read),
  // where every public/internal prop shape is declared.
  const typeFiles: string[] = [];
  const distRoot = join(root, "dist");
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, entry.name);
      // Stale legacy trees with no src counterpart (see the
      // header's #1010 pin-form note): dist/components/ is
      // the pre-widgets/views layout, and the flat files
      // directly under dist/pages/ are the pre-subdirectory
      // page layout (current pages live in dist/pages/
      // eciperay|memorize|shared/; dist/pages/index.d.ts is
      // the current pages barrel and stays in scope).
      if (entry.isDirectory() && p === join(distRoot, "components")) continue;
      if (
        entry.isFile() &&
        dir === join(distRoot, "pages") &&
        entry.name !== "index.d.ts" &&
        entry.name.endsWith(".d.ts")
      ) {
        continue;
      }
      if (entry.isDirectory()) walk(p);
      else if (entry.name.endsWith(".d.ts")) typeFiles.push(p);
    }
  };
  walk(distRoot);
  assert.ok(typeFiles.length > 50, "the scan must cover the built type surface");
  for (const file of typeFiles) {
    assert.ok(
      !readFileSync(file, "utf8").includes("isLoading"),
      `${file} still names a prop isLoading — the normalization renames it to loading`,
    );
  }
  // Spot-pin the renamed surfaces, plain and qualified.
  assert.match(read("dist/widgets/form/CheckboxSelectList.d.ts"), /\bloading\?: boolean/);
  assert.match(read("dist/views/eciperay/AccessTokensPanel.d.ts"), /\bloading\?: boolean/);
  assert.match(read("dist/pages/eciperay/RecipesPage.d.ts"), /\bloadingOwn\?: boolean/);
  assert.match(read("dist/pages/eciperay/RecipesPage.d.ts"), /\bloadingDiscovery\?: boolean/);
  assert.match(read("dist/pages/eciperay/RecipeFormPage.d.ts"), /\bloadingTags\?: boolean/);
  assert.match(
    read("dist/views/eciperay/RecipeIngredientsPanel.d.ts"),
    /\bloadingSubstitutions\?: boolean/,
  );
  assert.match(read("dist/pages/eciperay/RecipeDetailPage.d.ts"), /\bloading\?: boolean/);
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
void test("T1: a ghost Button inside a LoadingScope renders a text bone, no filled box", async () => {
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
  };
  const loading = await renderToHtml(<RecipeOverviewPanel {...overviewProps} loading={true} />);
  assert.equal(
    hiddenBones(loading),
    6,
    "hero + title + badge + 2 description + 1 metadata pill (no tag row since #974)",
  );
  assert.ok(!loading.includes("Secret Recipe Title"), "a loading overview shows no title");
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

// #278 Tranche 3 — views: the data-bearing views take the same
// explicit `loading` prop, read the internal LoadingScope,
// render skeletons mirroring their loaded layout (actions kept
// as inert skeleton Buttons inside the scope, hairlines
// transparent), show no real content while loading, and render
// unchanged while not loading. The three spinner views
// (RecipeCommentsView, SubscriptionView, and LazySlot's Suspense
// fallback) render skeletons instead of a Spinner.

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
