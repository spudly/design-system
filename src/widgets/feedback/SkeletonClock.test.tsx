/** Per-module tests split from skeletonLoading.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

void test("the skeleton primitives and the clock are exported from the internal components barrel", async () => {
  const { loadRuntime } = skeletonLoading;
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

void test("bones are hidden from assistive tech and filled with the theme border role", async () => {
  const { loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { TextSkeleton, BoxSkeleton, CircleSkeleton } = await loadRuntime();
  const textHtml = await renderToHtml(<TextSkeleton lines={3} />);
  assert.equal(hiddenBones(textHtml), 3, "a 3-line TextSkeleton renders exactly 3 hidden bones");
  const boxHtml = await renderToHtml(<BoxSkeleton width={120} height={80} />);
  assert.equal(hiddenBones(boxHtml), 1, "a BoxSkeleton renders exactly 1 hidden bone");
  const circleHtml = await renderToHtml(<CircleSkeleton size={48} />);
  assert.equal(hiddenBones(circleHtml), 1, "a CircleSkeleton renders exactly 1 hidden bone");
});

void test("a frozen clock renders static, deterministic output", async () => {
  const { loadRuntime, renderToHtml } = skeletonLoading;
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
  const { loadRuntime, renderToHtml } = skeletonLoading;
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

void test("primitive props are semantic geometry only — no styling props (built type surface)", () => {
  const { read } = skeletonLoading;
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
  const { root, read } = skeletonLoading;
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

void test("T1 SSR: loading rows and cards render skeletons, no real content, actions as skeletons", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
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
