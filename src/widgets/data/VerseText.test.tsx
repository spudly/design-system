/**
 * Tests for VerseText (#1032 tranche 6): the serif long-form
 * reading block — the registered verse font at large size,
 * applied via the bare font name so Tamagui emits the font
 * context, with caller-passed props still winning.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  loadSsrComponentRuntime,
  renderSsr,
  type SsrComponentRuntime,
} from "../../../test/ssrRuntime.js";

const code = readCode("src/widgets/data/VerseText.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type Runtime = SsrComponentRuntime<{ VerseText: TestComponent }>;
let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadSsrComponentRuntime((dist) => ({
    VerseText: dist.VerseText as TestComponent,
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("VerseText is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.VerseText, "function", "VerseText must be exported");
});

void test("VerseText carries the verse font and large sizing, with caller props winning", () => {
  assert.match(code, /fontFamily: "\$verse"/, "the styled base requests the registered verse font");
  assert.match(code, /fontSize: tokens\.typography\.fontSize\.lg/, "verse text renders large");
  const bare = code.indexOf('fontFamily="verse"');
  const spread = code.indexOf("{...rest}", bare);
  assert.ok(
    bare !== -1 && spread > bare,
    "the bare verse font name precedes the caller spread, so a caller fontFamily still wins",
  );
});

void describe("VerseText SSR", () => {
  void test("renders its children as the reading block's text", async () => {
    const { VerseText } = await loadRuntime();
    const html = await renderToHtml(
      <VerseText>The LORD is my shepherd; I shall not want.</VerseText>,
    );
    assert.ok(
      html.includes("The LORD is my shepherd; I shall not want."),
      "the verse text renders",
    );
  });
});
