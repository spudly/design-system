/**
 * Contract test for Snackbar (design-system #969): the reusable
 * message + action panel eciperay #777's undo snackbar rework
 * consumes, replacing the host panels spudly/eciperay#799 composed
 * from raw Tamagui primitives. The contract pinned here:
 *
 * 1. Snackbar is exported from the widgets barrel, with semantic
 *    props only: message, host-controlled `open`, action label +
 *    onAction, dismiss label + onDismiss, and host-supplied
 *    accessibility labels for both controls. Its props type does
 *    NOT extend a layout/styling prop set — the component owns its
 *    styles completely.
 * 2. Presentation follows the #799 host panel's layout: a
 *    bottom-anchored floating panel (absolute, inset one spacing
 *    step from the left/right/bottom edges), token treatment only.
 * 3. The panel is a polite live region via the shared
 *    `politeLiveRegionProps` (role="status" on web,
 *    accessibilityLiveRegion="polite" on native).
 * 4. The component is purely presentational: it runs NO timer —
 *    auto-dismiss timing stays host-owned.
 * 5. Runtime (SSR, against the built output): an open snackbar
 *    renders its message with role="status" and both controls
 *    carrying their host-supplied accessible names; a closed one
 *    renders nothing.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both). The source scan strips comments first, like
 * the other contract tests here, so prose cannot satisfy or trip
 * the patterns.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
function readCode(rel: string): string {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}
const snackbar = readCode("src/widgets/feedback/Snackbar.tsx");
const stories = readCode("src/widgets/feedback/Snackbar.stories.tsx");
const barrel = readCode("src/widgets/index.ts");

void test("Snackbar is exported from the widgets barrel (#969)", () => {
  assert.match(barrel, /export \{ Snackbar, type SnackbarProps \} from "\.\/feedback\/Snackbar\.js"/);
});

void test("Snackbar declares the semantic props and no styling props (#969)", () => {
  assert.match(snackbar, /message: string/);
  assert.match(snackbar, /open\?: boolean/);
  assert.match(snackbar, /actionLabel\?: string/);
  assert.match(snackbar, /onAction\?: \(\) => void/);
  assert.match(snackbar, /actionAccessibilityLabel\?: string/);
  assert.match(snackbar, /dismissLabel\?: string/);
  assert.match(snackbar, /onDismiss\?: \(\) => void/);
  assert.match(snackbar, /dismissAccessibilityLabel\?: string/);
  assert.doesNotMatch(snackbar, /ColProps|RowProps/);
  assert.doesNotMatch(snackbar, /\binterface\s/);
});

void test("Snackbar is host-controlled and purely presentational (#969)", () => {
  assert.match(snackbar, /open = true/);
  assert.match(snackbar, /if \(!open\) \{\s*return null;/);
  assert.doesNotMatch(snackbar, /setTimeout|setInterval|useEffect/);
});

void test("Snackbar is a bottom-anchored panel in tokens (#969)", () => {
  assert.match(snackbar, /name="Snackbar"/);
  assert.match(snackbar, /position="absolute"/);
  assert.match(snackbar, /left: tokens\.spacing\[4\]/);
  assert.match(snackbar, /right: tokens\.spacing\[4\]/);
  assert.match(snackbar, /bottom: tokens\.spacing\[4\]/);
  assert.match(snackbar, /backgroundColor="\$surface"/);
  assert.match(snackbar, /borderColor="\$borderColor"/);
  assert.match(snackbar, /borderRadius=\{tokens\.radii\.xl\}/);
});

void test("Snackbar announces politely and names its controls from host labels (#969)", () => {
  assert.match(snackbar, /politeLiveRegionProps/);
  assert.match(snackbar, /accessibilityLabel=\{actionAccessibilityLabel \?\? actionLabel\}/);
  assert.match(snackbar, /accessibilityLabel=\{dismissAccessibilityLabel \?\? dismissLabel\}/);
  assert.match(snackbar, /onPress=\{onAction\}/);
  assert.match(snackbar, /onPress=\{onDismiss\}/);
});

void test("stories cover the default, action-only, long-message, and closed forms (#969)", () => {
  assert.match(stories, /title: "Widgets\/Feedback & Loading\/Snackbar"/);
  for (const name of ["Default", "ActionOnly", "LongMessage", "Closed"]) {
    assert.match(stories, new RegExp(`export const ${name}: Story`), `${name} story missing`);
  }
});

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = {
  React: unknown;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  Snackbar: TestComponent;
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
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      Snackbar: dist.Snackbar as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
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

void test("SSR: an open Snackbar announces its message and names its controls (#969)", async () => {
  const { Snackbar } = await loadRuntime();
  const html = await renderToHtml(
    <Snackbar
      message="Meal moved to Friday dinner."
      actionLabel="Undo"
      onAction={() => "undo"}
      actionAccessibilityLabel="Undo the last meal plan edit"
      dismissLabel="Dismiss"
      onDismiss={() => "dismiss"}
      dismissAccessibilityLabel="Dismiss the undo message"
    />,
  );
  assert.ok(html.includes('role="status"'), `expected status role in: ${html.slice(0, 600)}`);
  assert.ok(html.includes("Meal moved to Friday dinner."));
  assert.ok(html.includes('aria-label="Undo the last meal plan edit"'));
  assert.ok(html.includes('aria-label="Dismiss the undo message"'));
  assert.ok(!/accessibilitylabel/i.test(html), "accessibilitylabel must not leak to the DOM");
});

void test("SSR: a closed Snackbar renders nothing (#969)", async () => {
  const { Snackbar } = await loadRuntime();
  const html = await renderToHtml(
    <Snackbar open={false} message="Meal moved to Friday dinner." />,
  );
  assert.ok(!html.includes("Meal moved to Friday dinner."));
  assert.ok(!html.includes('role="status"'));
});
