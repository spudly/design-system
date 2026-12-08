/** Shared harness for the per-module tests split from UtilityPagesVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import { sentinelVoice, renderWithVoice, loadVoicePagesRuntime, type VoicePagesRuntime } from "./ssrRuntime.js";

/**
 * Voice-slot contract for the utility pages (#539 tranche 3b;
 * #733 tranche 4b).
 *
 * Converted from source scans to runtime checks: each page is
 * SSR-rendered against the built output under a voice whose
 * tested slots carry sentinel strings, in the state that
 * renders each slot, and the rendered output is asserted to
 * carry the sentinels — so FeedbackPage's title, hint,
 * submitted thanks, field labels and placeholders, bug
 * checkbox, and submit actions; ConsentPreferencesPage's card
 * title, description / hint defaults, current-choice line, and
 * action labels; and RouteErrorPage's per-variant title /
 * message defaults and home-link label provably come from the
 * app-supplied voice object, not from strings baked into the
 * page (the DS ships no default strings). Caller-passed props
 * still win over the voice defaults on ConsentPreferencesPage
 * and RouteErrorPage.
 *
 * Deleted in the conversion (not runtime-observable):
 * AuthConfirmationPage's prop-type source pins (`title: string`,
 * `body: string`, `backLabel?: string`) — type forms are
 * enforced by the TypeScript build, not a test (Stephen,
 * 2026-11-20: types need no dedicated tests). The page's
 * runtime contract — it renders exactly the caller-supplied
 * title, body, and back label — is asserted by rendering it.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both). Page modules are
 * imported individually from dist/pages — the pages barrel also
 * exports pages that import react-native directly, which plain
 * Node cannot load.
 */


export type TestComponent = import("react").ComponentType<Record<string, unknown>>;

export type FixtureVoice = Record<string, Record<string, unknown>>;

export type Runtime = VoicePagesRuntime<{ FeedbackPage: TestComponent; ConsentPreferencesPage: TestComponent; RouteErrorPage: TestComponent; AuthConfirmationPage: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoicePagesRuntime(["eciperay/FeedbackPage", "eciperay/ConsentPreferencesPage", "eciperay/RouteErrorPage", "eciperay/AuthConfirmationPage"].map((name) => `pages/${name}`));
  return runtimePromise;
}

export const noop = () => {
  /* noop */
};

export const feedbackSentinels = {
  title: "SENT feedback title",
  description: "SENT feedback description",
  submittedMessage: "SENT submitted message",
  messageLabel: "SENT message label",
  messagePlaceholder: "SENT message placeholder",
  replyEmailLabel: "SENT reply email label",
  replyEmailPlaceholder: "SENT reply email placeholder",
  bugLabel: "SENT bug label",
  submitLabel: "SENT submit label",
  submitPendingLabel: "SENT submit pending label",
};

export const feedbackBase = {
  message: "",
  onMessageChange: noop,
  replyEmail: "",
  onReplyEmailChange: noop,
  isBug: false,
  onIsBugChange: noop,
  onSubmit: noop,
};

export const consentSentinels = {
  title: "SENT consent title",
  description: "SENT consent description",
  hint: "SENT consent hint",
  currentChoiceLabel: "SENT current choice:",
  acceptedLabel: "SENT accepted",
  declinedLabel: "SENT declined",
  notSetLabel: "SENT not set",
  acceptLabel: "SENT accept",
  declineLabel: "SENT decline",
  withdrawLabel: "SENT withdraw",
};

export const consentBase = { onAccept: noop, onDecline: noop, onWithdraw: noop };

export const routeErrorSentinels = {
  notFoundTitle: "SENT not-found title",
  notFoundMessage: "SENT not-found message",
  errorTitle: "SENT error title",
  errorMessage: "SENT error message",
  homeLabel: "SENT home label",
};

