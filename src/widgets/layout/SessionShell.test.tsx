/**
 * Tests for SessionShell (#1032 tranche 7): the frame for a
 * session screen — a recessed (gray1) page background, the
 * standard content padding, and a uniform section rhythm; in
 * the scrollable form the column composes ScrollRegion and
 * owns the end-of-scroll breathing room below the last block.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createSsrLoader,
  renderToHtml,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/layout/SessionShell.tsx");

const loadRuntime = createSsrLoader((dist) => ({ SessionShell: dist.SessionShell as TestComponent }));

void test("SessionShell is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.SessionShell, "function", "SessionShell must be exported");
});

void test("the shell frames every form on the recessed gray1 background with the l rhythm", () => {
  assert.match(code, /backgroundColor=\{tokens\.colors\.gray\.gray1\}/, "the frame's background is recessed gray1");
  assert.match(code, /<Col gap="l">\{children\}<\/Col>/, "the session's blocks sit at the l rhythm");
  assert.match(code, /<Spacer y="l" \/>/, "the shell owns the top inset");
  assert.match(code, /scrollable = false/, "the fixed column is the default form");
});

void test("the scrollable form composes ScrollRegion and owns the bottom breathing room", () => {
  assert.match(code, /<ScrollRegion>/, "the scrollable form delegates scrolling to ScrollRegion");
  assert.match(code, /<Spacer y="xxl" \/>/, "the scroll column ends with xxl breathing room");
  assert.match(
    code,
    /<Col grow shrink minHeight=\{0\} backgroundColor=\{tokens\.colors\.gray\.gray1\}>/,
    "the native scrollable frame is bounded so the region receives a definite height",
  );
});

void describe("SessionShell SSR", () => {
  void test("the fixed form renders the session's content", async () => {
    const { SessionShell } = await loadRuntime();
    const html = await renderToHtml(<SessionShell>{<span>{"Session start form"}</span>}</SessionShell>);
    assert.ok(html.includes("Session start form"), "the session content renders in the fixed frame");
  });
  void test("the scrollable form renders the session's content", async () => {
    const { SessionShell } = await loadRuntime();
    const html = await renderToHtml(
      <SessionShell scrollable={true}>{<span>{"Session transcript"}</span>}</SessionShell>,
    );
    assert.ok(html.includes("Session transcript"), "the session content renders in the scrollable frame");
  });
});
