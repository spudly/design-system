/**
 * Tests for UnifiedLandingPageShowcaseComparison (#1032
 * tranche 9): the before/after block — it renders through
 * the DS Switch, starting on the before side (label and
 * text), and the after side is what the switch's state
 * selects. The toggle itself is state the server renderer
 * cannot flip, so the initial render is pinned on the
 * captured element tree and in SSR output, and the toggle
 * wiring is pinned in source.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import { findAllByType } from "../../../test/elementTree.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  createDistModuleLoader,
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";
import { loadSsrCore } from "../../../test/ssrRuntime.js";

import type { UnifiedLandingPageFeatureComparison } from "./UnifiedLandingPageTypes.js";

const code = readCode("src/pages/eciperay/UnifiedLandingPageShowcaseComparison.tsx");

type ComparisonComponent = (props: {
  comparison: UnifiedLandingPageFeatureComparison;
}) => ReactNode;

const loadComparison = createDistModuleLoader(
  "pages/eciperay/UnifiedLandingPageShowcaseComparison",
  (mod) => ({
    UnifiedLandingPageShowcaseComparison:
      mod.UnifiedLandingPageShowcaseComparison as ComparisonComponent,
  }),
);

const loadSwitch = createSsrLoader((dist) => ({ Switch: dist.Switch as TestComponent }));

const comparisonFixture: UnifiedLandingPageFeatureComparison = {
  toggleLabel: "Toggle Sentinel",
  beforeLabel: "Before Label Sentinel",
  beforeText: "Before Text Sentinel",
  afterLabel: "After Label Sentinel",
  afterText: "After Text Sentinel",
};

/**
 * Capture the tree the comparison returns through a probe
 * render (the component holds useState, so it cannot be
 * bare-called): the probe invokes it under the server
 * renderer and stores the returned tree unrendered.
 */
async function captureTree(): Promise<{ type: unknown; props: Record<string, unknown> }> {
  const { UnifiedLandingPageShowcaseComparison } = await loadComparison();
  const { React, renderToString } = await loadSsrCore();
  let captured: ReactNode;
  function Probe(): null {
    captured = UnifiedLandingPageShowcaseComparison({ comparison: comparisonFixture });
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured as { type: unknown; props: Record<string, unknown> };
}

void test("UnifiedLandingPageShowcaseComparison is exported from its built module", async () => {
  const { UnifiedLandingPageShowcaseComparison } = await loadComparison();
  assert.equal(
    typeof UnifiedLandingPageShowcaseComparison,
    "function",
    "the comparison block must be exported",
  );
});

void test("the switch owns the side selection, starting off (source)", () => {
  assert.match(code, /const \[showAfter, setShowAfter\] = useState\(false\);/, "the block starts on before");
  assert.match(
    code,
    /<Switch label=\{comparison\.toggleLabel\} checked=\{showAfter\} onCheckedChange=\{setShowAfter\} \/>/,
    "the DS Switch carries the toggle, wired straight to the state",
  );
  assert.match(
    code,
    /showAfter \? comparison\.afterText : comparison\.beforeText/,
    "the shown text follows the switch state",
  );
});

void describe("UnifiedLandingPageShowcaseComparison", () => {
  void test("the captured tree: the switch starts unchecked and the before side is selected", async () => {
    const { Switch } = await loadSwitch();
    const tree = await captureTree();
    const switches = findAllByType(tree, Switch);
    assert.equal(switches.length, 1, "the comparison renders through the one Switch");
    assert.equal(switches[0].props.label, "Toggle Sentinel", "the switch takes the toggle label");
    assert.equal(switches[0].props.checked, false, "the switch starts on the before side");
    assert.equal(
      typeof switches[0].props.onCheckedChange,
      "function",
      "the switch reports its changes back",
    );
  });

  void test("SSR: the before label and text render; the after side does not", async () => {
    const { UnifiedLandingPageShowcaseComparison } = await loadComparison();
    const Block = UnifiedLandingPageShowcaseComparison as unknown as TestComponent;
    const html = await renderToHtml(<Block comparison={comparisonFixture} />);
    assert.ok(html.includes("Toggle Sentinel"), "the toggle label renders");
    assert.ok(html.includes("Before Label Sentinel"), "the before label renders");
    assert.ok(html.includes("Before Text Sentinel"), "the before text renders");
    assert.ok(!html.includes("After Label Sentinel"), "the after label waits for the toggle");
    assert.ok(!html.includes("After Text Sentinel"), "the after text waits for the toggle");
  });
});
