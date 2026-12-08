/**
 * Contract tests for Alert (#208): the single inline message component
 * consolidating InlineAlert and DismissibleBanner (Stephen's direction
 * on PR #193). The contracts pinned here:
 * 1. Alert is exported from the built widgets barrel; the two old
 *    components are gone from the built surface.
 * 2. Live-region semantics follow severity: error/warning announce via
 *    role="alert", info/success politely via role="status".
 * 3. The dismiss button renders only when `dismissible` is set AND an
 *    `onDismiss` handler exists, named by the voice object's dismiss
 *    label.
 * 4. Content accepts both shapes: `children` (rich) wins over the
 *    `message` string; actions render as buttons.
 *
 * Converted from source scans to runtime checks in #981: the
 * export, live-region, dismiss, and content contracts are asserted
 * on the SSR-rendered output. Deleted: the severity-ramp source
 * pins (the ramps are styled-component geometry/tokens, not
 * observable from rendered output — the severity set itself is
 * exercised by rendering each severity), the dismiss treatment's
 * geometry pins (glyph size, corner offsets, 44px target — styled
 * geometry), the story source scan (story coverage is not
 * runtime-observable), and the in-repo consumer scan
 * (page-composition scans are pinned by the consumers' own tests).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import test from "node:test";

import { createElement } from "react";
import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import { loadSsrCore, loadVoiceRuntime, renderSsr, sentinelVoice, renderWithVoice  } from "../../../test/ssrRuntime.js";
import * as widgetFallbacksVoice from "../../../test/widgetFallbacksVoiceShared.js";

type TestComponent = (props: Record<string, unknown>, children?: ReactNode) => ReactNode;

const noop = () => {
  /* noop */
};

async function renderAlert(props: Record<string, unknown>, children?: ReactNode): Promise<string> {
  const { dist } = await loadSsrCore();
  const Alert = dist.Alert as TestComponent;
  return renderSsr(createElement(Alert, props, children), { voice: true });
}

void test("Alert is exported from the built barrel and the old components are removed", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(typeof dist.Alert, "function", "Alert must be exported");
  assert.equal(dist.InlineAlert, undefined, "InlineAlert must not be exported");
  assert.equal(dist.DismissibleBanner, undefined, "DismissibleBanner must not be exported");
});

void test("SSR: live region follows severity — alert role for error/warning, polite otherwise", async () => {
  for (const severity of ["error", "warning"]) {
    const html = await renderAlert({ severity, message: "Something happened" });
    assert.ok(html.includes('role="alert"'), `${severity} announces via role="alert"`);
  }
  for (const severity of ["info", "success"]) {
    const html = await renderAlert({ severity, message: "Something happened" });
    assert.ok(html.includes('role="status"'), `${severity} announces politely via role="status"`);
    assert.ok(!html.includes('role="alert"'), `${severity} must not use the alert role`);
  }
  const fallback = await renderAlert({ message: "Something happened" });
  assert.ok(fallback.includes('role="status"'), "the default severity is info (polite)");
});

void test("SSR: dismiss renders only when dismissible with a handler, named by the voice label", async () => {
  const { fixtureVoice } = await loadVoiceRuntime();
  const dismissLabel = (fixtureVoice as { alert: { dismissLabel: string } }).alert.dismissLabel;
  const withDismiss = await renderAlert({
    message: "Dismiss me",
    dismissible: true,
    onDismiss: noop,
  });
  assert.ok(
    withDismiss.includes(`aria-label="${dismissLabel}"`),
    "the dismiss button carries the voice dismiss label as its name",
  );
  const noHandler = await renderAlert({ message: "Dismiss me", dismissible: true });
  assert.ok(
    !noHandler.includes(`aria-label="${dismissLabel}"`),
    "dismissible without a handler renders no dismiss button",
  );
  const notDismissible = await renderAlert({ message: "Dismiss me", onDismiss: noop });
  assert.ok(
    !notDismissible.includes(`aria-label="${dismissLabel}"`),
    "a handler without dismissible renders no dismiss button",
  );
});

void test("SSR: content takes children over message, and actions render as buttons", async () => {
  const rich = await renderAlert({ message: "Plain message" }, "Rich content");
  assert.ok(rich.includes("Rich content"), "children render");
  assert.ok(!rich.includes("Plain message"), "children win over the message string");
  const plain = await renderAlert({ message: "Plain message" });
  assert.ok(plain.includes("Plain message"), "the message string renders on its own");
  const withActions = await renderAlert({
    message: "Try again?",
    actions: [{ label: "Retry now", onPress: noop }],
  });
  assert.ok(withActions.includes("Retry now"), "the action label renders");
  assert.ok(withActions.includes("<button"), "actions render as buttons");
});

void test("Alert and FixedActionBanner render their dismiss labels from the voice object", async () => {
  const { loadRuntime, noop } = widgetFallbacksVoice;
  const { h, Alert, FixedActionBanner, fixtureVoice } = await loadRuntime();
  const alertVoice = sentinelVoice(fixtureVoice, "alert", { dismissLabel: "SENT alert dismiss" });
  const alert = await renderWithVoice(
    h(Alert, { severity: "info", message: "Caller message", dismissible: true, onDismiss: noop }),
    alertVoice,
  );
  assert.ok(alert.includes("SENT alert dismiss"), "the alert dismiss name renders from the voice");
  const bannerVoice = sentinelVoice(fixtureVoice, "fixedActionBanner", {
    dismissLabel: "SENT banner dismiss",
  });
  const banner = await renderWithVoice(
    h(FixedActionBanner, { message: "Caller message", onDismiss: noop }),
    bannerVoice,
  );
  assert.ok(
    banner.includes("SENT banner dismiss"),
    "the banner dismiss label renders from the voice object",
  );
});
