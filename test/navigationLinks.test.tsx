/**
 * Contract test for the navigation-rule widget prerequisites
 * (spudly/design-system#248, stage 1).
 *
 * Stephen's navigation rule (2026-10-28): a control that navigates
 * to another page is a link with an href; anything else is a button
 * element with a callback. The #248 audit found the rule
 * unimplementable in pages because no DS control could carry an
 * href — TextLink/BackLink exposed link semantics but accepted only
 * onPress, and Button had no href form (an href passed to it
 * rendered as a stray attribute on a <button>). This stage ships
 * the widget prerequisites only; the page remodels are stage 2.
 *
 * The contract now:
 * 1. Button has two activation forms over ONE shared frame config:
 *    `onPress` renders the Tamagui Button (a <button> on web);
 *    `href` renders a Tamagui Anchor with the identical frame (a
 *    real <a href> on web; on native the Anchor opens the href
 *    through the platform link path). The forms are mutually
 *    exclusive in the props type (href form: no onPress, no icon),
 *    `href` is destructured by the wrapper so it can never leak
 *    onto the button element, and a disabled link renders WITHOUT
 *    its href (the ARIA disabled-link pattern) while still
 *    announcing `aria-disabled`.
 * 2. TextLink likewise: `href` renders a styled Anchor; `onPress`
 *    keeps the text pressable (with its tabIndex/Enter shim, which
 *    the anchor form does not need — a real anchor is
 *    keyboard-operable by default).
 * 3. BackLink's `href` is optional: with one, the back row (drawn
 *    arrow + label, unchanged) renders inside a styled Anchor; with
 *    `onPress` it renders the XStack pressable exactly as before.
 * 4. Tabs ships both variants (Stephen's tabs ruling on #248): the
 *    default button variant keeps the Tamagui Tabs primitive
 *    (role="tab", in-page switching via onValueChange); the link
 *    variant renders each tab as an anchor carrying the item's
 *    href, marks the current tab `aria-current="page"` on web, and
 *    takes no change callback.
 *
 * Source scans strip comments first, like the other contract tests
 * here, so prose cannot satisfy or trip the patterns. Runtime
 * checks SSR against the built output.
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
function readCode(rel: string) {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}
const button = readCode("src/widgets/actions/Button.tsx");
const textLink = readCode("src/widgets/actions/TextLink.tsx");
const backLink = readCode("src/widgets/actions/BackLink.tsx");
const tabs = readCode("src/widgets/actions/Tabs.tsx");
const index = readCode("src/widgets/index.ts");
void test("Button: one shared frame config feeds the button and anchor frames (#248)", () => {
  assert.match(button, /const buttonFrameConfig = \{/);
  assert.match(button, /styled\(TamaguiButton, \{\s*name: "Button",\s*\.\.\.buttonFrameConfig,/);
  assert.match(button, /styled\(Anchor, \{\s*name: "ButtonLink",\s*\.\.\.buttonFrameConfig,/);
  assert.match(
    button,
    /import \{ Anchor, Button as TamaguiButton, Text as TamaguiText, styled, useTheme, isWeb\s+\} from "tamagui";/,
  );
});
void test("Button: the href form is a distinct props shape — href required, onPress and icon excluded (#248)", () => {
  assert.match(button, /type ButtonLinkProps = /);
  assert.match(button, /href: string;/);
  assert.match(button, /onPress\?: never;/);
  assert.match(button, /icon\?: never;/);
  assert.match(
    button,
    /export type ButtonProps =\s*\(ButtonOwnProps & \{ href\?: undefined \} & ButtonIconShapes\) \| ButtonLinkProps;/,
  );
});
void test("Button: the link frame is a web flex frame, like BackLink's (#248)", () => {
  // The Anchor is text-based (display: inline on web by default),
  // which ignores the frame's width in normal flow; both href
  // anchors pin a web flex display (CodeRabbit findings on
  // PR #283, verified in the SSR-generated CSS).
  assert.match(button, /display: "web:flex",/);
  assert.match(button, /alignItems: "web:center",/);
  assert.match(button, /justifyContent: "web:center",/);
});
void test("Button: the toggle form carries `selected` to the frame and the platform pressed state (#119 dedupe)", () => {
  // The chip retirement: Button's press form gains the semantic
  // selected state the retired ToggleChipGroup carried.
  assert.match(button, /selected: \{\s+true: \{/);
  assert.match(button, /selected\?: boolean;/);
  assert.match(button, /selected\?: never;/, "the href form takes no selected state");
  assert.match(
    button,
    /\{\.\.\.\(selected === undefined\s+\? null\s+: isWeb\s+\? \{ "aria-pressed": selected \}/,
    "web exposes the pressed state when the caller uses the toggle form",
  );
  assert.match(
    button,
    /accessibilityState: \{ disabled, selected, \.\.\.accessibilityState \}/,
    "native mirrors the selected state",
  );
});
void test("Button: both forms accept the semantic `grow` layout flag (#119 dedupe)", () => {
  assert.match(button, /grow\?: boolean;/);
  assert.equal(
    button.match(
      /\{\.\.\.\(grow && rest\.flex === undefined\s+\? \{ flexGrow: 1, flexShrink: 0, flexBasis: "auto", maxWidth: "100%" \}\s+: null\)\}/g,
    )?.length ?? 0,
    2,
    "grow applies on both the press form and the href form, with a content-sized basis (flex: 1's zero basis collapses a growing button in a wrapping row on native — PR #314's Start Cooking)",
  );
});
void test("href anchors suppress the UA link underline the button forms never had (#248)", () => {
  // A web <a> is underlined by the UA stylesheet unless the styled
  // anchor resets it; the button/tab/back callback forms render
  // non-anchor elements and carry no underline, and the forms are
  // contracted to look identical — the manual Storybook QA pass on
  // PR #283 caught every href form's label underlined. TextLink is
  // deliberately NOT in this set: its underline is its design (a
  // prose link, pinned in its shared frame config).
  assert.match(button, /textDecorationLine: "none",/);
  assert.match(backLink, /textDecorationLine: "none",/);
  assert.match(tabs, /textDecorationLine: "none",/);
  assert.match(textLink, /textDecorationLine: "underline",/);
});
void test("Button: href is destructured by the wrapper and withheld while disabled (#248)", () => {
  assert.match(button, /const isLink = href !== undefined;/);
  assert.match(button, /accessibilityRole: accessibilityRole \?\? \(isLink \? "link" : "button"\)/);
  // Withheld while `effectiveDisabled` — the caller's disabled OR
  // the loading-scope skeleton state (#278): a skeleton link
  // cannot be followed either.
  assert.match(button, /\{\.\.\.\(effectiveDisabled \? \{\} : \{ href \}\)\}/);
  assert.match(button, /<StyledLinkButton/);
});
void test("TextLink: href form renders a styled Anchor over the shared frame; the forms are exclusive (#248)", () => {
  assert.match(textLink, /const textLinkFrameConfig = \{/);
  assert.match(
    textLink,
    /styled\(Anchor, \{\s*name: "TextLinkAnchor",\s*\.\.\.textLinkFrameConfig,/,
  );
  assert.match(textLink, /href: string;/);
  assert.match(textLink, /onPress\?: never;/);
  assert.match(textLink, /if \(href !== undefined\) \{/);
  assert.match(textLink, /<StyledTextAnchor \{\.\.\.a11yProps\} href=\{href\}/);
});
void test("BackLink: href is optional and renders the row inside a styled Anchor (#248)", () => {
  assert.match(backLink, /styled\(Anchor, \{\s*name: "BackLinkAnchor",/);
  // The Anchor is text-based (display: inline on web by default),
  // so the styled frame must pin a web flex display or the row's
  // flexDirection/gap/min-height never take effect (CodeRabbit
  // finding on PR #283, verified in the SSR-generated CSS).
  assert.match(backLink, /display: "web:flex",/);
  assert.match(backLink, /href: string;/);
  assert.match(backLink, /onPress\?: never;/);
  assert.match(backLink, /if \(props\.href !== undefined\) \{/);
  assert.match(backLink, /<StyledBackAnchor href=\{props\.href\}/);
  // The callback form is untouched: the pinned XStack pressable and
  // its translator call survive (see also src/widgets/actions/BackLink.test.ts).
  assert.match(backLink, /platformAccessibilityProps\(\{ accessibilityRole: "link" \}\)/);
});
void test("Tabs: link variant items carry hrefs, the variant takes no change callback (#248)", () => {
  assert.match(tabs, /type LinkTabItem = \{/);
  assert.match(tabs, /href: string;/);
  assert.match(tabs, /variant: "link";/);
  assert.match(tabs, /onValueChange\?: never;/);
  assert.match(tabs, /styled\(Anchor, \{\s*name: "TabsLinkTab",/);
  assert.match(tabs, /aria-current/);
  assert.match(index, /from "\.\/actions\/Tabs\.js"/);
});

// Runtime imports are lazy (inside the SSR tests) so the source-scan
// tests above still run and report when the build output is missing
// or broken, instead of the whole file failing at import time.
type TestComponent = (props: Record<string, unknown>) => ReactNode;
type CreateElement = (type: unknown, props: Record<string, unknown> | null, ...children: ReactNode[]) => ReactNode;
type TestRuntime = {
  React: { createElement: CreateElement }; renderToString: (element: ReactNode) => string; TamaguiProvider: TestComponent;
  VoiceProvider: TestComponent; fixtureVoice: unknown; createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown; Button: TestComponent; BackLink: TestComponent; Tabs: TestComponent; TextLink: TestComponent;
};

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as unknown as TestRuntime["React"];
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>; const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
    const { TamaguiProvider }: Record<string, unknown> = await import("tamagui"); const dist: Record<string, unknown> = await loadInternalDist();
    const voiceModule: Record<string, unknown> = await import("../dist/voice/index.js") as Record<string, unknown>; const fixturesModule: Record<string, unknown> = await import("../dist/voice/fixtures.js") as Record<string, unknown>;
    return {
      React, renderToString, TamaguiProvider: TamaguiProvider as TestRuntime["TamaguiProvider"],
      VoiceProvider: voiceModule.VoiceProvider as TestRuntime["VoiceProvider"], fixtureVoice: fixturesModule.fixtureVoice,
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"], baseTheme: dist.baseTheme,
      Button: dist.Button as TestComponent, BackLink: dist.BackLink as TestComponent, Tabs: dist.Tabs as TestComponent, TextLink: dist.TextLink as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode) {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  // #539: BackLink reads its default label from the voice object; supply the fixture voice the same way Storybook does.
  const { React, VoiceProvider, fixtureVoice } = await loadRuntime();
  const inner = React.createElement(VoiceProvider, { voice: fixtureVoice }, element);
  return renderToString(<TamaguiProvider config={config} defaultTheme="light">{inner}</TamaguiProvider>);
}
const noop = () => null;

// The generated text-decoration-line rule carried by an SSR
// anchor's classes — the rendered-output counterpart of the
// source pins (CodeRabbit finding on PR #283: source text alone
// does not prove the post-fix rendered decoration).
function anchorDecoration(html: string) {
  const tag = /<a[^>]*class="([^"]*)"/.exec(html);
  assert.ok(tag, `expected an anchor with classes in: ${html.slice(-400)}`);
  for (const cls of tag[1].split(/\s+/)) {
    const rule = new RegExp(String.raw`\.${cls}\{[^}]*text-decoration-line:([a-z]+)`).exec(html);
    if (rule) return rule[1];
  }
  return null;
}
void test("SSR: href anchors render text-decoration-line:none; TextLink keeps its underline (#248)", async () => {
  const { Button, BackLink, Tabs, TextLink } = await loadRuntime();
  const buttonHtml = await renderToHtml(<Button href="/recipes">Browse recipes</Button>);
  assert.equal(anchorDecoration(buttonHtml), "none", "Button link anchor");
  const backHtml = await renderToHtml(<BackLink href="/recipes" />);
  assert.equal(anchorDecoration(backHtml), "none", "BackLink anchor");
  const tabsHtml = await renderToHtml(
    <Tabs
      variant="link"
      value="search"
      tabs={[
        {
          value: "verses",
          label: "My verses",
          href: "/verses",
        },
        {
          value: "search",
          label: "Search",
          href: "/search",
        },
      ]}
    />,
  );
  assert.equal(anchorDecoration(tabsHtml), "none", "Tabs link anchor");
  const textLinkHtml = await renderToHtml(<TextLink href="/terms">Terms of Service</TextLink>);
  assert.equal(anchorDecoration(textLinkHtml), "underline", "TextLink anchor (by design)");
});
void test("SSR: a Button with href renders a real anchor, not a button (#248)", async () => {
  const { Button } = await loadRuntime();
  const html = await renderToHtml(<Button href="/recipes">Browse recipes</Button>);
  assert.match(
    html,
    /<a[^>]*href="\/recipes"/,
    `expected an anchor with the href in: ${html.slice(-600)}`,
  );
  assert.ok(!html.includes("<button"), "the href form must not render a <button>");
  assert.ok(html.includes('role="link"'), "the href form carries link semantics");
});
void test("SSR: a formatted href label keeps its whitespace inside one text container (#248)", async () => {
  const { Button } = await loadRuntime();
  const html = await renderToHtml(
    <Button href="/recipes">
      <span key="a">Save</span> <span key="b">recipe</span>
    </Button>,
  );
  // The link anchor is a flex frame, and flex layout drops
  // whitespace-only text nodes between flex items — so the label
  // must sit inside ONE nested text element, where the space
  // between the formatted spans is inline content, not a flex
  // item boundary (CodeRabbit finding on PR #283; the button form
  // keeps the space the same way, via Tamagui Button's own text
  // wrapping).
  assert.match(html, /<a[^>]*><span[^>]*><span>Save<\/span> <span>recipe<\/span><\/span><\/a>/);
});
void test("SSR: a caller fontSize override reaches the link label text (#248)", async () => {
  const { Button } = await loadRuntime();
  const html = await renderToHtml(
    <Button href="/recipes" fontSize={20}>
      Browse recipes
    </Button>,
  );
  // The label lives in the nested Text container (see the
  // formatted-label test); a caller-passed fontSize bound for the
  // frame must resolve onto that Text too, or the explicit label
  // props would silently override it (CodeRabbit finding on
  // PR #283). Find the nested span's font-size class and check
  // its generated rule is the caller's 20px, not the md default.
  const nested = html.match(
    /<a[^>]*><span class="[^"]*?(_fs-\d+)[^"]*">Browse recipes<\/span><\/a>/,
  );
  assert.ok(nested, `expected the label inside one nested text element in: ${html.slice(-600)}`);
  assert.ok(
    html.includes(`.${nested[1]}{font-size:20px}`),
    `expected the label's font-size class to resolve to 20px in: ${html.slice(0, 400)}`,
  );
});
void test("SSR: a Button with onPress renders a button and no stray href (#248)", async () => {
  const { Button } = await loadRuntime();
  const html = await renderToHtml(<Button onPress={noop}>Save recipe</Button>);
  assert.ok(html.includes("<button"), "the callback form renders a <button>");
  assert.ok(!/<button[^>]*href=/.test(html), "the href must never leak onto the button element");
  assert.ok(!/<a[\s>]/.test(html), "the callback form renders no anchor");
});
void test("SSR: a disabled href Button renders no href but announces aria-disabled (#248)", async () => {
  const { Button } = await loadRuntime();
  const html = await renderToHtml(
    <Button href="/recipes" disabled={true}>
      Browse recipes
    </Button>,
  );
  assert.ok(/<a[\s>]/.test(html), "the href form still renders the anchor element");
  assert.ok(
    !/<a[^>]*href=/.test(html),
    "a disabled link is not followable — the anchor carries no href",
  );
  assert.ok(html.includes('aria-disabled="true"'), "the disabled state is still announced");
});
void test("SSR: TextLink's href form is an anchor; its callback form is not (#248)", async () => {
  const { TextLink } = await loadRuntime();
  const linked = await renderToHtml(
    <TextLink href="/forgot-password">Forgot your password?</TextLink>,
  );
  assert.match(linked, /<a[^>]*href="\/forgot-password"/);
  const pressed = await renderToHtml(<TextLink onPress={noop}>Forgot your password?</TextLink>);
  assert.ok(!/<a[\s>]/.test(pressed), "the callback form must not render an anchor");
  assert.ok(pressed.includes('role="link"'), "the callback form keeps link semantics");
});
void test("SSR: BackLink's href form is an anchor carrying the label; its callback form is not (#248)", async () => {
  const { BackLink } = await loadRuntime();
  const linked = await renderToHtml(<BackLink href="/recipes" label="Back to recipes" />);
  assert.match(linked, /<a[^>]*href="\/recipes"/);
  assert.ok(linked.includes("Back to recipes"), "the label renders inside the anchor");
  const pressed = await renderToHtml(<BackLink onPress={noop} />);
  assert.ok(!/<a[\s>]/.test(pressed), "the callback form must not render an anchor");
  assert.ok(pressed.includes("Back"), "the default label renders");
});
void test("SSR: Tabs' link variant renders anchors and marks the current tab; the button variant keeps tab semantics (#248)", async () => {
  const { Tabs } = await loadRuntime();
  const linked = await renderToHtml(
    <Tabs
      variant="link"
      value="search"
      tabs={[
        {
          value: "verses",
          label: "My verses",
          href: "/verses",
        },
        {
          value: "search",
          label: "Search",
          href: "/search",
        },
      ]}
    />,
  );
  assert.match(linked, /<a[^>]*href="\/verses"/);
  assert.match(linked, /<a[^>]*href="\/search"/);
  assert.ok(linked.includes('aria-current="page"'), "the current tab is marked");
  assert.ok(!linked.includes('role="tab"'), "navigating tabs are links, not tab-role elements");
  const buttoned = await renderToHtml(
    <Tabs
      value="overview"
      onValueChange={noop}
      tabs={[
        {
          value: "overview",
          label: "Overview",
        },
        {
          value: "ingredients",
          label: "Ingredients",
        },
      ]}
    />,
  );
  assert.ok(buttoned.includes('role="tab"'), "the button variant keeps tab semantics");
  assert.ok(!/<a[^>]*href=/.test(buttoned), "the button variant renders no anchors");
});
