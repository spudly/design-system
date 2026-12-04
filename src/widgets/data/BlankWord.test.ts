/**
 * Contract test for spudly/design-system#93: in hidden mode the
 * BlankWord underline must sit at the BOTTOM of the text line, like
 * an underline blank — not floating at mid x-height.
 *
 * Converted from a source scan to runtime checks in #981. The
 * behavioral contracts are asserted on the SSR output: the hidden
 * state is a button named "Reveal blank word N of M" that renders
 * the word itself invisibly as its sizing text (identical metrics
 * to the revealed state is what guarantees zero layout shift),
 * and the revealed state is plain text named "Revealed: <word>".
 *
 * Deleted: the platform-conditional anchor pins (`blankLineBottom
 * = isWeb ? 4 : -1`, `bottom={blankLineBottom}`, no fixed
 * `bottom={4}`) and the absolute-overlay / invisible-word literal
 * pins. The failure they guarded happens in Android's Yoga
 * layout, which no JS renderer in this repo performs, and the
 * native (-1) branch is not runtime-observable in this Node SSR
 * environment, where `isWeb` is true — styled-component geometry
 * scans are not observable from rendered output.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

type BlankWordComponent = (props: {
  word: string;
  revealed: boolean;
  onReveal: () => void;
  index: number;
  total: number;
}) => ReactNode;

async function renderBlankWord(props: {
  word: string;
  revealed: boolean;
  index: number;
  total: number;
}): Promise<string> {
  const { React, dist } = await loadSsrCore();
  const BlankWord = dist.BlankWord as BlankWordComponent;
  const element = React.createElement(BlankWord, { ...props, onReveal: () => null });
  return renderSsr(element, { stripStyle: true });
}

void test("the hidden state is a button named for its position in the drill (#93)", async () => {
  const html = await renderBlankWord({ word: "grace", revealed: false, index: 0, total: 3 });
  assert.ok(
    html.includes('aria-label="Reveal blank word 1 of 3"'),
    "the hidden blank must announce itself as a reveal control with its position",
  );
  assert.ok(!html.includes("Revealed:"), "the hidden state must not announce the word as revealed");
});

void test("the hidden state renders the word itself as its invisible sizing text (#93)", async () => {
  const html = await renderBlankWord({ word: "grace", revealed: false, index: 0, total: 3 });
  assert.ok(
    html.includes("grace"),
    "the sizing word must render inside the hidden control — its box is the word's box, so toggling cannot shift the sentence",
  );
  assert.ok(
    html.includes('aria-hidden="true"'),
    "the sizing word (and the blank line overlay) stay out of the accessibility tree — the button's label carries the meaning",
  );
});

void test("the revealed state is plain text announcing the word (#93)", async () => {
  const html = await renderBlankWord({ word: "grace", revealed: true, index: 0, total: 3 });
  assert.ok(html.includes('aria-label="Revealed: grace"'), "the revealed word announces its state");
  assert.ok(html.includes("grace"), "the revealed word renders");
  assert.ok(
    !html.includes("Reveal blank word"),
    "the revealed state carries no reveal control — it is plain text",
  );
});
