/** Shared harness for the per-module tests split from StandalonePagesVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadVoicePagesRuntime, type VoicePagesRuntime } from "./ssrRuntime.js";

/**
 * Voice-slot contract for the standalone pages (#539 tranche
 * 3c; #733 tranche 4b).
 *
 * Converted from source scans to runtime checks: each page is
 * SSR-rendered against the built output under a voice whose
 * tested slots carry sentinel strings, in the state that
 * renders each slot, and the rendered output is asserted to
 * carry the sentinels — so
 * ManualEntryPage's heading; and LegalDocumentPage's
 * last-updated line provably come from the app-supplied voice
 * object, not from strings baked into the page (the DS ships
 * no default strings). Nothing was deleted
 * in this conversion: a hard-coded literal would render
 * instead of the sentinel and fail the test.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both). Page modules are
 * imported individually from dist/pages — the pages barrel also
 * exports pages that import react-native directly, which plain
 * Node cannot load.
 */


type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type FixtureVoice = Record<string, Record<string, unknown>>;

type Runtime = VoicePagesRuntime<{ ManualEntryPage: TestComponent; LegalDocumentPage: TestComponent }, FixtureVoice>;

let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoicePagesRuntime(["eciperay/ManualEntryPage", "eciperay/LegalDocumentPage"].map((name) => `pages/${name}`));
  return runtimePromise;
}

export const noop = () => {
  /* noop */
};


