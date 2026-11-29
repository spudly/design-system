/**
 * Voice-slot contract for the auth pages (#539 tranche 3a;
 * #733 tranche 4b).
 *
 * Converted from source scans to runtime checks: each page is
 * SSR-rendered against the built output under a voice whose
 * tested slots carry sentinel strings, and the rendered output
 * is asserted to carry the sentinels — so the headings and
 * intro lines provably come from the app-supplied voice object,
 * not from strings baked into the page (the DS ships no default
 * strings). Nothing was deleted in this conversion: every
 * source pin (the `useVoice()` call, each slot read, and the
 * absence of the old English literals) is covered by the
 * sentinel renders — a hard-coded literal would render instead
 * of the sentinel and fail the test.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both). Page modules are
 * imported individually from dist/pages — the pages barrel also
 * exports pages that import react-native directly, which plain
 * Node cannot load.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type FixtureVoice = Record<string, Record<string, string>>;

type Runtime = {
  h: typeof import("react").createElement;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  VoiceProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  fixtureVoice: FixtureVoice;
  SignInPage: TestComponent;
  SignUpPage: TestComponent;
  ForgotPasswordPage: TestComponent;
  ResetPasswordPage: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { createElement: h } = await import("react");
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const { TamaguiProvider } = (await import("tamagui")) as unknown as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const pages: Record<string, unknown> = {};
    for (const name of [
      "eciperay/SignInPage",
      "eciperay/SignUpPage",
      "eciperay/ForgotPasswordPage",
      "eciperay/ResetPasswordPage",
    ]) {
      Object.assign(pages, await import(`../../../dist/pages/${name}.js`));
    }
    const { VoiceProvider } = (await import("../../../dist/voice/index.js")) as Record<
      string,
      unknown
    >;
    const { fixtureVoice } = (await import("../../../dist/voice/fixtures.js")) as Record<
      string,
      unknown
    >;
    return {
      h,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      VoiceProvider: VoiceProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      fixtureVoice: fixtureVoice as FixtureVoice,
      SignInPage: pages.SignInPage as TestComponent,
      SignUpPage: pages.SignUpPage as TestComponent,
      ForgotPasswordPage: pages.ForgotPasswordPage as TestComponent,
      ResetPasswordPage: pages.ResetPasswordPage as TestComponent,
    };
  })();
  return runtimePromise;
}

/** The fixture voice with one section's slots replaced by sentinels. */
function sentinelVoice(
  fixtureVoice: FixtureVoice,
  section: string,
  overrides: Record<string, string>,
): FixtureVoice {
  return { ...fixtureVoice, [section]: { ...fixtureVoice[section], ...overrides } };
}

async function renderWithVoice(element: ReactNode, voice: FixtureVoice): Promise<string> {
  const { h, renderToString, TamaguiProvider, VoiceProvider, createTamaguiConfig, baseTheme } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    h(TamaguiProvider, { config, defaultTheme: "light" }, h(VoiceProvider, { voice }, element)),
  );
  return html.replaceAll("&#x27;", "'");
}

const noop = () => { /* noop */ };

void test("SignInPage renders its heading from the voice object", async () => {
  const { h, SignInPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "signInPage", { heading: "SENT sign-in heading" });
  const html = await renderWithVoice(
    h(SignInPage, {
      email: "",
      password: "",
      onEmailChange: noop,
      onPasswordChange: noop,
      onSubmit: noop,
    }),
    voice,
  );
  assert.ok(html.includes("SENT sign-in heading"), "the heading renders from the voice object");
  assert.ok(!html.includes(fixtureVoice.signInPage.heading), "no hard-coded heading renders");
});

void test("SignUpPage renders its heading from the voice object", async () => {
  const { h, SignUpPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "signUpPage", { heading: "SENT sign-up heading" });
  const html = await renderWithVoice(
    h(SignUpPage, {
      displayName: "",
      email: "",
      password: "",
      onDisplayNameChange: noop,
      onEmailChange: noop,
      onPasswordChange: noop,
      onSubmit: noop,
    }),
    voice,
  );
  assert.ok(html.includes("SENT sign-up heading"), "the heading renders from the voice object");
  assert.ok(!html.includes(fixtureVoice.signUpPage.heading), "no hard-coded heading renders");
});

void test("ForgotPasswordPage renders its heading and description from the voice object", async () => {
  const { h, ForgotPasswordPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "forgotPasswordPage", {
    heading: "SENT forgot heading",
    description: "SENT forgot description",
  });
  const html = await renderWithVoice(
    h(ForgotPasswordPage, { email: "", onEmailChange: noop, onSubmit: noop }),
    voice,
  );
  assert.ok(html.includes("SENT forgot heading"), "the heading renders from the voice object");
  assert.ok(
    html.includes("SENT forgot description"),
    "the description renders from the voice object",
  );
});

void test("ResetPasswordPage renders its heading and description from the voice object", async () => {
  const { h, ResetPasswordPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "resetPasswordPage", {
    heading: "SENT reset heading",
    description: "SENT reset description",
  });
  const html = await renderWithVoice(
    h(ResetPasswordPage, { password: "", onPasswordChange: noop, onSubmit: noop }),
    voice,
  );
  assert.ok(html.includes("SENT reset heading"), "the heading renders from the voice object");
  assert.ok(
    html.includes("SENT reset description"),
    "the description renders from the voice object",
  );
});
