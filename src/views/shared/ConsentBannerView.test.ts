/** Per-module tests split from TitledBannerViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as titledBannerViewsVoice from "../../../test/titledBannerViewsVoiceShared.js";

void test("ConsentBannerView renders its defaults from the voice object", async () => {
  const { loadRuntime, render, noop } = titledBannerViewsVoice;
  const { h, ConsentBannerView, fixtureVoice } = await loadRuntime();
  const html = await render(
    h(ConsentBannerView, {
      messageBeforeLink: "We use cookies as described in our ",
      linkLabel: "privacy policy",
      linkHref: "/privacy",
      messageAfterLink: ".",
      onAccept: noop,
      onDecline: noop,
    }),
  );
  assert.ok(html.includes(fixtureVoice.consentBannerView.acceptLabel), "the accept label renders");
  assert.ok(
    html.includes(fixtureVoice.consentBannerView.declineLabel),
    "the decline label renders",
  );
});
