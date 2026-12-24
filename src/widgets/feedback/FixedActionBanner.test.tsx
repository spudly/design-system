/**
 * Contract test for spudly/design-system#405: FixedActionBanner
 * pinned with `position: "absolute"` (inherited from ActionBar), so
 * on web it pinned to its nearest positioned ancestor and scrolled
 * with the document — a consent bar could scroll out of view. The
 * component it replaced in eciperay rendered `position: "fixed"`
 * with the viewport as its containing block.
 *
 * The contract now:
 * 1. The pinning styles live inside ActionBar's own styled
 *    definition, in its `pinning` variant: the "viewport" mode
 *    carries the platform-conditional position
 *    `{ default: "absolute", web: "fixed" }` (viewport-fixed on web,
 *    absolute on native — native has no viewport/document split;
 *    absolute edge-pinning inside the full-screen container is
 *    correct there) plus the web-only viewport cap
 *    (`maxHeight: "100%"`) and internal scroll (`overflow: "auto"`).
 *    FixedActionBanner selects that mode through the semantic
 *    `pinning="viewport"` prop and passes NO style props — DS
 *    components own their styles; styling props never cross a
 *    component boundary, not even between DS components.
 * 2. ActionBar's own styled base keeps `position: "absolute"` and
 *    `pinning` defaults to "container", which adds no styles — a
 *    plain ActionBar still pins to its screen container, not the
 *    viewport, and carries neither the cap nor the scroll.
 * 3. Runtime (SSR, against the built output): the banner root's
 *    position class carries both rules with `fixed` LAST (same
 *    specificity, so source order decides — fixed wins on web),
 *    while a plain ActionBar root's position class carries only
 *    `absolute` rules.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both). The source scan strips comments first, like
 * the other contract tests here, so prose cannot satisfy or trip
 * the patterns.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const banner = readCode("src/widgets/feedback/FixedActionBanner.tsx");
const actionBar = readCode("src/widgets/actions/ActionBar.tsx");
void test("FixedActionBanner selects viewport pinning and passes no style props (#405)", () => {
  assert.match(
    banner,
    /pinning = "viewport"/,
    "FixedActionBanner must default to ActionBar's viewport pinning (#405); callers may override it through the pinning prop (#903 flow mode)",
  );
  assert.match(
    banner,
    /pinning=\{pinning\}/,
    "FixedActionBanner must pass its pinning prop through to ActionBar",
  );
  for (const styleProp of ["position=", "maxHeight=", "overflow="]) {
    assert.ok(
      !banner.includes(styleProp),
      `FixedActionBanner must not pass the ${styleProp} style prop — ActionBar owns its styles`,
    );
  }
});
void test("ActionBar owns the viewport pinning styles in its pinning computation (#405)", () => {
  // #746 (Option B): the styled pinning variant is computed in
  // code — the same platform-conditional values, selected by
  // the pinning prop behind the isViewport flag.
  assert.match(
    actionBar,
    /isViewport \? \{ default: "absolute", web: "fixed" \} : "absolute"/,
    "ActionBar's viewport pinning must carry the platform-conditional position (fixed on web, absolute on native)",
  );
  assert.match(
    actionBar,
    /isFlow \? "relative"/,
    "ActionBar's flow pinning (#903) must render in normal document flow (position relative, no edge insets)",
  );
  assert.match(
    actionBar,
    /maxHeight: \{ web: "100%" \}/,
    "ActionBar's viewport pinning must cap the web bar at the viewport height (100% of the fixed containing block)",
  );
  assert.match(
    actionBar,
    /overflow: \{ web: "auto" \}/,
    "ActionBar's viewport pinning must let an over-height web bar scroll internally so its content stays reachable",
  );
  assert.ok(
    actionBar.indexOf('const isViewport = pinning === "viewport"') <
      actionBar.indexOf('web: "fixed"'),
    "the pinning styles must be selected by ActionBar's pinning computation, not applied unconditionally",
  );
});
void test("ActionBar's base stays absolute and pinning defaults to container (#405)", () => {
  assert.match(
    actionBar,
    /: "absolute"/,
    "ActionBar's base must keep absolute positioning for plain (non-banner) use",
  );
  assert.match(
    actionBar,
    /\.\.\.\(isViewport \? \{ maxHeight:/,
    "container pinning must add no styles over the absolute base (the viewport extras ride the isViewport spread)",
  );
  assert.match(
    actionBar,
    /pinning = "container"/,
    "pinning must default to container so a plain ActionBar keeps its existing contract",
  );
});
type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = {
  React: typeof import("react");
  renderToString: (element: import("react").ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  VoiceProvider: TestComponent;
  fixtureVoice: Record<string, Record<string, unknown>>;
  FixedActionBanner: TestComponent;
  ActionBar: TestComponent;
  Text: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    // #298: the package root is pages-only; the internal surface
    // is loaded from its dist modules directly (this .mjs test is
    // not part of the compiled test suite, so it cannot use the
    // test/internalDist.ts helper the .ts tests share).
    const dist: Record<string, unknown> = {
      ...((await import("../../../dist/tokens/tokens.js")) as Record<string, unknown>),
      ...((await import("../../../dist/themes/base.js")) as Record<string, unknown>),
      ...((await import("../../../dist/themes/eciperay.js")) as Record<string, unknown>),
      ...((await import("../../../dist/themes/memorize.js")) as Record<string, unknown>),
      ...((await import("../../../dist/tamagui.config.js")) as Record<string, unknown>),
      ...((await import("../../../dist/widgets/feedback/FixedActionBanner.js")) as Record<
        string,
        unknown
      >),
      ...((await import("../../../dist/widgets/actions/ActionBar.js")) as Record<string, unknown>),
      ...((await import("../../../dist/widgets/data/Text.js")) as Record<string, unknown>),
    };
    const voiceFixtures = (await import("../../../dist/voice/fixtures.js")) as Record<
      string,
      unknown
    >;
    const voiceModule = (await import("../../../dist/voice/Voice.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      VoiceProvider: voiceModule.VoiceProvider as TestComponent,
      fixtureVoice: voiceFixtures.fixtureVoice as Runtime["fixtureVoice"],
      FixedActionBanner: dist.FixedActionBanner as TestComponent,
      ActionBar: dist.ActionBar as TestComponent,
      Text: dist.Text as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderSsr(element: import("react").ReactNode): Promise<string> {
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

// The values of one CSS property for the classes on the rendered
// ActionBar root element, collected in STYLESHEET order (the order
// the rules appear in the rendered document), because the cascade —
// not the class attribute's order — decides which of two
// same-specificity rules wins. Tamagui emits one class per value; a
// platform-conditional value emits both rules under one class, and
// the later rule in the stylesheet wins.
function rootCssValues(html: string, property: string): string[] {
  const match = /<div name="ActionBar" class="([^"]*)"/.exec(html);
  assert.ok(match, "expected a rendered ActionBar root element");
  const rootClasses = new Set(match[1].split(/\s+/));
  const values: string[] = [];
  for (const rule of html.matchAll(/\.([_a-zA-Z0-9-]+)\{([^}]*)\}/g)) {
    if (!rootClasses.has(rule[1])) continue;
    const declaration = rule[2].match(new RegExp(String.raw`${property}\s*:\s*([^;}]+)`));
    if (declaration) values.push(declaration[1]);
  }
  return values;
}
function rootPositionRules(html: string): string[] {
  return rootCssValues(html, "position");
}
void test("SSR: the banner root's effective web position is fixed (#405)", async () => {
  const { FixedActionBanner } = await loadRuntime();
  const html = await renderSsr(
    <FixedActionBanner
      message="We use cookies."
      primaryAction={{
        label: "Accept",
        onPress: () => "accept",
      }}
    />,
  );
  const rules = rootPositionRules(html);
  assert.ok(rules.includes("fixed"), `expected a position:fixed rule, got: ${rules.join(", ")}`);
  assert.equal(
    rules.at(-1),
    "fixed",
    `the fixed rule must come last so it wins the cascade, got: ${rules.join(", ")}`,
  );
});
void test("SSR: the banner root caps height at the viewport and scrolls on web (#405)", async () => {
  const { FixedActionBanner } = await loadRuntime();
  const html = await renderSsr(
    <FixedActionBanner
      message="We use cookies."
      primaryAction={{
        label: "Accept",
        onPress: () => "accept",
      }}
    />,
  );
  assert.equal(
    rootCssValues(html, "max-height").at(-1),
    "100%",
    "the banner root's effective max-height must be 100% (the last matching rule wins the cascade)",
  );
  assert.equal(
    rootCssValues(html, "overflow").at(-1),
    "auto",
    "the banner root's effective overflow must be auto (the last matching rule wins the cascade)",
  );
});
void test("SSR: a plain ActionBar root stays absolute (#405)", async () => {
  const { ActionBar, Text } = await loadRuntime();
  const html = await renderSsr(
    <ActionBar>
      <Text>Actions</Text>
    </ActionBar>,
  );
  const rules = rootPositionRules(html);
  assert.ok(rules.length > 0, "expected position rules for the ActionBar root");
  assert.ok(
    rules.every((rule) => rule === "absolute"),
    `a plain ActionBar must carry only absolute position rules, got: ${rules.join(", ")}`,
  );
  assert.deepEqual(
    rootCssValues(html, "max-height"),
    [],
    "a plain ActionBar must not carry the banner's viewport cap",
  );
  assert.deepEqual(
    rootCssValues(html, "overflow"),
    [],
    "a plain ActionBar must not carry the banner's internal scroll",
  );
});
