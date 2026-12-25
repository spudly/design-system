/** Shared harness for the per-module tests split from PseudoLocale.test.tsx (#1103). */
import "./registerSvgStub.js";
import type { ComponentType, ReactNode } from "react";

import { loadSsrCore, renderSsr } from "./ssrRuntime.js";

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
 * Surfaces: RatingsCard (a widget; its section labels and
 * empty-state line are plain voice string slots).
 * (LegalDocumentPage — a page whose last-updated line is a
 * voice formatter slot — was pinned here until the page was
 * removed to its host, #1296; the legalDocumentPage voice slot
 * itself stays, per the removed-page voice-slot precedent.)
 * Only voice-supplied strings are pinned.
 *
 * Rendering follows the repo's SSR pattern (the RatingsCard
 * contract tests): lazy runtime imports from the built dist so
 * the file still loads when dist is missing.
 */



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
};

let runtimePromise: Promise<TestRuntime> | undefined;
export function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const { renderToString, TamaguiProvider, dist } = await loadSsrCore();

    const voiceFixtures = (await import("../dist/voice/fixtures.js")) as Record<string, unknown>;
    const voiceModule = (await import("../dist/voice/Voice.js")) as Record<string, unknown>;
    return {
      renderToString,
      TamaguiProvider: TamaguiProvider as TestRuntime["TamaguiProvider"],
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      VoiceProvider: voiceModule.VoiceProvider as TestRuntime["VoiceProvider"],
      fixtureVoice: voiceFixtures.fixtureVoice as TestVoice,
      fixtureVoicePseudoLocale: voiceFixtures.fixtureVoicePseudoLocale as TestVoice,
      RatingsCard: dist.RatingsCard as TestRuntime["RatingsCard"],
    };
  })();
  return runtimePromise;
}

export async function renderWithVoice(element: ReactNode, voice: TestVoice): Promise<string> {
  return renderSsr(element, { voiceValue: voice, stripStyle: true });
}

