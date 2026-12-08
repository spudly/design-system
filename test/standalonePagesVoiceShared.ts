/** Shared harness for the per-module tests split from StandalonePagesVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import { sentinelVoice, renderWithVoice, loadVoicePagesRuntime, type VoicePagesRuntime } from "./ssrRuntime.js";

/**
 * Voice-slot contract for the standalone pages (#539 tranche
 * 3c; #733 tranche 4b).
 *
 * Converted from source scans to runtime checks: each page is
 * SSR-rendered against the built output under a voice whose
 * tested slots carry sentinel strings, in the state that
 * renders each slot, and the rendered output is asserted to
 * carry the sentinels — so PayPage's per-status titles and
 * bodies, opening label and message, retry actions, and
 * home-button default; AddRecipeMenuPage's title;
 * ManualEntryPage's heading; and LegalDocumentPage's
 * last-updated line provably come from the app-supplied voice
 * object, not from strings baked into the page (the DS ships
 * no default strings). Caller-passed props still win over the
 * voice default on PayPage's home label. Nothing was deleted
 * in this conversion: a hard-coded literal would render
 * instead of the sentinel and fail the test.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both). Page modules are
 * imported individually from dist/pages — the pages barrel also
 * exports pages that import react-native directly, which plain
 * Node cannot load.
 */


export type TestComponent = import("react").ComponentType<Record<string, unknown>>;

export type FixtureVoice = Record<string, Record<string, unknown>>;

export type Runtime = VoicePagesRuntime<{ PayPage: TestComponent; AddRecipeMenuPage: TestComponent; ManualEntryPage: TestComponent; LegalDocumentPage: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoicePagesRuntime(["eciperay/PayPage", "eciperay/AddRecipeMenuPage", "eciperay/ManualEntryPage", "eciperay/LegalDocumentPage"].map((name) => `pages/${name}`));
  return runtimePromise;
}

export const noop = () => {
  /* noop */
};

export const paySentinels = {
  title: "SENT pay title",
  needsTransactionTitle: "SENT needs-transaction title",
  unconfiguredBody: "SENT unconfigured body",
  needsTransactionBody: "SENT needs-transaction body",
  openingLabel: "SENT opening label",
  openingMessage: "SENT opening message",
  closedBody: "SENT closed body",
  errorBody: "SENT error body",
  homeLabel: "SENT home label",
  reopenLabel: "SENT reopen label",
  retryLabel: "SENT retry label",
};

