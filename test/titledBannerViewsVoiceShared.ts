/** Shared harness for the per-module tests split from TitledBannerViewsVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadVoiceDistRuntime, type VoiceDistRuntime,  } from "./ssrRuntime.js";

/**
 * Voice-slot pins for the remaining titled and banner views
 * (#539 tranche 2e): ChangedListBanner's Revert action,
 * ConsentBannerView's accept / decline defaults,
 * InstallBannerView's dismiss default, and
 * RecipeExportPickerView's search-placeholder, empty-message,
 * and export-pending defaults come from the app-supplied voice
 * object — the DS ships no default strings. Caller-passed props
 * still win over the voice defaults. ConfirmActionView,
 * LegalSection, CatalogHeader, and AppTopBar are pinned as the
 * exceptions: their titles, labels, and messages are all
 * caller-supplied data with no hard-coded defaults, so they read
 * no voice slots.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 5: the voice views are SSR-rendered under the
 * fixture voice with no label props supplied and the rendered
 * output is asserted to carry the fixture's slot strings.
 * The exception views are rendered with NO provider: a view
 * that read voice slots would throw the fail-fast error, so
 * a successful render carrying only caller copy is the
 * runtime form of the exception.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */


export type TestComponent = import("react").ComponentType<Record<string, unknown>>;

export type FixtureVoice = {
  changedListBanner: { revertLabel: string };
  consentBannerView: { acceptLabel: string; declineLabel: string };
  installBannerView: { dismissLabel: string };
  recipeExportPickerView: {
    searchPlaceholder: string;
    emptyMessage: string;
    exportPendingLabel: string;
  };
};

export type Runtime = VoiceDistRuntime<{ ChangedListBanner: TestComponent; ConsentBannerView: TestComponent; InstallBannerView: TestComponent; RecipeExportPickerView: TestComponent; ConfirmActionView: TestComponent; LegalSection: TestComponent; CatalogHeader: TestComponent; AppTopBar: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoiceDistRuntime(["ChangedListBanner", "ConsentBannerView", "InstallBannerView", "RecipeExportPickerView", "ConfirmActionView", "LegalSection", "CatalogHeader", "AppTopBar"]);
  return runtimePromise;
}



export const noop = () => {
  /* noop */
};


export {renderFixtureVoiceSsr as render} from "./ssrRuntime.js";