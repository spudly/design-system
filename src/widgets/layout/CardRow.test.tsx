/**
 * Contract test for CardRow (spudly/design-system#119), the
 * generic titled card row for lists: an elevated card whose text
 * block — title over an optional meta line — is the activation
 * target, with an optional trailing action button when the
 * action's label and callback are wired.
 *
 * Extracted from MealPlansPage in tranche 2 and generalized the
 * same day at Stephen's direction: components extracted under
 * #119 must be reusable across sites/apps, so the row carries no
 * app domain in its name or API — title, meta line, and action
 * label are caller-supplied content, and the action's treatment
 * is a tone (`neutral` / `danger`), not a baked-in Delete. The
 * pins hold the shape: the card treatment, the div-button
 * pressable pattern (the OptionCard pattern: a Tamagui view, not
 * a Pressable, so web keeps the layout), the keyboard activation,
 * and the action guard. Since #248's navigation rule the row
 * also ships a link form (the Button pattern: `href`
 * discriminates it from `onPress`) — a real anchor on web, a
 * frame + LinkOverlay on native, with the texts marked decorative
 * and the composed title-and-subtitle label as the row's one
 * accessibility stop — so a navigating list row stays a link.
 *
 * Source scan plus a dist export check, like the other component
 * contract tests. The dist import needs the harness's
 * react-native-svg stub registered first, so this file imports
 * registerSvgStub.ts before anything else.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../../test/internalDist.js";

const here = dirname(fileURLToPath(import.meta.url));
const componentsDir = join(here, "../../..", "src", "widgets");
const cardRowSource = readFileSync(join(componentsDir, "layout/CardRow.tsx"), "utf8");
const cardRowCode = cardRowSource
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
// Since #587 phase 2 the title/subtitle rendering lives in the
// shared RowTextContent block both card rows compose; the text
// treatment pins below read that source, and CardRow's own pins
// hold that it delegates to the block (plain and decorative).
// Since #587 phase 3 the subtitle line itself lives in the
// shared RowSubtitleText inside that same file (also composed
// by ListItem), so the subtitle pins read RowSubtitleText there.
const rowTextSource = readFileSync(join(componentsDir, "data/RowTextContent.tsx"), "utf8");
const rowTextCode = rowTextSource
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
// Since #587 phase 3 the keyboard-activation handler lives in the
// shared keyboardActivation block the pressable rows compose; the
// keyboard pins below read that source, and CardRow's own pins hold
// that it delegates to the block.
const keyboardActivationSource = readFileSync(join(componentsDir, "keyboardActivation.ts"), "utf8");
const keyboardActivationCode = keyboardActivationSource
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
void test("CardRow is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.CardRow,
    "function",
    "CardRow must be exported from the internal components barrel",
  );
});
void test("CardRowProps is a type-only export from the built components barrel", () => {
  const types = readFileSync(join(here, "../../..", "dist", "widgets", "index.d.ts"), "utf8");
  assert.match(types, /CardRowProps/);
});
void test("CardRow's contract is title, optional subtitle, press, and an optional labeled action", () => {
  assert.match(cardRowCode, /title: string;/);
  assert.match(cardRowCode, /subtitle\?: string;/);
  assert.match(cardRowCode, /onPress: \(\) => void;/);
  assert.match(cardRowCode, /actionLabel\?: string;/);
  assert.match(cardRowCode, /onActionPress\?: \(\) => void;/);
  assert.match(cardRowCode, /actionTone\?: "danger" \| "neutral";/);
});
void test("CardRow keeps the elevated card and the div-button pressable pattern", () => {
  assert.match(
    cardRowCode,
    /<Card variant="elevated" flexDirection="row" alignItems="center" gap="m">/,
  );
  assert.match(
    cardRowCode,
    /\{\.\.\.platformAccessibilityProps\(\{ accessibilityRole: "button" \}\)\}/,
  );
  assert.match(cardRowCode, /onPress=\{onPress\}/);
  assert.match(cardRowCode, /tabIndex=\{0\}/);
  assert.match(cardRowCode, /cursor="web:pointer"/);
  assert.match(cardRowCode, /onKeyDown=\{handleKeyDown\}/);
  assert.match(
    cardRowCode,
    /const handleKeyDown = keyboardActivationHandler\(\(\) => onPress\?\.\(\)\);/,
    "CardRow delegates keyboard activation to the shared handler (#587 phase 3)",
  );
  assert.match(
    keyboardActivationCode,
    /event\.key === "Enter" \|\| event\.key === " "/,
    "the shared handler activates on Enter and Space",
  );
  // The row carries no spacing outside its card: separation between
  // rows is the composing stack's gap (the Col's 8px rhythm),
  // never the row's own padding.
  assert.doesNotMatch(cardRowCode, /paddingBlockEnd/);
});
void test("CardRow's keyboard activation ignores held-key repeats (#313)", () => {
  assert.match(
    keyboardActivationCode,
    /repeat\?: boolean/,
    "the shared handler types the repeat flag",
  );
  assert.match(
    keyboardActivationCode,
    /if \(!event\.repeat\) \{\s+onActivate\(\);\s+\}/,
    "only the first keydown of a held key presses",
  );
  // preventDefault still runs for repeat events, before the guard,
  // so a held Space key does not scroll the page.
  const handler = keyboardActivationCode.slice(
    keyboardActivationCode.indexOf("keyboardActivationHandler"),
  );
  assert.ok(handler.includes("event.preventDefault()"), "the key handler calls preventDefault");
  assert.ok(
    handler.indexOf("event.preventDefault()") < handler.indexOf("!event.repeat"),
    "preventDefault runs before the repeat guard",
  );
});
void test("CardRow's title takes the md semibold treatment and the subtitle the hint variant", () => {
  assert.match(
    cardRowCode,
    /<RowTextContent title=\{title\} subtitle=\{subtitle\} \/>/,
    "CardRow renders its text block through the shared RowTextContent (#587 phase 2)",
  );
  assert.match(
    rowTextCode,
    /fontSize=\{tokens\.typography\.fontSize\.md\}\s+fontWeight=\{tokens\.typography\.fontWeight\.semibold\}/,
  );
  assert.match(
    rowTextCode,
    /\{subtitle \? <RowSubtitleText subtitle=\{subtitle\} decorative=\{decorative\} \/> : null\}/,
    "the subtitle renders only when provided, through the shared RowSubtitleText (#587 phase 3)",
  );
  assert.match(
    rowTextCode,
    /export function RowSubtitleText\(\{\s+subtitle,\s+decorative = false,/,
    "the shared RowSubtitleText carries the subtitle line (#587 phase 3)",
  );
  assert.match(
    rowTextCode,
    /<Text\s+variant="hint"\s+accessible=\{decorative \? false : undefined\}\s+importantForAccessibility=\{decorative \? "no-hide-descendants" : undefined\}/,
    "the subtitle takes the hint variant and the decorative flag (the native link form hides it behind the overlay's composed label)",
  );
  assert.match(
    rowTextCode,
    /variant="hint"[\s\S]*?>\s+\{subtitle\}\s+<\/Text>/,
    "RowSubtitleText renders the subtitle text itself",
  );
});
void test("CardRow's link form renders an anchor on web and a LinkOverlay on native (#248)", () => {
  assert.match(cardRowCode, /href: string;/, "the link form's discriminant is the href");
  assert.match(cardRowCode, /onPress\?: never/, "the two forms are mutually exclusive");
  assert.match(
    cardRowCode,
    /<Anchor\s+flex=\{1\}\s+minWidth=\{0\}\s+gap="\$1"\s+href=\{href\}/,
    "the web link form is an anchor carrying the href, in the press block's structural frame",
  );
  assert.match(
    cardRowCode,
    /<LinkOverlay\s+href=\{href\}/,
    "the native link form's overlay carries the href",
  );
  assert.match(
    cardRowCode,
    /accessibilityLabel=\{subtitle \? `\$\{title\}, \$\{subtitle\}` : title\}/,
    "the overlay's label composes the title and the subtitle — the visible texts are decorative in this form",
  );
  assert.match(
    cardRowCode,
    /<RowTextContent title=\{title\} subtitle=\{subtitle\} decorative \/>/,
    "the native link form renders its text block decorative",
  );
  assert.match(
    rowTextCode,
    /accessible=\{decorative \? false : undefined\}/,
    "the shared block marks its visible texts decorative in that form",
  );
});
void test("CardRow's action accessible name composes the label with the row title (#359)", () => {
  // In a list of rows a bare "Delete" does not say which row it
  // acts on (the TextActionCardRow convention): the action button
  // announces "Delete {title}" while its visible text stays the
  // bare label. This is what gives MealPlansPage's meal-plan rows
  // the same treatment MealsHubPage's meal rows already had.
  assert.match(cardRowCode, /accessibilityLabel=\{`\$\{actionLabel\} \$\{title\}`\}/);
});

// Runtime imports are lazy (inside the SSR test) so the source-scan
// tests above still run and report when the build output is missing
// or broken, instead of the whole file failing at import time (the
// buttonWebAria block pattern in Button.test.ts).
const noop = () => null;
type TestComponent = (props: Record<string, unknown>) => unknown;
type TestRuntime = {
  React: { createElement: unknown };
  renderToString: (element: unknown) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  CardRow: TestComponent;
};
let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as unknown as TestRuntime["React"];
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
    const { TamaguiProvider }: Record<string, unknown> = await import("tamagui");
    const dist: Record<string, unknown> = await loadInternalDist();
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      CardRow: dist.CardRow as TestComponent,
    };
  })();
  return runtimePromise;
}
void test("SSR: two CardRow Delete actions render distinct composed aria-labels (#359)", async () => {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, CardRow } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <CardRow title="Plan A" href="/plans/a" actionLabel="Delete" onActionPress={noop} />
      <CardRow title="Plan B" href="/plans/b" actionLabel="Delete" onActionPress={noop} />
    </TamaguiProvider>,
  );
  // The rendered accessible names are composed per row — this is
  // the behavior MealPlansPage's plan rows rely on — while the
  // visible button text stays the bare label.
  assert.ok(html.includes('aria-label="Delete Plan A"'), "Plan A's Delete must be labeled");
  assert.ok(html.includes('aria-label="Delete Plan B"'), "Plan B's Delete must be labeled");
  assert.ok(html.includes(">Delete<"), "the visible action text stays the bare label");
  assert.ok(!/accessibilitylabel/i.test(html), "accessibilitylabel must not leak to the DOM");
});
void test("CardRow's action renders only when its label and callback are both wired", () => {
  assert.match(cardRowCode, /\{onActionPress && actionLabel \? \(/);
  assert.match(cardRowCode, /variant="secondary"/);
  assert.match(cardRowCode, /size="sm"/);
  assert.match(cardRowCode, /actionTone === "danger"/);
  // #480: the danger treatment is Button's own tone prop, not
  // caller-passed styling props.
  assert.match(cardRowCode, /actionTone === "danger" \? \{ tone: "danger" as const \} : \{\}/);
  assert.match(cardRowCode, /onPress=\{onActionPress\}/);
  assert.match(cardRowCode, /\{actionLabel\}/);
});
