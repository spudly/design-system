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
    const voiceModule: Record<string, unknown> = await import("../../dist/voice/index.js") as Record<string, unknown>;
    const voiceFixtures: Record<string, unknown> = await import("../../dist/voice/fixtures.js") as Record<string, unknown>;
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
