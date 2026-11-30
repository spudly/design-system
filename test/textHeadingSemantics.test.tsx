/**
 * Contract test for spudly/design-system#256: DS page titles
 * rendered through the `Text` primitive's heading variants produced
 * a plain styled element on web — no heading role or level — so
 * screen-reader users could not navigate DS pages by heading. The
 * retired web views rendered real headings, so every page retiring
 * into the DS under B7 lost heading navigation (the auth pages were
 * the instance found, in the B7 C3 review of eciperay PR #290).
 *
 * The contract now:
 * 1. `Text` defaults the `heading` / `subheading` variants to the
 *    React Native `header` accessibility role (a valid RN role —
 *    see accessibilityRoles.test.ts), which the shared
 *    `platformAccessibilityProps` translator renders on web as
 *    `role="heading"`. A caller-supplied role always wins.
 * 2. The translator carries a caller-supplied `aria-level` through
 *    on web (1 for `heading`, 2 for `subheading`) and drops it on
 *    native, where RN has no heading-level prop.
 * 3. Runtime (SSR, against the built output): heading Text renders
 *    `role="heading"` + `aria-level="1"`, subheading renders
 *    `aria-level="2"`, body Text renders no heading role, a caller
 *    role override renders that role with no aria-level, and no RN
 *    accessibility prop leaks to the DOM.
 * 4. SectionHeading (#317): the shared section heading states the
 *    same semantics explicitly — `accessibilityRole="header"` plus
 *    `aria-level={2}` on its subheading Text — so a detail page's
 *    sections (Ingredients / Instructions / …) render as level-2
 *    headings under the page title's level 1, instead of relying
 *    on the variant default alone.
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
void test("Text defaults heading variants to the header role with a level (#256)", () => {
  const source = readCode("src/widgets/data/Text.tsx");
  assert.match(
    source,
    /accessibilityRole \?\? \(headingLevel === undefined \? undefined : "header"\)/,
    "Text must default heading/subheading variants to the RN header role",
  );
  assert.match(
    source,
    /"aria-level":\s+callerAriaLevel \?\?\s+\(headingLevel !== undefined && roleIsHeading \? headingLevel : undefined\)/,
    "Text must prefer a caller-supplied aria-level, else attach the variant's level only when the effective role is a heading",
  );
  assert.match(
    source,
    /"aria-level": callerAriaLevel,/,
    "a caller-supplied aria-level must be destructured out of rest so it routes through the translator instead of spreading after a11yProps",
  );
  assert.match(
    source,
    /const callerRole = \(rest as \{ role\?: string \}\)\.role \?\? accessibilityRole;/,
    "the effective role must be the rendered one: rest's web role spreads last, so it is checked before accessibilityRole",
  );
});
void test("the translator passes aria-level on web and drops it on native (#256)", () => {
  const source = readCode("src/widgets/accessibility.ts");
  assert.match(source, /"aria-level": ariaLevel/, "web path must forward aria-level");
  assert.match(
    source,
    /key !== "aria-level"/,
    "native path must drop the ARIA-only aria-level prop",
  );
});

// Runtime imports are lazy, like pageWebAria.test.ts, so the
// source-scan tests above still run when the build output is missing.
type TestComponent = (props: Record<string, unknown>) => ReactNode;

type TestRuntime = {
  React: Record<string, unknown>;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  Text: TestComponent;
  SectionHeading: TestComponent;
};

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as Record<string, unknown>;
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const renderToString = serverModule.renderToString as (element: ReactNode) => string;
    const { TamaguiProvider }: Record<string, unknown> = await import("tamagui");
    const dist: Record<string, unknown> = await loadInternalDist();
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      Text: dist.Text as TestComponent,
      SectionHeading: dist.SectionHeading as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode) {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      {element}
    </TamaguiProvider>,
  );
  const styleEnd = html.lastIndexOf("</style>");
  return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
}
function assertNoLeak(html: string) {
  assert.ok(!/accessibilityrole/i.test(html), "accessibilityrole must not leak to the DOM");
  assert.ok(!html.includes("[object Object]"), "no stringified object in the DOM");
}
void test("SSR: heading and subheading Text render heading semantics (#256)", async () => {
  const { Text } = await loadRuntime();
  const heading = await renderToHtml(<Text variant="heading">Welcome back</Text>);
  assert.ok(
    heading.includes('role="heading"'),
    `expected role=heading in: ${heading.slice(0, 400)}`,
  );
  assert.ok(
    heading.includes('aria-level="1"'),
    `expected aria-level=1 in: ${heading.slice(0, 400)}`,
  );
  assertNoLeak(heading);
  const subheading = await renderToHtml(<Text variant="subheading">Section title</Text>);
  assert.ok(subheading.includes('role="heading"'));
  assert.ok(subheading.includes('aria-level="2"'));
  assertNoLeak(subheading);
  // The title variant (#119 tranche 2) is a level-1 heading too:
  // MealPlanDetailPage's plan title renders through it.
  const title = await renderToHtml(<Text variant="title">Weeknight favorites</Text>);
  assert.ok(title.includes('role="heading"'), `expected role=heading in: ${title.slice(0, 400)}`);
  assert.ok(title.includes('aria-level="1"'), `expected aria-level=1 in: ${title.slice(0, 400)}`);
  assertNoLeak(title);
  // The formTitle variant (#119 foundation) is the form-flow pages'
  // title — also a level-1 heading.
  const formTitle = await renderToHtml(<Text variant="formTitle">Import from text</Text>);
  assert.ok(
    formTitle.includes('role="heading"'),
    `expected role=heading in: ${formTitle.slice(0, 400)}`,
  );
  assert.ok(
    formTitle.includes('aria-level="1"'),
    `expected aria-level=1 in: ${formTitle.slice(0, 400)}`,
  );
  assertNoLeak(formTitle);
  // The label variant (#119 foundation) is a section eyebrow, not a
  // heading: no role, no level.
  const label = await renderToHtml(<Text variant="label">Per serving</Text>);
  assert.ok(
    !label.includes('role="heading"'),
    `label must not be a heading: ${label.slice(0, 400)}`,
  );
  assert.ok(!label.includes("aria-level"), "label must not carry aria-level");
  assertNoLeak(label);
});
void test("SectionHeading states header role and level 2 explicitly (#317)", () => {
  const source = readCode("src/widgets/content/SectionHeading.tsx");
  assert.match(
    source,
    /<Text\s+variant="subheading"\s+accessibilityRole="header"\s+aria-level=\{2\}\s*>/,
    "SectionHeading must render its subheading Text with accessibilityRole header and aria-level 2",
  );
});
void test("SSR: SectionHeading renders as a level-2 heading (#317)", async () => {
  const { SectionHeading } = await loadRuntime();
  const html = await renderToHtml(<SectionHeading>Ingredients</SectionHeading>);
  assert.ok(html.includes('role="heading"'), `expected role=heading in: ${html.slice(0, 400)}`);
  assert.ok(html.includes('aria-level="2"'), `expected aria-level=2 in: ${html.slice(0, 400)}`);
  assert.ok(html.includes("Ingredients"), "the section label must render");
  assertNoLeak(html);
});
void test("SSR: both role props — a rendered button keeps no aria-level (#256)", async () => {
  const { Text } = await loadRuntime();
  // rest's role spreads last at render, so this renders a button —
  // it must not keep the heading variant's aria-level.
  const html = await renderToHtml(
    <Text variant="heading" accessibilityRole="header" role="button" onPress={() => null}>
      Act
    </Text>,
  );
  assert.ok(html.includes('role="button"'), `web role must win: ${html.slice(0, 400)}`);
  assert.ok(!html.includes("aria-level"), "a rendered button must not carry aria-level");
  assertNoLeak(html);
});
void test("SSR: both role props — a rendered heading keeps its level (#256)", async () => {
  const { Text } = await loadRuntime();
  // Reverse the roles: this renders a heading, so it keeps level 1.
  const html = await renderToHtml(
    <Text variant="heading" accessibilityRole="button" role="heading">
      Title
    </Text>,
  );
  assert.ok(html.includes('role="heading"'), `web role must win: ${html.slice(0, 400)}`);
  assert.ok(html.includes('aria-level="1"'), "a rendered heading keeps the variant's level");
  assertNoLeak(html);
});
void test("SSR: a caller-supplied aria-level wins; an explicit undefined keeps the generated level (#256)", async () => {
  const { Text } = await loadRuntime();
  const explicit = await renderToHtml(
    <Text variant="heading" aria-level={3}>
      Deep title
    </Text>,
  );
  assert.ok(
    explicit.includes('aria-level="3"'),
    `caller aria-level must win: ${explicit.slice(0, 400)}`,
  );
  assertNoLeak(explicit);
  // An explicit undefined must not clobber the generated level via
  // rest spreading after a11yProps — the prop is destructured out of
  // rest and routed through the translator instead.
  const undef = await renderToHtml(
    <Text variant="heading" aria-level={undefined}>
      Welcome back
    </Text>,
  );
  assert.ok(
    undef.includes('aria-level="1"'),
    `generated level must survive an explicit undefined: ${undef.slice(0, 400)}`,
  );
  assertNoLeak(undef);
});
void test("SSR: body Text has no heading role; a caller role wins (#256)", async () => {
  const { Text } = await loadRuntime();
  const body = await renderToHtml(<Text>Plain text</Text>);
  assert.ok(!body.includes('role="heading"'), `body must not be a heading: ${body.slice(0, 400)}`);
  assert.ok(!body.includes("aria-level"), "body must not carry aria-level");
  const override = await renderToHtml(
    <Text variant="heading" accessibilityRole="button" onPress={() => null}>
      Act
    </Text>,
  );
  assert.ok(override.includes('role="button"'), `caller role must win: ${override.slice(0, 400)}`);
  assert.ok(!override.includes("aria-level"), "no aria-level when the role is not a heading");
  assertNoLeak(override);
});
