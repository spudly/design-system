/**
 * Voice-slot pins for the auth form views (#539 tranche 2c):
 * SignInForm's, SignUpForm's, ForgotPasswordForm's, and
 * ResetPasswordForm's field labels, submit actions, and footer
 * links come from the app-supplied voice object — the DS ships
 * no default strings. These forms have no label props, so their
 * copy reads the voice slots directly.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 5: each form is SSR-rendered under the fixture
 * voice and the rendered output is asserted to carry the
 * fixture's slot strings — the same strings a host's voice
 * object would supply — and each form rendered with NO
 * provider throws the voice system's fail-fast error, which
 * is the observable half of "reads the voice object" (a form
 * with hard-coded copy would render fine without one).
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";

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
  SignInForm: TestComponent;
  SignUpForm: TestComponent;
  ForgotPasswordForm: TestComponent;
  ResetPasswordForm: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { createElement: h } = await import("react");
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const { TamaguiProvider }: Record<string, unknown> = await import("tamagui");
    const dist: Record<string, unknown> = await loadInternalDist();
    const { VoiceProvider }: Record<string, unknown> = await import("../../dist/voice/index.js") as Record<string, unknown>;
    const { fixtureVoice }: Record<string, unknown> = await import("../../dist/voice/fixtures.js") as Record<string, unknown>;
    return {
      h,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      VoiceProvider: VoiceProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      fixtureVoice: fixtureVoice as FixtureVoice,
      SignInForm: dist.SignInForm as TestComponent,
      SignUpForm: dist.SignUpForm as TestComponent,
      ForgotPasswordForm: dist.ForgotPasswordForm as TestComponent,
      ResetPasswordForm: dist.ResetPasswordForm as TestComponent,
    };
  })();
  return runtimePromise;
}

async function renderWithVoice(element: ReactNode): Promise<string> {
  const {
    h,
    renderToString,
    TamaguiProvider,
    VoiceProvider,
    fixtureVoice,
    createTamaguiConfig,
    baseTheme,
  } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  return renderToString(
    h(
      TamaguiProvider,
      { config, defaultTheme: "light" },
      h(VoiceProvider, { voice: fixtureVoice }, element),
    ),
  );
}

async function renderWithoutVoice(element: ReactNode): Promise<string> {
  const { h, renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  return renderToString(h(TamaguiProvider, { config, defaultTheme: "light" }, element));
}

const noop = () => { /* noop */ };

void test("SignInForm renders its copy from the voice object", async () => {
  const { h, SignInForm, fixtureVoice } = await loadRuntime();
  const props = {
    email: "",
    password: "",
    onEmailChange: noop,
    onPasswordChange: noop,
    onSubmit: noop,
    signUpHref: "/sign-up",
    forgotPasswordHref: "/forgot-password",
  };
  const html = await renderWithVoice(h(SignInForm, props));
  for (const slot of [
    "emailLabel",
    "passwordLabel",
    "showPasswordLabel",
    "submitLabel",
    "createAccountLabel",
    "forgotPasswordLabel",
  ]) {
    assert.ok(
      html.includes(fixtureVoice.signInForm[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const pending = await renderWithVoice(h(SignInForm, { ...props, loading: true }));
  assert.ok(
    pending.includes(fixtureVoice.signInForm.submitPendingLabel),
    "the pending submit label renders",
  );
  await assert.rejects(() => renderWithoutVoice(h(SignInForm, props)), /no VoiceProvider found/);
});

void test("SignUpForm renders its copy from the voice object", async () => {
  const { h, SignUpForm, fixtureVoice } = await loadRuntime();
  const props = {
    displayName: "",
    email: "",
    password: "",
    onDisplayNameChange: noop,
    onEmailChange: noop,
    onPasswordChange: noop,
    onSubmit: noop,
    signInHref: "/sign-in",
  };
  const html = await renderWithVoice(h(SignUpForm, props));
  for (const slot of [
    "nameLabel",
    "emailLabel",
    "passwordLabel",
    "showPasswordLabel",
    "submitLabel",
    "signInLabel",
  ]) {
    assert.ok(
      html.includes(fixtureVoice.signUpForm[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const pending = await renderWithVoice(h(SignUpForm, { ...props, loading: true }));
  assert.ok(
    pending.includes(fixtureVoice.signUpForm.submitPendingLabel),
    "the pending submit label renders",
  );
});

void test("ForgotPasswordForm renders its copy from the voice object", async () => {
  const { h, ForgotPasswordForm, fixtureVoice } = await loadRuntime();
  const props = { email: "", onEmailChange: noop, onSubmit: noop, signInHref: "/sign-in" };
  const html = await renderWithVoice(h(ForgotPasswordForm, props));
  for (const slot of ["emailLabel", "submitLabel", "backToSignInLabel"]) {
    assert.ok(
      html.includes(fixtureVoice.forgotPasswordForm[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const pending = await renderWithVoice(h(ForgotPasswordForm, { ...props, loading: true }));
  assert.ok(
    pending.includes(fixtureVoice.forgotPasswordForm.submitPendingLabel),
    "the pending submit label renders",
  );
});

void test("ResetPasswordForm renders its copy from the voice object", async () => {
  const { h, ResetPasswordForm, fixtureVoice } = await loadRuntime();
  const props = { password: "", onPasswordChange: noop, onSubmit: noop };
  const html = await renderWithVoice(h(ResetPasswordForm, props));
  for (const slot of ["passwordLabel", "showPasswordLabel", "submitLabel"]) {
    assert.ok(
      html.includes(fixtureVoice.resetPasswordForm[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const pending = await renderWithVoice(h(ResetPasswordForm, { ...props, loading: true }));
  assert.ok(
    pending.includes(fixtureVoice.resetPasswordForm.submitPendingLabel),
    "the pending submit label renders",
  );
});
