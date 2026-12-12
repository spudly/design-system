/**
 * Tests for MetadataBadge (#1032 tranche 6): the one-line summary
 * pill that joins its present parts with " • " through Badge's
 * success tone, and renders nothing when no part is present.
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

const code = readCode("src/widgets/data/MetadataBadge.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type Runtime = SsrComponentRuntime<{ MetadataBadge: TestComponent }>;
let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadSsrComponentRuntime((dist) => ({
    MetadataBadge: dist.MetadataBadge as TestComponent,
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("MetadataBadge is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.MetadataBadge, "function", "MetadataBadge must be exported");
});

void test("MetadataBadge drops empty parts, joins with a bullet, and uses Badge's success tone", () => {
  assert.match(code, /part !== undefined && part !== ""/, "undefined and empty parts are dropped");
  assert.match(code, /if \(present\.length === 0\) \{\s+return null;/, "no present part renders nothing");
  assert.match(
    code,
    /<Badge tone="success">\{present\.join\(" • "\)\}<\/Badge>/,
    "present parts join with ' • ' inside a success Badge",
  );
});

void describe("MetadataBadge SSR", () => {
  void test("renders all present parts joined with the bullet separator", async () => {
    const { MetadataBadge } = await loadRuntime();
    const html = await renderToHtml(<MetadataBadge parts={["Weeknight", "45 min", "Serves 4"]} />);
    assert.ok(html.includes("Weeknight • 45 min • Serves 4"), "parts render joined in order");
  });
  void test("drops undefined and empty parts before joining", async () => {
    const { MetadataBadge } = await loadRuntime();
    const html = await renderToHtml(
      <MetadataBadge parts={[undefined, "45 min", "", "Serves 4"]} />,
    );
    assert.ok(html.includes("45 min • Serves 4"), "only present parts render, joined once");
    assert.ok(!html.includes("• •"), "dropped parts leave no empty segment");
  });
  void test("a single part renders without a separator and no parts render no badge text", async () => {
    const { MetadataBadge } = await loadRuntime();
    const single = await renderToHtml(<MetadataBadge parts={["Serves 4"]} />);
    assert.ok(single.includes("Serves 4"), "the single part renders");
    assert.ok(!single.includes("•"), "a single part carries no separator");
    const empty = await renderToHtml(<MetadataBadge parts={[undefined, ""]} />);
    assert.ok(!empty.includes("•"), "an all-empty parts list renders no badge content");
  });
});
