/**
 * Tests for ActionBar (#1032 tranche 8): the sticky action
 * bar — placement picks the inner-edge border and the shadow
 * direction, pinning picks what it pins to (container:
 * absolute; viewport: web-fixed with a viewport cap and
 * internal scroll; flow: no pinning at all, #903), and the
 * lg shadow's elevation composes under the caller's style.
 * Geometry is pinned in source; SSR asserts the bar renders
 * its children in every mode.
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

const code = readCode("src/widgets/actions/ActionBar.tsx");

const loadRuntime = createSsrLoader((dist) => ({ ActionBar: dist.ActionBar as TestComponent }));

void test("ActionBar is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.ActionBar, "function", "ActionBar must be exported");
});

void test("placement picks the inner-edge border and shadow direction (source)", () => {
  assert.match(code, /placement = "bottom"/, "the bar pins to the bottom edge by default");
  assert.match(code, /borderBottomWidth=\{placement === "top" \? 1 : undefined\}/, "a top bar borders its bottom edge");
  assert.match(code, /borderTopWidth=\{placement === "bottom" \? 1 : undefined\}/, "a bottom bar borders its top edge");
  assert.match(
    code,
    /placement === "top"\s+\? tokens\.shadows\.lg\.shadowOffset\.height\s+: -tokens\.shadows\.lg\.shadowOffset\.height/,
    "the shadow falls away from the pinned edge",
  );
});

void test("pinning selects container, viewport, or flow geometry (source)", () => {
  assert.match(code, /pinning = "container"/, "container pinning is the default");
  assert.match(
    code,
    /isFlow \? "relative" : isViewport \? \{ default: "absolute", web: "fixed" \} : "absolute"/,
    "viewport bars are fixed on web, flow bars are not positioned",
  );
  assert.match(
    code,
    /isViewport \? \{ maxHeight: \{ web: "100%" \}, overflow: \{ web: "auto" \} \} : \{\}/,
    "viewport bars cap at the viewport height and scroll internally on web",
  );
  assert.match(code, /\{\.\.\.\(isFlow \? \{\} : \{ zIndex: 1 \}\)\}/, "flow bars take no stacking lift");
  assert.match(
    code,
    /\.\.\.\(isFlow\s+\? \[\]\s+: \[\s+\{\s+left: 0,\s+right: 0,\s+\.\.\.\(placement === "top" \? \{ top: 0 \} : \{ bottom: 0 \}\),\s+\},\s+\]\),/,
    "pinned bars stretch across their edge; flow bars take no edge insets",
  );
});

void test("the shadow elevation composes under the caller's style (source)", () => {
  assert.match(
    code,
    /const composedStyle = \[\{ elevation: tokens\.shadows\.lg\.elevation \}, style\];/,
    "the lg elevation leads the style array so a caller elevation wins",
  );
  assert.match(code, /name="ActionBar"/, "the bar keeps its styled-component name");
  assert.match(code, /p="l"[\s\S]*?gap="m"/, "the bar pads at l with the m stack rhythm");
});

void describe("ActionBar SSR", () => {
  void test("renders its children in the default, top, viewport, and flow modes", async () => {
    const { ActionBar } = await loadRuntime();
    const modes: Record<string, unknown>[] = [
      {},
      { placement: "top" },
      { pinning: "viewport" },
      { pinning: "flow" },
    ];
    for (const mode of modes) {
      const html = await renderToHtml(
        <ActionBar {...mode}>
          <span>Save changes</span>
        </ActionBar>,
      );
      assert.ok(html.includes("Save changes"), `children render in mode ${JSON.stringify(mode)}`);
    }
  });
});
