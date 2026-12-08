/** Per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";
import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

void test("SubscriptionView renders its defaults from the voice object", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, SubscriptionView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.subscriptionView;
  const base = { onManage: noop, onRefresh: noop, portalUrl: "https://example.com/portal" };
  const html = await renderWithVoice(h(SubscriptionView, base));
  for (const slot of ["title", "manageLabel", "refreshLabel", "portalLabel"]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const pending = await renderWithVoice(
    h(SubscriptionView, { ...base, managePending: true, refreshPending: true }),
  );
  assert.ok(pending.includes(v.managePendingLabel), "the manage pending label renders");
  assert.ok(pending.includes(v.refreshPendingLabel), "the refresh pending label renders");
});

void test("T3 SSR: loading SubscriptionView and AccessTokensPanel hide their real content", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { SubscriptionView, AccessTokensPanel } = await loadRuntime();
  const subscription = await renderToHtml(
    <SubscriptionView
      planLabel="Secret Plus plan"
      statusText="Secret status line"
      onManage={noop}
      onRefresh={noop}
      portalUrl="https://example.com/portal"
      loading={true}
    />,
  );
  assert.ok(hiddenBones(subscription) > 0, "a loading SubscriptionView renders bones");
  assert.ok(!subscription.includes("Secret Plus plan"), "no real plan label while loading");
  assert.ok(!subscription.includes("Secret status line"), "no real status text while loading");
  assert.ok(!subscription.includes("Loading subscription"), "the spinner's loading line is gone");
  assert.match(subscription, /aria-busy/, "a loading SubscriptionView marks its region busy");
  const tokens = await renderToHtml(
    <AccessTokensPanel
      tokens={[]}
      tokenName=""
      onTokenNameChange={noop}
      onCreate={noop}
      createdSecret={null}
      onDismissSecret={noop}
      onRevoke={noop}
      loading={true}
    />,
  );
  assert.ok(
    hiddenBones(tokens) >= 9,
    "a loading AccessTokensPanel renders 3 dummy token rows' bones",
  );
  assert.ok(!tokens.includes("No tokens yet"), "the empty state does not show while loading");
  assert.match(tokens, /aria-busy/, "a loading AccessTokensPanel marks its region busy");
});
