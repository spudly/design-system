/**
 * Behavioral tests for PasswordField (#758): the password field
 * with an in-field show/hide eye toggle, composing TextField.
 *
 * Behavioral / rendered-output style (per the #733 direction —
 * no source scans): the tests render the built widget through
 * SSR and pin what a user and assistive technology actually get:
 * 1. Concealed (the default): the input renders masked
 *    (`type="password"` on web, via TextField's #262 translation),
 *    the toggle is a button named by `showPasswordLabel`, reports
 *    `aria-pressed="false"`, and the typed value is in the input.
 * 2. Revealed (seeded via `defaultRevealed`, the state the toggle
 *    flips to): the input renders unmasked, the toggle is named
 *    by `hidePasswordLabel`, and reports `aria-pressed="true"`.
 * 3. The label and error props forward to the composed TextField
 *    (the visible label renders; the error renders and wires
 *    `aria-invalid`).
 * 4. PasswordField is exported from the internal widgets barrel.
 *
 * Runtime imports are lazy (inside the tests) so the export
 * check still reports when the build output is missing.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = {
  React: unknown;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  VoiceProvider: TestComponent;
  fixtureVoice: unknown;
  PasswordField: TestComponent;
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
    const { VoiceProvider }: Record<string, unknown> = await import("../../../dist/voice/index.js") as Record<string, unknown>;
    const { fixtureVoice }: Record<string, unknown> = await import("../../../dist/voice/fixtures.js") as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      VoiceProvider: VoiceProvider as TestComponent,
      fixtureVoice,
      PasswordField: dist.PasswordField as TestComponent,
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
  // #804: the forwarded error renders through Alert, which reads
  // the voice object — supply the fixture voice.
  return renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <VoiceProvider voice={fixtureVoice}>{element}</VoiceProvider>
    </TamaguiProvider>,
  );
}

const fieldProps = {
  label: "Password",
  value: "correct horse",
  onChangeText: () => null,
  showPasswordLabel: "Show password",
  hidePasswordLabel: "Hide password",
};

void test("PasswordField is exported from the internal widgets barrel (#758)", async () => {
  const { PasswordField } = await loadRuntime();
  assert.equal(typeof PasswordField, "function", "PasswordField must be exported");
});

void test("SSR: concealed by default — masked input, toggle named for showing (#758)", async () => {
  const { PasswordField } = await loadRuntime();
  const html = await renderToHtml(<PasswordField {...fieldProps} />);
  assert.ok(html.includes('type="password"'), `expected a masked input in: ${html}`);
  assert.ok(!/securetextentry/i.test(html), "secureTextEntry must not leak to the DOM");
  assert.ok(html.includes('value="correct horse"'), "the typed value renders in the input");
  assert.ok(html.includes('role="button"'), "the toggle carries the button role");
  assert.ok(
    html.includes('aria-label="Show password"'),
    "while concealed the toggle is named by showPasswordLabel",
  );
  assert.ok(
    !html.includes('aria-label="Hide password"'),
    "while concealed the hide name is not rendered",
  );
  assert.ok(html.includes('aria-pressed="false"'), "the toggle announces its unpressed state");
});

void test("SSR: revealed — unmasked input, toggle named for hiding (#758)", async () => {
  const { PasswordField } = await loadRuntime();
  const html = await renderToHtml(<PasswordField {...fieldProps} defaultRevealed={true} />);
  assert.ok(!html.includes('type="password"'), `expected an unmasked input in: ${html}`);
  assert.ok(html.includes('value="correct horse"'), "revealing keeps the typed value");
  assert.ok(
    html.includes('aria-label="Hide password"'),
    "while revealed the toggle is named by hidePasswordLabel",
  );
  assert.ok(
    !html.includes('aria-label="Show password"'),
    "while revealed the show name is not rendered",
  );
  assert.ok(html.includes('aria-pressed="true"'), "the toggle announces its pressed state");
});

void test("SSR: label and error forward to the composed field (#758)", async () => {
  const { PasswordField } = await loadRuntime();
  const html = await renderToHtml(<PasswordField {...fieldProps} error="Password is required." />);
  assert.ok(html.includes("Password"), "the visible label renders");
  assert.ok(html.includes("Password is required."), "the error text renders");
  assert.ok(html.includes('aria-invalid="true"'), "the input reports the error state");
});
