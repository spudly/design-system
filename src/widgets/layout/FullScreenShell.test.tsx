/**
 * Tests for FullScreenShell (#1032 tranche 7): the full-screen
 * page frame for pages that take over the whole screen and
 * render no footer — on web a column bounded to the full
 * viewport (100dvh) around a positioned, growing content
 * region; on native the bounded flex frame itself.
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

const code = readCode("src/widgets/layout/FullScreenShell.tsx");

const loadRuntime = createSsrLoader((dist) => ({ FullScreenShell: dist.FullScreenShell as TestComponent }));

void test("FullScreenShell is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.FullScreenShell, "function", "FullScreenShell must be exported");
});

void test("the web shell bounds to the viewport and the native shell is the flex frame", () => {
  assert.match(code, /<Col minHeight="100dvh">/, "the web frame is bounded to the full viewport");
  assert.match(
    code,
    /<Col grow shrink position="relative">/,
    "the content region grows, shrinks, and anchors absolute children",
  );
  assert.match(code, /if \(!isWeb\) \{/, "native takes the bounded flex frame with no viewport bound");
  assert.match(code, /children: ReactNode/, "the shell takes only its content");
});

void describe("FullScreenShell SSR", () => {
  void test("renders the full-screen content", async () => {
    const { FullScreenShell } = await loadRuntime();
    const html = await renderToHtml(<FullScreenShell>{<span>{"Cooking mode"}</span>}</FullScreenShell>);
    assert.ok(html.includes("Cooking mode"), "the screen's content renders inside the shell");
  });
});
