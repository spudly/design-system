/**
 * Contract test for RatingsCard (spudly/design-system#119,
 * recipes-detail tranche): the ratings card extracted from
 * RecipeDetailPage's engagement stack.
 *
 * The pins hold the app adapter's semantics the page carried:
 * pressing the viewer's current star clears the rating (null),
 * a pending rating disables the input itself (and a handler-less
 * card renders it read-only), stale ratings show their hints,
 * and a null community rating renders the "No community
 * ratings yet" line.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, "../../..", "src", "widgets", "data", "RatingsCard.tsx"), "utf8");
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
void test("RatingsCard is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.RatingsCard,
    "function",
    "RatingsCard must be exported from the internal components barrel",
  );
});
void test("the viewer's star input keeps the adapter's clear-on-repress and pending semantics", () => {
  assert.match(
    code,
    /onChange\(value === star \? null : star\)/,
    "pressing the current star clears the rating",
  );
  // The non-interactive states are the input's own props, so
  // the semantics reach the star controls (a pointerEvents
  // wrapper would leave them focusable and announced enabled).
  assert.match(
    code,
    /readOnly=\{onChange === undefined\}/,
    "a card without a change handler renders the input read-only",
  );
  assert.match(code, /disabled=\{isPending\}/, "a pending rating disables the input itself");
  assert.ok(!code.includes("pointerEvents"), "no pointerEvents wrapper around the input");
});

// Runtime (SSR) pins for #316 at the card surface: a pending
// rating's stars are out of the tab order and announced disabled;
// a handler-less (read-only) card renders no star controls at all.
type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = {
  React: unknown;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  VoiceProvider: TestComponent;
  fixtureVoice: unknown;
  RatingsCard: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React: unknown = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const { TamaguiProvider }: Record<string, unknown> = await import("tamagui");
    const dist: Record<string, unknown> = await loadInternalDist();
    const voiceFixtures: Record<string, unknown> = await import("../../../dist/voice/fixtures.js") as Record<string, unknown>;
    const voiceModule: Record<string, unknown> = await import("../../../dist/voice/index.js") as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      VoiceProvider: voiceModule.VoiceProvider as TestComponent,
      fixtureVoice: voiceFixtures.fixtureVoice,
      RatingsCard: dist.RatingsCard as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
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
const noop = () => null;
const community = {
  stars: "★★★★☆",
  label: "4.6 (9)",
};
void test("SSR: a pending card's stars are unfocusable and announced disabled (#316)", async () => {
  const { RatingsCard } = await loadRuntime();
  const html = await renderToHtml(
    <RatingsCard
      ratings={{
        community,
        viewer: {
          value: 4,
          isPending: true,
        },
      }}
      onViewerRatingChange={noop}
    />,
  );
  const tags = html.match(/<[a-z]+[^>]*aria-label="Rate [^>]*>/g) ?? [];
  assert.equal(tags.length, 5, "five viewer star controls render");
  for (const tag of tags) {
    assert.ok(tag.includes('aria-disabled="true"'), `disabled is announced: ${tag}`);
    assert.ok(!tag.includes('aria-disabled="false"'), `no contradictory announcement: ${tag}`);
    assert.ok(tag.includes('tabindex="-1"'), `out of the tab order: ${tag}`);
  }
  // The pending dim is exactly ONE 0.5, carried by the rating
  // group itself. Derive the group's opacity utility class from
  // its own tag (the class name differs between render setups),
  // then count the elements carrying that exact class: a second
  // dimmed element (a wrapper around the group, or the stars
  // themselves) would compound the rendered opacity to 0.25
  // while sharing the same single CSS rule, so the rule count
  // alone cannot pin this — the element count does.
  const groupTag = (html.match(/<[a-z]+[^>]*role="radiogroup"[^>]*>/) ?? [])[0] ?? "";
  const opacityClass = (groupTag.match(/_o-[a-z0-9]+/) ?? [])[0];
  assert.ok(opacityClass, "the pending rating group carries an opacity utility class");
  const dimmedTags =
    html.match(new RegExp(`<[a-z]+[^>]*class="[^"]*${opacityClass}[^"]*"[^>]*>`, "g")) ?? [];
  assert.equal(dimmedTags.length, 1, "pending dims exactly one element (no stacked 0.5s)");
});
void test("SSR: a read-only card renders no focusable star controls (#316)", async () => {
  const { RatingsCard } = await loadRuntime();
  const html = await renderToHtml(
    <RatingsCard
      ratings={{
        community,
        viewer: {
          value: 4,
        },
      }}
    />,
  );
  assert.equal(
    (html.match(/aria-label="Rate /g) ?? []).length,
    0,
    "no radio star controls in the read-only card",
  );
  assert.ok(html.includes('aria-label="Rated 4 out of 5 stars"'), "the static display is named");
});
void test("stale ratings and the empty community state render their copy", () => {
  assert.match(
    code,
    /voice\.ratingsCard\.staleCommunityRatingHint/,
    "the stale community hint comes from the voice object (#539)",
  );
  assert.match(
    code,
    /voice\.ratingsCard\.staleViewerRatingHint/,
    "the stale viewer hint comes from the voice object (#539)",
  );
  assert.match(
    code,
    /voice\.ratingsCard\.noCommunityRatingsLabel/,
    "the empty community copy comes from the voice object (#539)",
  );
  assert.match(code, /<Card variant="muted">/, "the card renders in the muted card treatment");
});
