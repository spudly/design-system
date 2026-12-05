/* eslint-disable test-colocation/exact-base-name -- multi-page voice test: it pins the voice slots of the standalone pages built on this directory's shared page modules together, so no single sibling module is its subject; colocated in src/pages/shared with the pages it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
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
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice, loadVoicePagesRuntime, type VoicePagesRuntime } from "../../../test/ssrRuntime.js";

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type FixtureVoice = Record<string, Record<string, unknown>>;

type Runtime = VoicePagesRuntime<{ PayPage: TestComponent; AddRecipeMenuPage: TestComponent; ManualEntryPage: TestComponent; LegalDocumentPage: TestComponent }, FixtureVoice>;

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoicePagesRuntime(["eciperay/PayPage", "eciperay/AddRecipeMenuPage", "eciperay/ManualEntryPage", "eciperay/LegalDocumentPage"].map((name) => `pages/${name}`));
  return runtimePromise;
}

const noop = () => {
  /* noop */
};

const paySentinels = {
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

void test("PayPage renders its unconfigured copy from the voice object", async () => {
  const { h, PayPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "payPage", paySentinels);
  const html = await renderWithVoice(h(PayPage, { status: "unconfigured" }), voice);
  assert.ok(html.includes(paySentinels.title), "the title renders from the voice object");
  assert.ok(
    html.includes(paySentinels.unconfiguredBody),
    "the unconfigured body renders from the voice object",
  );
});

void test("PayPage renders its needs-transaction copy and home default from the voice object", async () => {
  const { h, PayPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "payPage", paySentinels);
  const html = await renderWithVoice(
    h(PayPage, { status: "needs-transaction", homeHref: "/home" }),
    voice,
  );
  assert.ok(
    html.includes(paySentinels.needsTransactionTitle),
    "the needs-transaction title renders from the voice object",
  );
  assert.ok(
    html.includes(paySentinels.needsTransactionBody),
    "the needs-transaction body renders from the voice object",
  );
  assert.ok(
    html.includes(paySentinels.homeLabel),
    "the home-button default renders from the voice object",
  );
  const caller = await renderWithVoice(
    h(PayPage, { status: "needs-transaction", homeHref: "/home", homeLabel: "Caller home" }),
    voice,
  );
  assert.ok(caller.includes("Caller home"), "a caller-passed home label wins over the voice");
  assert.ok(!caller.includes(paySentinels.homeLabel), "the voice home default is not used");
});

void test("PayPage renders its opening label and message from the voice object", async () => {
  const { h, PayPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "payPage", paySentinels);
  const html = await renderWithVoice(h(PayPage, { status: "opening" }), voice);
  assert.ok(
    html.includes(paySentinels.openingLabel),
    "the opening spinner label renders from the voice object",
  );
  assert.ok(
    html.includes(paySentinels.openingMessage),
    "the opening message renders from the voice object",
  );
});

void test("PayPage renders its closed and error copy and retry actions from the voice object", async () => {
  const { h, PayPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "payPage", paySentinels);
  const closed = await renderWithVoice(h(PayPage, { status: "closed", onRetryPress: noop }), voice);
  assert.ok(closed.includes(paySentinels.closedBody), "the closed body renders from the voice");
  assert.ok(
    closed.includes(paySentinels.reopenLabel),
    "the reopen action renders from the voice object",
  );
  const error = await renderWithVoice(h(PayPage, { status: "error", onRetryPress: noop }), voice);
  assert.ok(error.includes(paySentinels.errorBody), "the error body renders from the voice");
  assert.ok(error.includes(paySentinels.retryLabel), "the retry action renders from the voice");
});

void test("AddRecipeMenuPage renders its title from the voice object", async () => {
  const { h, AddRecipeMenuPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "addRecipeMenuPage", { title: "SENT menu title" });
  const html = await renderWithVoice(h(AddRecipeMenuPage, { options: [] }), voice);
  assert.ok(html.includes("SENT menu title"), "the title renders from the voice object");
});

void test("ManualEntryPage renders its heading from the voice object", async () => {
  const { h, ManualEntryPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "manualEntryPage", { heading: "SENT manual heading" });
  const html = await renderWithVoice(h(ManualEntryPage, null, "Caller child content"), voice);
  assert.ok(html.includes("SENT manual heading"), "the heading renders from the voice object");
  assert.ok(html.includes("Caller child content"), "the caller-supplied children still render");
});

void test("LegalDocumentPage renders its last-updated line from the voice object", async () => {
  const { h, LegalDocumentPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "legalDocumentPage", {
    lastUpdatedLabel: (date: string) => `SENT updated ${date}`,
  });
  const html = await renderWithVoice(
    h(LegalDocumentPage, {
      title: "Terms",
      lastUpdated: "Jan 1, 2027",
      sections: [],
      brandLabel: "Brand",
      brandHref: "/",
      signInLabel: "Sign in",
      signInHref: "/sign-in",
    }),
    voice,
  );
  assert.ok(
    html.includes("SENT updated Jan 1, 2027"),
    "the last-updated line renders through the voice formatter",
  );
});
