/** Shared harness for the per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import type { ReactNode } from "react";

import { loadVoiceDistRuntime, type VoiceDistRuntime } from "./ssrRuntime.js";

/**
 * Voice-slot pins for the account / profile views (#539 tranche 2b):
 * AccessTokensPanel's own chrome, and AccountDataView's,
 * FeedbackPreferenceView's, SubscriptionView's, and
 * TransferRecipesView's prop defaults come from the app-supplied
 * voice object — the DS ships no default strings. Caller-passed
 * props still win over the voice defaults.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 5: each view is SSR-rendered under the fixture
 * voice with no label props supplied, and the rendered output
 * is asserted to carry the fixture's slot strings; a second
 * render with a caller-passed label asserts the caller's prop
 * wins over the voice default. Slots that only render in a
 * particular state (a created secret, a pending action, an
 * open consent prompt) are asserted in that state.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */



type TestComponent = (props: Record<string, unknown>) => ReactNode;

type StringVoiceSection = Record<string, string>;

type FamilySharingVoice = StringVoiceSection & {
  addedLabel: (date: string) => string;
  removeLabelFor: (grantLabel: string) => string;
};

type ShowLessVoice = StringVoiceSection & {
  undoLabelFor: (recipeTitle: string) => string;
};

type HiddenRecipesVoice = StringVoiceSection & {
  unhideLabelFor: (recipeTitle: string) => string;
};

type FixtureVoice = {
  accessTokensPanel: StringVoiceSection;
  accountDataView: StringVoiceSection;
  feedbackPreferenceView: StringVoiceSection;
  authorDisplayView: StringVoiceSection;
  familySharingView: FamilySharingVoice;
  showLessView: ShowLessVoice;
  hiddenRecipesView: HiddenRecipesVoice;
  subscriptionView: StringVoiceSection;
  transferRecipesView: StringVoiceSection;
};

type TestRuntime = VoiceDistRuntime<{ AccessTokensPanel: TestComponent; AccountDataView: TestComponent; FeedbackPreferenceView: TestComponent; AuthorDisplayView: TestComponent; FamilySharingView: TestComponent; ShowLessView: TestComponent; HiddenRecipesView: TestComponent; SubscriptionView: TestComponent; TransferRecipesView: TestComponent }, FixtureVoice>;

let runtimePromise: Promise<TestRuntime> | undefined;
export function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= loadVoiceDistRuntime(["AccessTokensPanel", "AccountDataView", "FeedbackPreferenceView", "AuthorDisplayView", "FamilySharingView", "ShowLessView", "HiddenRecipesView", "SubscriptionView", "TransferRecipesView"]);
  return runtimePromise;
}

export const noop = () => {
  /* noop */
};

