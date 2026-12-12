/**
 * Tests for Collapsible (#1032 tranche 8): the animated
 * expand/collapse container — content stays mounted in both
 * states (measured through onLayout), the closed frame is
 * height 0 and clips, closed content is aria-hidden AND
 * inert on web (so focusable descendants leave the Tab
 * sequence), and the height animates through Tamagui's
 * `transition` prop, never `animation` (#457).
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/overlays/Collapsible.tsx");

const loadRuntime = createSsrLoader((dist) => ({ Collapsible: dist.Collapsible as TestComponent }));

void test("Collapsible is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.Collapsible, "function", "Collapsible must be exported");
});

void test("the frame animates its measured height through transition, not animation (source)", () => {
  assert.match(
    code,
    /<Col overflow="hidden" transition="fast" height=\{isOpen \? \(contentHeight \?\? undefined\) : 0\}>/,
    "open height is the measured content height; closed is 0; the driver is transition",
  );
  assert.ok(!code.includes("animation="), "the animation prop never returns (#457)");
  assert.match(
    code,
    /setContentHeight\(event\.nativeEvent\.layout\.height\)/,
    "the content height is measured through onLayout",
  );
  assert.match(code, /const \[contentHeight, setContentHeight\] = useState<number \| null>\(null\);/, "unmeasured content renders at natural height");
});

void test("closed content leaves the accessibility tree and the Tab sequence (source)", () => {
  assert.match(code, /aria-hidden=\{!isOpen\}/, "closed content is aria-hidden");
  assert.match(
    code,
    /isWeb && !isOpen \? \(\{ inert: true \} as const\) : \(\{\} as const\)/,
    "closed content is inert on web only",
  );
  assert.match(code, /\{\.\.\.inertPropsWhenClosed\(isOpen\)\}/, "the inert spread rides the content wrapper");
});

void describe("Collapsible SSR", () => {
  void test("closed content stays mounted but aria-hidden", async () => {
    const { Collapsible } = await loadRuntime();
    const html = await renderToHtml(
      <Collapsible>
        <span>Hidden body copy</span>
      </Collapsible>,
    );
    assert.ok(html.includes("Hidden body copy"), "closed content stays mounted to be measured");
    assert.match(html, /aria-hidden="true"/, "closed content leaves the accessibility tree");
  });

  void test("open content renders visible to accessibility", async () => {
    const { Collapsible } = await loadRuntime();
    const html = await renderToHtml(
      <Collapsible isOpen={true}>
        <span>Shown body copy</span>
      </Collapsible>,
    );
    assert.ok(html.includes("Shown body copy"), "open content renders");
    assert.match(html, /aria-hidden="false"/, "open content stays in the accessibility tree");
  });
});
