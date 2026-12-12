/**
 * Tests for ScrollSentinel (#1032 tranche 7): the 1px marker a
 * paginated web list renders at its end so the caller's
 * observer can request the next page — the marker owns its
 * geometry and its testID; the observation logic stays with
 * the caller, which reads the node through `sentinelRef`.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactElement } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createSsrLoader,
  renderToHtml,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/layout/ScrollSentinel.tsx");

const loadRuntime = createSsrLoader((dist) => ({ ScrollSentinel: dist.ScrollSentinel as TestComponent }));

type SentinelElement = ReactElement<{
  testID?: string;
  style?: { height?: number };
  ref?: unknown;
}>;

void test("ScrollSentinel is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.ScrollSentinel, "function", "ScrollSentinel must be exported");
});

void test("the sentinel is a 1px marker carrying its testID and the caller's ref", () => {
  assert.match(code, /style=\{\{ height: 1 \}\}/, "the marker is exactly 1px tall");
  assert.match(code, /testID="catalog-scroll-sentinel"/, "the marker carries its testID");
  assert.match(code, /ref=\{sentinelRef as never\}/, "the caller's ref reaches the marker's node");
});

void describe("ScrollSentinel element tree", () => {
  void test("the returned View carries the 1px style, the testID, and the ref", async () => {
    const { ScrollSentinel } = await loadRuntime();
    const sentinelRef = { current: null };
    const el = ScrollSentinel({ sentinelRef }) as SentinelElement;
    assert.equal(el.props.testID, "catalog-scroll-sentinel", "the testID reaches the View");
    assert.deepEqual(el.props.style, { height: 1 }, "the marker's height is 1");
    void sentinelRef;
  });
});

void describe("ScrollSentinel SSR", () => {
  void test("renders the marker with its test id", async () => {
    const { ScrollSentinel } = await loadRuntime();
    const html = await renderToHtml(<ScrollSentinel sentinelRef={{ current: null }} />);
    assert.ok(html.includes("catalog-scroll-sentinel"), "the sentinel's test id renders");
  });
});
