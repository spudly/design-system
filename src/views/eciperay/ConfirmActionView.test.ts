/** Per-module tests split from TitledBannerViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as titledBannerViewsVoice from "../../../test/titledBannerViewsVoiceShared.js";

void test("ConfirmActionView reads no voice slots — its title and labels are caller-supplied", async () => {
  const { loadRuntime, render, noop } = titledBannerViewsVoice;
  const { h, ConfirmActionView } = await loadRuntime();
  // The dialog's content does not SSR-render (it portals in
  // when open), so the runtime form of the exception here is
  // that rendering the view with NO provider does not throw
  // the voice fail-fast error — a view reading voice slots
  // would throw it during render.
  await render(
    h(ConfirmActionView, {
      open: true,
      onOpenChange: noop,
      title: "Delete this recipe?",
      confirmLabel: "Delete it",
      onConfirm: noop,
    }),
    false,
  );
});
