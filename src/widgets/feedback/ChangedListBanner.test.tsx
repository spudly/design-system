/** Per-module tests split from TitledBannerViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as titledBannerViewsVoice from "../../../test/titledBannerViewsVoiceShared.js";
import * as formComponents from "../../../test/formComponentsShared.js";

void test("ChangedListBanner renders its Revert action from the voice object", async () => {
  const { loadRuntime, render, noop } = titledBannerViewsVoice;
  const { h, ChangedListBanner, fixtureVoice } = await loadRuntime();
  const html = await render(h(ChangedListBanner, { label: "3 changes", onRevert: noop }));
  assert.ok(
    html.includes(fixtureVoice.changedListBanner.revertLabel),
    "the revert label renders from the voice object",
  );
});

void test("SSR: ChangedListBanner offers its revert only when given one", async () => {
  const { loadRuntime, renderWithVoice } = formComponents;
  const { ChangedListBanner } = await loadRuntime();
  const withRevert = await renderWithVoice(
    <ChangedListBanner label="3 changes" onRevert={() => null} />,
  );
  assert.ok(withRevert.includes("3 changes"), "the summary line renders");
  assert.ok(withRevert.includes("Revert"), "the revert action renders when given one");
  const withoutRevert = await renderWithVoice(<ChangedListBanner label="3 changes" />);
  assert.ok(!withoutRevert.includes("Revert"), "no revert action renders without one");
});

void test("ChangedListBanner is exported from the built internal dist surface", () => {
  const { dist } = formComponents;
  assert.equal(typeof dist.ChangedListBanner, "function", "ChangedListBanner must be a runtime export");
});

void test("ChangedListBannerProps is a type-only export from its built internal barrel", () => {
  const { readDistTypes, homeOf } = formComponents;
  const barrel = readDistTypes(`dist/${homeOf("ChangedListBanner")}/index.d.ts`);
  assert.match(barrel, new RegExp(String.raw`export \{[^}]*type ChangedListBannerProps[^}]*\}`));
});
