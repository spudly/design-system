/** Shared harness for the per-module tests split from AuthFormsVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import type { ReactNode } from "react";

import { renderSsr, loadVoiceDistRuntime, type VoiceDistRuntime } from "./ssrRuntime.js";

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



export type TestComponent = import("react").ComponentType<Record<string, unknown>>;

export type FixtureVoice = Record<string, Record<string, string>>;

export type Runtime = VoiceDistRuntime<{ SignInForm: TestComponent; SignUpForm: TestComponent; ForgotPasswordForm: TestComponent; ResetPasswordForm: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoiceDistRuntime(["SignInForm", "SignUpForm", "ForgotPasswordForm", "ResetPasswordForm"]);
  return runtimePromise;
}

export async function renderWithoutVoice(element: ReactNode): Promise<string> {
  return renderSsr(element);
}

export const noop = () => {
  /* noop */
};

