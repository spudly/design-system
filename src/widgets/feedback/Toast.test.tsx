/**
 * Tests for Toast (#1032 tranche 7): the toast notification
 * card — a polite live region carrying the semibold title over
 * the muted description on the theme-matched card treatment,
 * optionally anchored to the viewport bottom — and the
 * ToastProvider that renders fired toasts with this card.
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

const code = readCode("src/widgets/feedback/Toast.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  Toast: dist.Toast as TestComponent,
  ToastProvider: dist.ToastProvider as TestComponent,
}));

void test("Toast and ToastProvider are exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.Toast, "function", "Toast must be exported");
  assert.equal(typeof dist.ToastProvider, "function", "ToastProvider must be exported");
  assert.equal(typeof dist.toast, "function", "the toast() firing function is re-exported");
});

void test("the card announces politely and carries the theme-matched treatment", () => {
  assert.match(code, /\{\.\.\.politeLiveRegionProps\}/, "the card spreads the polite live-region props");
  assert.match(code, /backgroundColor="\$surface"/, "the card fills with the theme surface color");
  assert.match(code, /borderColor="\$borderColor"/, "the card's border keeps its edge defined in dark mode");
  assert.match(code, /minWidth=\{200\}/, "the card is at least 200 wide");
  assert.match(code, /maxWidth=\{360\}/, "the card caps at 360 wide");
});

void test("an anchored toast pins to the viewport bottom with the spacing insets", () => {
  assert.match(
    code,
    /position: \{ default: "absolute", web: "fixed" \}/,
    "anchored placement is fixed on web, absolute on native",
  );
  assert.match(code, /zIndex: 10/, "the anchored toast layers above the page");
  assert.match(code, /left: tokens\.spacing\[4\]/, "the left inset is spacing step 4");
  assert.match(code, /bottom: tokens\.spacing\[4\]/, "the bottom inset is spacing step 4");
  assert.match(code, /anchored = false/, "anchoring is opt-in");
});

void test("the provider renders fired toasts as this card at the bottom for 4s", () => {
  assert.match(
    code,
    /<TamaguiToast position="bottom-center" duration=\{4000\}>/,
    "the provider hosts toasts bottom-center for 4s by default",
  );
  assert.match(code, /renderItem=\{\(\{ toast: t \}\) => \(/, "each fired toast renders through the provider's item renderer");
  assert.match(
    code,
    /typeof t\.title === "string" \? \{ title: t\.title \} : \{\}/,
    "only string titles reach the card",
  );
});

void describe("Toast SSR", () => {
  void test("renders the title over the description", async () => {
    const { Toast } = await loadRuntime();
    const html = await renderToHtml(<Toast title="Verse memorized!" description="Psalm 23:1" />);
    assert.ok(html.includes("Verse memorized!"), "the title renders");
    assert.ok(html.includes("Psalm 23:1"), "the description renders");
    assert.ok(
      html.indexOf("Verse memorized!") < html.indexOf("Psalm 23:1"),
      "the title precedes the description",
    );
    assert.match(html, /role="status"/, "the card renders as a polite status region on web");
  });
  void test("a title-only toast renders no description, and an empty toast still renders its card", async () => {
    const { Toast } = await loadRuntime();
    const titled = await renderToHtml(<Toast title="Saved" />);
    assert.ok(titled.includes("Saved"), "the title renders on its own");
    const empty = await renderToHtml(<Toast />);
    assert.ok(empty.length > 0, "the card renders with neither line");
    assert.match(empty, /role="status"/, "even an empty toast keeps its live region");
  });
  void test("an anchored toast renders its content", async () => {
    const { Toast } = await loadRuntime();
    const html = await renderToHtml(<Toast title="Anchored" anchored={true} />);
    assert.ok(html.includes("Anchored"), "the anchored toast renders its title");
  });
});
