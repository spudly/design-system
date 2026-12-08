/** Shared harness for the per-module tests split from AuthPagesVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import { sentinelVoice, renderWithVoice, loadVoicePagesRuntime, type VoicePagesRuntime } from "./ssrRuntime.js";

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


export type TestComponent = import("react").ComponentType<Record<string, unknown>>;

export type FixtureVoice = Record<string, Record<string, string>>;

export type Runtime = VoicePagesRuntime<{ SignInPage: TestComponent; SignUpPage: TestComponent; ForgotPasswordPage: TestComponent; ResetPasswordPage: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoicePagesRuntime(["eciperay/SignInPage", "eciperay/SignUpPage", "eciperay/ForgotPasswordPage", "eciperay/ResetPasswordPage"].map((name) => `pages/${name}`));
  return runtimePromise;
}

export const noop = () => {
  /* noop */
};

