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

import { loadSsrCore, loadVoiceRuntime, type ElementPageRuntime, sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as utilityPagesVoice from "../../../test/utilityPagesVoiceShared.js";

type TestElement = {
  type: unknown;
  props: { children?: unknown; onPress?: () => void };
};
type TestComponent = (props: Record<string, unknown>) => TestElement;
type TestRuntime = ElementPageRuntime<{
  RouteErrorPage: TestComponent;
  distWidgets: { Button: unknown };
}>;

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();

    const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
    const pageModule = (await import("../../../dist/pages/eciperay/RouteErrorPage.js")) as Record<
      string,
      unknown
    >;
    const distWidgets = (await import("../../../dist/widgets/actions/Button.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider,
      ...dist,
      VoiceProvider,
      fixtureVoice,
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

function findElement(
  node: unknown,
  predicate: (el: TestElement) => boolean,
): TestElement | undefined {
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
  const html = await renderRouteError({
    action: {
      label: "Try again",
      onPress: () => {
        /* noop */
      },
    },
  });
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

void test("RouteErrorPage renders its defaults from the voice object", async () => {
  const { loadRuntime, routeErrorSentinels } = utilityPagesVoice;
  const { h, RouteErrorPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "routeErrorPage", routeErrorSentinels);
  const notFound = await renderWithVoice(h(RouteErrorPage, { variant: "notFound" }), voice);
  assert.ok(
    notFound.includes(routeErrorSentinels.notFoundTitle),
    "the not-found title renders from the voice object",
  );
  assert.ok(
    notFound.includes(routeErrorSentinels.notFoundMessage),
    "the not-found message renders from the voice object",
  );
  assert.ok(
    notFound.includes(routeErrorSentinels.homeLabel),
    "the home-link label renders from the voice object",
  );
  const error = await renderWithVoice(h(RouteErrorPage, { variant: "error" }), voice);
  assert.ok(
    error.includes(routeErrorSentinels.errorTitle),
    "the error title renders from the voice object",
  );
  assert.ok(
    error.includes(routeErrorSentinels.errorMessage),
    "the error message renders from the voice object",
  );
  const caller = await renderWithVoice(
    h(RouteErrorPage, {
      variant: "error",
      title: "Caller title",
      message: "Caller message",
      homeLabel: "Caller home",
    }),
    voice,
  );
  assert.ok(caller.includes("Caller title"), "a caller title wins over the voice default");
  assert.ok(caller.includes("Caller message"), "a caller message wins over the voice default");
  assert.ok(caller.includes("Caller home"), "a caller home label wins over the voice default");
  assert.ok(!caller.includes(routeErrorSentinels.errorTitle), "the voice title is not used");
});
