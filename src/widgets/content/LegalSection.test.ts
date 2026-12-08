/** Per-module tests split from TitledBannerViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as titledBannerViewsVoice from "../../../test/titledBannerViewsVoiceShared.js";

void test("LegalSection reads no voice slots — its title is caller-supplied", async () => {
  const { loadRuntime, render } = titledBannerViewsVoice;
  const { h, LegalSection } = await loadRuntime();
  const html = await render(h(LegalSection, { title: "Legal" }, h("span", null, "Privacy")), false);
  assert.ok(html.includes("Legal"), "the caller title renders with no provider");
  assert.ok(html.includes("Privacy"), "the caller children render with no provider");
});
