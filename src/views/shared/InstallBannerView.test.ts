/** Per-module tests split from TitledBannerViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as titledBannerViewsVoice from "../../../test/titledBannerViewsVoiceShared.js";

void test("InstallBannerView renders its dismiss default from the voice object", async () => {
  const { loadRuntime, render, noop } = titledBannerViewsVoice;
  const { h, InstallBannerView, fixtureVoice } = await loadRuntime();
  const html = await render(
    h(InstallBannerView, {
      message: "Install the app for the best experience.",
      links: [],
      onDismiss: noop,
    }),
  );
  assert.ok(
    html.includes(fixtureVoice.installBannerView.dismissLabel),
    "the dismiss accessible name renders from the voice object",
  );
});
