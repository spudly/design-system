/** Shared harness for the per-module tests split from WidgetFallbacksVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadVoiceDistRuntime, type VoiceDistRuntime } from "./ssrRuntime.js";

/**
 * Voice-slot contract for the remaining widget literals
 * (#539 tranche 1f; #733 tranche 4b).
 *
 * Converted from source scans to runtime checks: each widget
 * is SSR-rendered against the built output under a voice whose
 * tested slots carry sentinel strings, in the state that
 * renders each slot, and the rendered output is asserted to
 * carry the sentinels — so AutocompletePicker's search
 * defaults and announcements, Alert's and FixedActionBanner's
 * dismiss labels, BulkSelectToolbar's search placeholder and
 * selection count, and the form-field fallbacks
 * (CheckboxSelectList, SelectField, ColorPickerField,
 * StarRatingInput) provably come from the
 * app-supplied voice object, not from strings baked into the
 * widget (the DS ships no default strings). Function slots are
 * replaced by sentinel functions, so their outputs are checked
 * the same way: a hard-coded literal would render instead of
 * the sentinel and fail the test.
 *
 * Deleted in the conversion (not runtime-observable here):
 * SelectField's selectOptionLabel source pin — that slot is
 * the aria-label of the touch-platform Sheet (`Adapt
 * platform="touch"`), which web SSR never renders, so no
 * server-rendered output can observe it; SelectField's
 * placeholder slot is covered at runtime above.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */


export type TestComponent = import("react").ComponentType<Record<string, unknown>>;

export type FixtureVoice = Record<string, Record<string, unknown>>;

export type Runtime = VoiceDistRuntime<{ AutocompletePicker: TestComponent; Alert: TestComponent; FixedActionBanner: TestComponent; BulkSelectToolbar: TestComponent; CheckboxSelectList: TestComponent; SelectField: TestComponent; ColorPickerField: TestComponent; StarRatingInput: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoiceDistRuntime(["AutocompletePicker", "Alert", "FixedActionBanner", "BulkSelectToolbar", "CheckboxSelectList", "SelectField", "ColorPickerField", "StarRatingInput"]);
  return runtimePromise;
}

export const noop = () => {
  /* noop */
};

export const pickerSentinels = {
  searchPlaceholder: "SENT search placeholder",
  searchLabel: "SENT search label",
  searchingLabel: "SENT searching",
  noResultsMessage: "SENT no results",
  resultsAvailableLabel: (count: number) => `SENT ${count} results available`,
  removeLabel: "SENT remove",
  removeItemLabel: (label: string) => `SENT remove ${label}`,
};

export const pickerBase = {
  onSearchTextChange: noop,
  onSelectResult: noop,
  onRemoveSelectedItem: noop,
};

