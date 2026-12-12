/**
 * Tests for Divider (#1032 tranche 6): the hairline separator —
 * horizontal by default, vertical (and stretched) on request.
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

const code = readCode("src/widgets/data/Divider.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type Runtime = SsrComponentRuntime<{ Divider: TestComponent }>;
let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadSsrComponentRuntime((dist) => ({
    Divider: dist.Divider as TestComponent,
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("Divider is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.Divider, "function", "Divider must be exported");
});

void test("Divider defaults to horizontal and stretches only in its vertical form", () => {
  assert.match(code, /vertical = false/, "horizontal is the default orientation");
  assert.match(code, /vertical=\{vertical\}/, "the orientation reaches the separator");
  assert.match(
    code,
    /vertical \? \{ alignSelf: "stretch" as const \} : \{\}/,
    "a vertical divider stretches to the row's height; a horizontal one adds nothing",
  );
  assert.match(code, /borderColor: "\$borderColor"/, "the rule takes the theme border color");
});

void describe("Divider SSR", () => {
  void test("renders in both orientations", async () => {
    const { Divider } = await loadRuntime();
    const horizontal = await renderToHtml(<Divider />);
    assert.ok(horizontal.length > 0, "the horizontal divider renders");
    const vertical = await renderToHtml(<Divider vertical={true} />);
    assert.ok(vertical.length > 0, "the vertical divider renders");
  });
});
