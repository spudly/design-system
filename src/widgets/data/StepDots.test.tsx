/**
 * Tests for StepDots (#1032 tranche 6): the progress dot row —
 * progressbar semantics with a clamped 1-based current step,
 * only the current dot filled.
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

const code = readCode("src/widgets/data/StepDots.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type Runtime = SsrComponentRuntime<{ StepDots: TestComponent }>;
let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadSsrComponentRuntime((dist) => ({
    StepDots: dist.StepDots as TestComponent,
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("StepDots is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.StepDots, "function", "StepDots must be exported");
});

void test("StepDots clamps the active index and fills only the current dot", () => {
  assert.match(
    code,
    /Math\.min\(Math\.max\(activeIndex, 0\), Math\.max\(count - 1, 0\)\)/,
    "the active index clamps into range",
  );
  assert.match(
    code,
    /label \?\? `Step \$\{safeIndex \+ 1\} of \$\{count\}`/,
    "the default label names the clamped step",
  );
  assert.match(code, /accessibilityRole: "progressbar"/, "the row carries progressbar semantics");
  assert.match(
    code,
    /accessibilityValue: \{ min: 1, max: count, now: safeIndex \+ 1 \}/,
    "the progress value reports the clamped step",
  );
  assert.match(
    code,
    /backgroundColor=\{active \? "\$primary" : tokens\.colors\.gray\.gray4\}/,
    "only the active dot is primary-filled",
  );
  assert.match(code, /aria-hidden/, "individual dots are hidden from assistive tech");
});

void describe("StepDots SSR", () => {
  void test("announces the current step through its progressbar semantics", async () => {
    const { StepDots } = await loadRuntime();
    const html = await renderToHtml(<StepDots count={5} activeIndex={2} />);
    assert.match(html, /role="progressbar"/, "the progressbar role renders");
    assert.ok(html.includes('aria-label="Step 3 of 5"'), "the default label names step 3 of 5");
    assert.match(html, /aria-valuenow="3"/, "the current value is the 1-based active step");
    assert.match(html, /aria-valuemax="5"/, "the maximum is the dot count");
  });
  void test("a caller label wins and an out-of-range index clamps", async () => {
    const { StepDots } = await loadRuntime();
    const labelled = await renderToHtml(<StepDots count={3} activeIndex={0} label="Round 1 of 3" />);
    assert.ok(labelled.includes('aria-label="Round 1 of 3"'), "the caller label is used verbatim");
    const clamped = await renderToHtml(<StepDots count={5} activeIndex={99} />);
    assert.ok(clamped.includes('aria-label="Step 5 of 5"'), "an over-range index clamps to the last step");
    assert.match(clamped, /aria-valuenow="5"/, "the clamped value is announced");
    const under = await renderToHtml(<StepDots count={5} activeIndex={-2} />);
    assert.ok(under.includes('aria-label="Step 1 of 5"'), "a negative index clamps to the first step");
  });
});
