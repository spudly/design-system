/**
 * Tests for BulletList (#1032 tranche 6): the bulleted prose list.
 *
 * Pins the steps-file contract (BulletList.test.steps.md): one
 * bullet glyph beside each item's flexing text, items in the
 * caller's order, and list/listitem roles on web — asserted on
 * the SSR output, with the source shape pinned where SSR cannot
 * observe styled props.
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

const code = readCode("src/widgets/data/BulletList.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type Runtime = SsrComponentRuntime<{ BulletList: TestComponent }>;
let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadSsrComponentRuntime((dist) => ({
    BulletList: dist.BulletList as TestComponent,
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("BulletList is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.BulletList, "function", "BulletList must be exported");
});

void test("BulletList renders one bulleted row per item, in order", () => {
  assert.match(code, /items: ReactNode\[\];/, "items are caller-supplied nodes");
  assert.match(code, /items\.map\(\(item, index\) =>/, "one row per item");
  assert.match(code, /<Text>\{"•"\}<\/Text>/, "each row carries the bullet glyph");
  assert.match(code, /<Text flex=\{1\}>\{item\}<\/Text>/, "the item node flexes beside the bullet");
  assert.match(code, /<Col gap="s" \{\.\.\.listRoleProps\}>/, "the list carries list semantics on web");
  assert.match(
    code,
    /<Row key=\{index\} gap="s" \{\.\.\.listItemRoleProps\}>/,
    "each row carries listitem semantics",
  );
});

void describe("BulletList SSR", () => {
  void test("renders every item with a bullet, preserving order", async () => {
    const { BulletList } = await loadRuntime();
    const html = await renderToHtml(<BulletList items={["Alpha item", "Beta item"]} />);
    assert.ok(html.includes("Alpha item"), "first item renders");
    assert.ok(html.includes("Beta item"), "second item renders");
    assert.ok(html.indexOf("Alpha item") < html.indexOf("Beta item"), "order is preserved");
    assert.equal(html.split("•").length - 1, 2, "one bullet glyph per item");
    assert.match(html, /role="list"/, "the list role renders on web");
    assert.match(html, /role="listitem"/, "listitem roles render on web");
  });
  void test("an empty items list renders no bullets", async () => {
    const { BulletList } = await loadRuntime();
    const html = await renderToHtml(<BulletList items={[]} />);
    assert.ok(!html.includes("•"), "no bullet renders for an empty list");
  });
});
