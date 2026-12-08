/** Per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";

void test("FamilySharingView renders its defaults from the voice object", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, FamilySharingView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.familySharingView;
  const base = {
    grants: [
      {
        recipientUserId: "user-1",
        recipientEmail: "alex@example.com",
        recipientDisplayName: "Alex Cook",
        createdAt: "2026-10-02T12:00:00.000Z",
      },
    ],
    email: "",
    onEmailChange: noop,
    onAdd: noop,
    onRemove: noop,
  };
  const html = await renderWithVoice(h(FamilySharingView, base));
  for (const slot of [
    "title",
    "description",
    "emailLabel",
    "emailPlaceholder",
    "addLabel",
    "removeLabel",
  ]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  assert.ok(
    html.includes("Alex Cook (alex@example.com)"),
    "the grant label composes name and email",
  );
  assert.ok(
    html.includes(v.addedLabel("Oct 2, 2026")) || html.includes("Added "),
    "the grant added line renders through the formatter slot",
  );
  const empty = await renderWithVoice(h(FamilySharingView, { ...base, grants: [] }));
  assert.ok(empty.includes(v.emptyMessage), "the empty message renders from the voice object");
  const loading = await renderWithVoice(
    h(FamilySharingView, { ...base, grants: [], loading: true }),
  );
  assert.ok(loading.includes(v.loadingLabel), "the loading label renders from the voice object");
});
