/** Shared harness for the per-module tests split from NoHardCodedCopy.test.ts (#1103). */
import "./registerSvgStub.js";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { ComponentType, ReactNode } from "react";

import { loadSsrCore, loadVoiceRuntime, renderSsr } from "./ssrRuntime.js";

/**
 * No-new-hard-coded-copy guardrail (#539 tranche 4; #733
 * tranche 4b).
 *
 * Converted in part from a source scan to runtime checks: the
 * original test inventoried JSX text and copy-attribute
 * literals across src/pages, src/views and src/widgets by
 * reading every .tsx source file, and failed on any literal
 * not in hardCodedCopyBaseline.json. That inventory has no
 * runtime equivalent — whether a string exists in source that
 * never reaches a render is not observable from the built
 * output — so the runtime contract that CAN be checked is
 * asserted here instead: representative voice-driven surfaces
 * are SSR-rendered under a voice whose slots carry sentinel
 * strings, and the rendered output must carry the sentinels
 * and must NOT carry the fixture voice's strings for those
 * slots (a hard-coded copy string would render in place of
 * the sentinel). The per-surface sentinel coverage lives in
 * the converted *Voice.test.ts files; this file keeps a
 * cross-surface smoke of the same contract.
 *
 * Deleted in the conversion:
 * - The source inventory scan itself (and its walk of
 *   src/pages, src/views, src/widgets): not runtime-observable,
 *   per above. The standing guard against NEW hard-coded copy
 *   is the eslint-config jsx-no-literals rule tracked in the
 *   original tranche (#42), not a test that reads source.
 * - The scanner regression tests (copy beside/between
 *   expressions, copy carrying parens or a semicolon, attribute
 *   forms): they pinned the deleted scanner's internal
 *   extraction helpers — implementation detail with no
 *   behavior left to protect once the scanner is gone.
 *
 * Kept as-is (legitimate data read, #733 audit LEGIT class):
 * the baseline file's own hygiene check — hardCodedCopyBaseline.json
 * is a JSON data file, not JS/TS source, and its sorted,
 * duplicate-free shape keeps any deliberate baseline update
 * reviewable while the file remains in the repo.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */



export const here = dirname(fileURLToPath(import.meta.url));
export const baselinePath = join(here, "..", "src", "voice", "hardCodedCopyBaseline.json");

/** The fixture-voice slots this test reads or overrides. */
export type FixtureVoice = {
  signInPage: { heading: string };
  feedbackPage: { title: string } & Record<string, unknown>;
  alert: { dismissLabel: string };
} & Record<string, unknown>;

/** The built-output surface this test renders. */
export type Runtime = {
  h: typeof import("react").createElement;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: ComponentType<{
    config?: unknown;
    defaultTheme?: string;
    children?: ReactNode;
  }>;
  VoiceProvider: ComponentType<{ voice: FixtureVoice; children?: ReactNode }>;
  fixtureVoice: FixtureVoice;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  SignInPage: ComponentType<{
    email: string;
    password: string;
    onEmailChange: (value: string) => void;
    onPasswordChange: (value: string) => void;
    onSubmit: () => void;
  }>;
  FeedbackPage: ComponentType<{
    message: string;
    onMessageChange: (value: string) => void;
    replyEmail: string;
    onReplyEmailChange: (value: string) => void;
    isBug: boolean;
    onIsBugChange: (checked: boolean) => void;
    onSubmit: () => void;
  }>;
  Alert: ComponentType<{
    severity?: "info";
    message?: string;
    dismissible?: boolean;
    onDismiss?: () => void;
  }>;
};

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { h, renderToString, TamaguiProvider, dist: distRuntime } = await loadSsrCore();
    const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
    const pages: Record<string, unknown> = {};
    for (const name of ["SignInPage", "FeedbackPage"]) {
      Object.assign(pages, await import(`../dist/pages/eciperay/${name}.js`));
    }
    return {
      h,
      renderToString,
      TamaguiProvider: TamaguiProvider as Runtime["TamaguiProvider"],
      VoiceProvider: VoiceProvider as Runtime["VoiceProvider"],
      fixtureVoice: fixtureVoice as FixtureVoice,
      createTamaguiConfig: distRuntime.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: distRuntime.baseTheme,
      SignInPage: pages.SignInPage as Runtime["SignInPage"],
      FeedbackPage: pages.FeedbackPage as Runtime["FeedbackPage"],
      Alert: distRuntime.Alert as Runtime["Alert"],
    };
  })();
  return runtimePromise;
}

export async function renderWithVoice(element: ReactNode, voice: FixtureVoice): Promise<string> {
  return renderSsr(element, { voiceValue: voice, unescapeApostrophes: true });
}

export const noop = () => {
  /* noop */
};

