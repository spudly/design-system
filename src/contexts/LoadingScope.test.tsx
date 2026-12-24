/** Per-module tests split from skeletonLoading.test.tsx (#1103). */
import "../../test/registerSvgStub.js";
import "../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../test/internalDist.js";
import * as skeletonLoading from "../../test/skeletonLoadingShared.js";

void test("the clock internals stay off every export surface; the scope itself is a root exception", async () => {
  const { read } = skeletonLoading;
  // Not on the internal surface the other tests load…
  const internalDist: Record<string, unknown> = await loadInternalDist();
  assert.equal(internalDist.LoadingScope, undefined, "LoadingScope is not in the internal dist merge");
  assert.equal(internalDist.useLoadingScope, undefined, "useLoadingScope is not in the internal dist merge");
  assert.equal(internalDist.useSkeletonOpacity, undefined, "the clock's reader hook is internal");
  assert.equal(internalDist.SkeletonBone, undefined, "SkeletonBone is an internal building block");
  // The clock internals stay off the public surface too, but the
  // scope itself joined it as a named exception in the
  // #1162/#1164 host-inlining tranche: pages wrap their loading
  // regions in it, so an inlined host copy composes it from the
  // package. Since #1258 the surface was the contexts subpath;
  // since #1270 it is the per-context LoadingScope subpath, and
  // the public check scans its built declarations.
  const publicTypes = read("dist/contexts/LoadingScope.d.ts");
  for (const name of ["useSkeletonOpacity", "SkeletonBone"]) {
    assert.ok(!publicTypes.includes(name), `${name} must not appear in the public type surface`);
  }
  for (const name of ["LoadingScope", "useLoadingScope"]) {
    assert.ok(publicTypes.includes(name), `${name} must appear in the public type surface`);
  }
});

void test("LoadingScope carries the loading flag to internal consumers only", async () => {
  const { loadRuntime, renderToHtml } = skeletonLoading;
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

void test("T1 SSR: shells propagate loading through LoadingScope; non-loading is unchanged", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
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
