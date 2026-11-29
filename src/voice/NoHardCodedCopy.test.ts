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
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ComponentType, ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";

const here = dirname(fileURLToPath(import.meta.url));
const baselinePath = join(here, "hardCodedCopyBaseline.json");

/** The fixture-voice slots this test reads or overrides. */
type FixtureVoice = {
  signInPage: { heading: string };
  feedbackPage: { title: string } & Record<string, unknown>;
  alert: { dismissLabel: string };
} & Record<string, unknown>;

/** The built-output surface this test renders. */
type Runtime = {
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

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { createElement: h } = await import("react");
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const tamaguiModule: Record<string, unknown> = await import("tamagui");
    const distRuntime = await loadInternalDist();
    const pages: Record<string, unknown> = {};
    for (const name of ["SignInPage", "FeedbackPage"]) {
      Object.assign(pages, await import(`../../dist/pages/eciperay/${name}.js`));
    }
    const voiceModule: Record<string, unknown> = await import("../../dist/voice/index.js") as Record<string, unknown>;
    const fixturesModule: Record<string, unknown> = await import("../../dist/voice/fixtures.js") as Record<string, unknown>;
    return {
      h,
      renderToString,
      TamaguiProvider: tamaguiModule.TamaguiProvider as Runtime["TamaguiProvider"],
      VoiceProvider: voiceModule.VoiceProvider as Runtime["VoiceProvider"],
      fixtureVoice: fixturesModule.fixtureVoice as FixtureVoice,
      createTamaguiConfig: distRuntime.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: distRuntime.baseTheme,
      SignInPage: pages.SignInPage as Runtime["SignInPage"],
      FeedbackPage: pages.FeedbackPage as Runtime["FeedbackPage"],
      Alert: distRuntime.Alert as Runtime["Alert"],
    };
  })();
  return runtimePromise;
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

void test("rendered surfaces carry the supplied voice's copy, not hard-coded copy", async () => {
  const { h, SignInPage, FeedbackPage, Alert, fixtureVoice } = await loadRuntime();
  const voice = {
    ...fixtureVoice,
    signInPage: { heading: "SENT sign-in heading" },
    feedbackPage: { ...fixtureVoice.feedbackPage, title: "SENT feedback title" },
    alert: { dismissLabel: "SENT alert dismiss" },
  };
  const signIn = await renderWithVoice(
    h(SignInPage, {
      email: "",
      password: "",
      onEmailChange: noop,
      onPasswordChange: noop,
      onSubmit: noop,
    }),
    voice,
  );
  assert.ok(signIn.includes("SENT sign-in heading"), "the sign-in heading is the supplied copy");
  assert.ok(
    !signIn.includes(fixtureVoice.signInPage.heading),
    "no hard-coded sign-in heading renders",
  );
  const feedback = await renderWithVoice(
    h(FeedbackPage, {
      message: "",
      onMessageChange: noop,
      replyEmail: "",
      onReplyEmailChange: noop,
      isBug: false,
      onIsBugChange: noop,
      onSubmit: noop,
    }),
    voice,
  );
  assert.ok(feedback.includes("SENT feedback title"), "the feedback title is the supplied copy");
  assert.ok(!feedback.includes(`>${fixtureVoice.feedbackPage.title}<`), "no hard-coded title");
  const alert = await renderWithVoice(
    h(Alert, { severity: "info", message: "Caller message", dismissible: true, onDismiss: noop }),
    voice,
  );
  assert.ok(alert.includes("SENT alert dismiss"), "the alert dismiss name is the supplied copy");
  assert.ok(!alert.includes(fixtureVoice.alert.dismissLabel), "no hard-coded dismiss name renders");
});

void test("the baseline inventory is sorted and duplicate-free (keeps diffs reviewable)", () => {
  const baseline = JSON.parse(readFileSync(baselinePath, "utf8")) as string[];
  assert.deepEqual(baseline, [...new Set(baseline)].sort());
});
