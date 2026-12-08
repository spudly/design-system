/**
 * Voice core contract tests (#539 tranche 1; #733 tranche 4a).
 *
 * Converted from source scans to runtime checks: the voice system
 * is exercised against the built output — the provider and hook
 * ship in the built package, reading the voice with no provider
 * throws at render time, a provider supplies exactly the object it
 * was given (the DS ships no defaults), and the pseudo-locale
 * fixture transforms the fixture voice's slots.
 *
 * Deleted in the conversion (not runtime-observable here):
 * - The Storybook-preview source scan (both previews wrapping
 *   stories in the provider): preview wiring lives outside the
 *   built package; a dropped wrap surfaces as this file's own
 *   fail-fast throw in any story that reads the voice.
 * - The type-alias source scan: `Voice` / `VoiceProviderProps`
 *   being type aliases is a code-style rule enforced by the
 *   TypeScript build and lint, not a test (Stephen, 2026-11-20:
 *   types need no dedicated tests).
 *
 * Runtime assertions run against the built output: `npm run build`
 * first (the `test` script does both).
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";

import * as noHardCodedCopy from "../../test/noHardCodedCopyShared.js";
import * as pseudoLocale from "../../test/pseudoLocaleShared.js";


type FixtureVoice = Record<string, Record<string, string>>;

type Runtime = {
  React: typeof import("react");
  renderToString: (element: import("react").ReactNode) => string;
  VoiceProvider: import("react").ComponentType<{
    voice: FixtureVoice;
    children?: import("react").ReactNode;
  }>;
  useVoice: () => FixtureVoice;
  fixtureVoice: FixtureVoice;
  fixtureVoicePseudoLocale: FixtureVoice;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const voiceModule = (await import("../../dist/voice/index.js")) as Record<string, unknown>;
    const voiceFixtures = (await import("../../dist/voice/fixtures.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      VoiceProvider: voiceModule.VoiceProvider as Runtime["VoiceProvider"],
      useVoice: voiceModule.useVoice as Runtime["useVoice"],
      fixtureVoice: voiceFixtures.fixtureVoice as FixtureVoice,
      fixtureVoicePseudoLocale: voiceFixtures.fixtureVoicePseudoLocale as FixtureVoice,
    };
  })();
  return runtimePromise;
}

void test("Voice system is exported from the package root", async () => {
  const { VoiceProvider, useVoice } = await loadRuntime();
  assert.equal(typeof VoiceProvider, "function");
  assert.equal(typeof useVoice, "function");
});

void test("useVoice fails fast with no provider (no silent defaults)", async () => {
  const { React, renderToString, useVoice } = await loadRuntime();
  function Probe() {
    const voice = useVoice();
    return React.createElement("span", null, voice.common.cancelLabel);
  }
  assert.throws(() => renderToString(React.createElement(Probe)), /no VoiceProvider found/);
});

void test("VoiceProvider supplies exactly the voice object it is given", async () => {
  const { React, renderToString, VoiceProvider, useVoice, fixtureVoice } = await loadRuntime();
  function Probe() {
    const voice = useVoice();
    return React.createElement("span", null, voice.common.cancelLabel);
  }
  const html = renderToString(
    React.createElement(VoiceProvider, { voice: fixtureVoice }, React.createElement(Probe)),
  );
  assert.match(html, new RegExp(fixtureVoice.common.cancelLabel.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)));
});

void test("the pseudo-locale fixture transforms the fixture voice's slots", async () => {
  const { fixtureVoice, fixtureVoicePseudoLocale } = await loadRuntime();
  assert.ok(fixtureVoice);
  assert.ok(fixtureVoicePseudoLocale);
  assert.notEqual(fixtureVoicePseudoLocale.common.cancelLabel, fixtureVoice.common.cancelLabel);
  assert.match(fixtureVoicePseudoLocale.common.cancelLabel, /⟦/);
  assert.notEqual(fixtureVoicePseudoLocale.common.saveLabel, fixtureVoice.common.saveLabel);
  assert.match(fixtureVoicePseudoLocale.common.saveLabel, /⟦/);
});

void test("rendered surfaces carry the supplied voice's copy, not hard-coded copy", async () => {
  const { loadRuntime, renderWithVoice, noop } = noHardCodedCopy;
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
  const { baselinePath } = noHardCodedCopy;
  const baseline = JSON.parse(readFileSync(baselinePath, "utf8")) as string[];
  assert.deepEqual(baseline, [...new Set(baseline)].sort());
});

void test("en-XA: RatingsCard renders its voice labels pseudo-localized, none in plain en-US", async () => {
  const { loadRuntime, renderWithVoice } = pseudoLocale;
  const { RatingsCard, fixtureVoice, fixtureVoicePseudoLocale } = await loadRuntime();
  // A viewer rating must be present: RatingsCard renders the
  // yourRatingLabel slot only when ratings.viewer is truthy.
  const card = (
    <RatingsCard
      ratings={{ community: null, viewer: { value: 4, isPending: false } }}
      onViewerRatingChange={undefined}
    />
  );
  const plain = await renderWithVoice(card, fixtureVoice);
  const pseudo = await renderWithVoice(card, fixtureVoicePseudoLocale);
  for (const key of [
    "communityRatingLabel",
    "noCommunityRatingsLabel",
    "yourRatingLabel",
  ] as const) {
    const slot = fixtureVoice.ratingsCard[key];
    const transformed = fixtureVoicePseudoLocale.ratingsCard[key];
    assert.ok(plain.includes(slot), `plain render carries the voice slot "${slot}"`);
    assert.ok(!pseudo.includes(slot), `en-XA render must not leave "${slot}" untransformed`);
    assert.ok(
      pseudo.includes(transformed),
      `en-XA render carries the transformed slot "${transformed}"`,
    );
  }
  assert.match(pseudo, /⟦/, "en-XA render carries the pseudo-locale markers");
  assert.ok(
    pseudo.includes(fixtureVoicePseudoLocale.ratingsCard.noCommunityRatingsLabel),
    "en-XA render carries the transformed empty-state line",
  );
});

void test("en-XA: LegalDocumentPage renders its voice formatter output pseudo-localized", async () => {
  const { loadRuntime, renderWithVoice } = pseudoLocale;
  const { LegalDocumentPage, legalPrivacyFixture, fixtureVoice, fixtureVoicePseudoLocale } =
    await loadRuntime();
  const page = <LegalDocumentPage {...legalPrivacyFixture} />;
  const plain = await renderWithVoice(page, fixtureVoice);
  const pseudo = await renderWithVoice(page, fixtureVoicePseudoLocale);
  const plainLine = fixtureVoice.legalDocumentPage.lastUpdatedLabel(
    legalPrivacyFixture.lastUpdated,
  );
  const pseudoLine = fixtureVoicePseudoLocale.legalDocumentPage.lastUpdatedLabel(
    legalPrivacyFixture.lastUpdated,
  );
  assert.ok(plain.includes("Last updated:"), "plain render carries the last-updated line");
  assert.ok(plain.includes(plainLine), "plain render carries the formatter output");
  assert.ok(!pseudo.includes(plainLine), "en-XA render must not leave the formatter output plain");
  assert.ok(pseudo.includes(pseudoLine), "en-XA render carries the transformed formatter output");
  assert.match(pseudo, /⟦/, "en-XA render carries the pseudo-locale markers");
});
