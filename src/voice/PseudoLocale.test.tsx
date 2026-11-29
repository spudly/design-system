/**
 * En-XA pseudo-locale pass (#539 tranche 4 — the final tranche).
 *
 * The plan's acceptance test: representative surfaces rendered
 * under the pseudo-locale fixture voice must show transformed
 * output for every shared string that arrives through the voice
 * object, and none of those strings may survive untransformed.
 * A string that renders in plain en-US under the en-XA voice is
 * a string that bypassed the voice system — exactly the rot the
 * pseudo-locale exists to catch.
 *
 * Surfaces: LegalDocumentPage (a page; its last-updated line is
 * a voice formatter slot) and RatingsCard (a widget; its section
 * labels and empty-state line are plain voice string slots).
 * Page-unique content arriving as props (the legal document's
 * own title/sections) is host data and is NOT expected to
 * transform — only voice-supplied strings are pinned.
 *
 * Rendering follows the repo's SSR pattern (LegalDocumentPage /
 * RatingsCard contract tests): lazy runtime imports from the
 * built dist so the file still loads when dist is missing.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ComponentType, ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";

type TestVoice = {
  ratingsCard: {
    communityRatingLabel: string;
    noCommunityRatingsLabel: string;
    yourRatingLabel: string;
  };
  legalDocumentPage: {
    lastUpdatedLabel: (lastUpdated: string) => string;
  };
};
type TestRuntime = {
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: ComponentType<Record<string, unknown>>;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  VoiceProvider: ComponentType<{ voice: TestVoice; children: ReactNode }>;
  fixtureVoice: TestVoice;
  fixtureVoicePseudoLocale: TestVoice;
  RatingsCard: ComponentType<{
    ratings: {
      community: null;
      viewer: { value: number; isPending: boolean };
    };
    onViewerRatingChange: undefined;
  }>;
  LegalDocumentPage: ComponentType<Record<string, unknown>>;
  legalPrivacyFixture: Record<string, unknown> & { lastUpdated: string };
};

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
    const tamaguiModule = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const voiceFixtures = (await import("../../dist/voice/fixtures.js")) as Record<string, unknown>;
    const voiceModule = (await import("../../dist/voice/index.js")) as Record<string, unknown>;
    const pagesFixtures = (await import("../../dist/pages/shared/fixtures.js")) as Record<string, unknown>;
    const legalPageModule = (await import("../../dist/pages/eciperay/LegalDocumentPage.js")) as Record<string, unknown>;
    return {
      renderToString,
      TamaguiProvider: tamaguiModule.TamaguiProvider as TestRuntime["TamaguiProvider"],
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      VoiceProvider: voiceModule.VoiceProvider as TestRuntime["VoiceProvider"],
      fixtureVoice: voiceFixtures.fixtureVoice as TestVoice,
      fixtureVoicePseudoLocale: voiceFixtures.fixtureVoicePseudoLocale as TestVoice,
      RatingsCard: dist.RatingsCard as TestRuntime["RatingsCard"],
      LegalDocumentPage: legalPageModule.LegalDocumentPage as TestRuntime["LegalDocumentPage"],
      legalPrivacyFixture: pagesFixtures.legalPrivacyFixture as TestRuntime["legalPrivacyFixture"],
    };
  })();
  return runtimePromise;
}

async function renderWithVoice(element: ReactNode, voice: TestVoice) {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, VoiceProvider } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <VoiceProvider voice={voice}>{element}</VoiceProvider>
    </TamaguiProvider>,
  );
  const styleEnd = html.lastIndexOf("</style>");
  return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
}

void test("en-XA: RatingsCard renders its voice labels pseudo-localized, none in plain en-US", async () => {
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
  for (const key of ["communityRatingLabel", "noCommunityRatingsLabel", "yourRatingLabel"] as const) {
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
  const { LegalDocumentPage, legalPrivacyFixture, fixtureVoice, fixtureVoicePseudoLocale } =
    await loadRuntime();
  const page = <LegalDocumentPage {...legalPrivacyFixture} />;
  const plain = await renderWithVoice(page, fixtureVoice);
  const pseudo = await renderWithVoice(page, fixtureVoicePseudoLocale);
  const plainLine = fixtureVoice.legalDocumentPage.lastUpdatedLabel(legalPrivacyFixture.lastUpdated);
  const pseudoLine = fixtureVoicePseudoLocale.legalDocumentPage.lastUpdatedLabel(
    legalPrivacyFixture.lastUpdated,
  );
  assert.ok(plain.includes("Last updated:"), "plain render carries the last-updated line");
  assert.ok(plain.includes(plainLine), "plain render carries the formatter output");
  assert.ok(!pseudo.includes(plainLine), "en-XA render must not leave the formatter output plain");
  assert.ok(pseudo.includes(pseudoLine), "en-XA render carries the transformed formatter output");
  assert.match(pseudo, /⟦/, "en-XA render carries the pseudo-locale markers");
});
