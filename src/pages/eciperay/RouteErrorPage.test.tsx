/**
 * Behavior tests for RouteErrorPage's recovery action (#765):
 * the optional host-supplied `action` ({ label, onPress }) —
 * label is host data, the press is a callback (a retry acts in
 * place, #248) rendered as a DS Button alongside the home link.
 * Without an action, rendering is unchanged (no Button).
 *
 * The tree test captures the page's element tree during an SSR
 * render under the VoiceProvider (the page reads its default
 * copy from the voice object), finds the Button element, and
 * invokes its onPress — the codebase's element-tree idiom for
 * proving a callback fires.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";

type TestElement = {
  type: unknown;
  props: { children?: unknown; onPress?: () => void };
};
type TestComponent = (props: Record<string, unknown>) => TestElement;
type TestRuntime = {
  React: {
    createElement: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => unknown;
  };
  renderToString: (element: unknown) => string;
  TamaguiProvider: unknown;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  VoiceProvider: unknown;
  fixtureVoice: unknown;
  RouteErrorPage: TestComponent;
  distWidgets: { Button: unknown };
};

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as TestRuntime["React"];
    const { renderToString } = (await import("react-dom/server")) as { renderToString: TestRuntime["renderToString"] };
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the page under test; tests ship no page code
    const tamaguiModule = (await import("tamagui")) as Record<string, unknown>;
    const TamaguiProvider = tamaguiModule.TamaguiProvider;
    const dist: Record<string, unknown> = await loadInternalDist();
    const voiceModule = (await import("../../../dist/voice/index.js")) as Record<string, unknown>;
    const voiceFixtures = (await import("../../../dist/voice/fixtures.js")) as Record<string, unknown>;
    const pageModule = (await import("../../../dist/pages/eciperay/RouteErrorPage.js")) as Record<string, unknown>;
    const distWidgets = (await import("../../../dist/widgets/index.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider,
      ...dist,
      ...voiceModule,
      ...voiceFixtures,
      ...pageModule,
      distWidgets,
    } as unknown as TestRuntime;
  })();
  return runtimePromise;
}

async function renderRouteError(props: Record<string, unknown>) {
  const {
    React,
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
    RouteErrorPage,
  } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    React.createElement(
      TamaguiProvider,
      { config, defaultTheme: "light" },
      React.createElement(
        VoiceProvider,
        { voice: fixtureVoice },
        React.createElement(RouteErrorPage, { variant: "error", ...props }),
      ),
    ),
  );
  const styleEnd = html.lastIndexOf("</style>");
  return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
}

function findElement(node: unknown, predicate: (el: TestElement) => boolean): TestElement | undefined {
  if (node === null || typeof node !== "object") return undefined;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, predicate);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  if ("props" in node) {
    const element = node as TestElement;
    if (predicate(element)) return element;
    return findElement(element.props.children, predicate);
  }
  return undefined;
}

void test("action (#765): the Button forwards the host label + callback, and the callback fires", async () => {
  const {
    React,
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
    RouteErrorPage,
    distWidgets,
  } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  let presses = 0;
  const onPress = () => {
    presses += 1;
  };
  let captured: TestElement | undefined;
  function Capture(): TestElement {
    captured = RouteErrorPage({
      variant: "error",
      action: { label: "Try again", onPress },
    });
    return captured;
  }
  renderToString(
    React.createElement(
      TamaguiProvider,
      { config, defaultTheme: "light" },
      React.createElement(VoiceProvider, { voice: fixtureVoice }, React.createElement(Capture)),
    ),
  );
  const button = findElement(captured, (el) => el.type === distWidgets.Button);
  assert.ok(button, "an action renders a DS Button");
  assert.equal(button.props.children, "Try again", "the host-supplied label is forwarded");
  assert.equal(button.props.onPress, onPress, "the host callback is forwarded to the Button");
  assert.ok(button.props.onPress, "the Button carries an onPress");
  button.props.onPress();
  assert.equal(presses, 1, "the action callback fires");
});

void test("SSR: with an action, its label renders as a button beside the home link", async () => {
  const html = await renderRouteError({ action: { label: "Try again", onPress: () => { /* noop */ } } });
  assert.match(html, /Try again/, "the action label renders");
  assert.match(html, /<button/, "the action renders as a button element (callback form)");
  assert.match(html, /href="\//, "the home link still renders");
});

void test("SSR: without an action, no action button renders — rendering is unchanged", async () => {
  const html = await renderRouteError({});
  assert.doesNotMatch(html, /Try again/, "no action label renders");
  assert.doesNotMatch(html, /<button/, "no button renders without an action");
  assert.match(html, /href="\//, "the home link still renders");
});
