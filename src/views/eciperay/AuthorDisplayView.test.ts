/** Per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";

void test("AuthorDisplayView renders its defaults from the voice object, and caller props win", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, AuthorDisplayView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.authorDisplayView;
  const base = {
    settings: { displayName: "Jamie Cook", showOnPublicRecipes: true },
    onChange: noop,
    onSave: noop,
  };
  const html = await renderWithVoice(h(AuthorDisplayView, base));
  for (const slot of [
    "title",
    "displayNameLabel",
    "displayNamePlaceholder",
    "hint",
    "showNameLabel",
    "saveLabel",
  ]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const caller = await renderWithVoice(h(AuthorDisplayView, { ...base, title: "Caller title" }));
  assert.ok(caller.includes("Caller title"), "a caller-passed title wins over the voice default");
  assert.ok(!caller.includes(v.title), "the voice default is displaced by the caller prop");
});
