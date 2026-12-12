/**
 * Tests for AccordionSection (#1032 tranche 8): one
 * expandable section — a button-roled header (chevron +
 * title, 44px minimum) carrying its expanded state, the
 * controlled/uncontrolled open-state pair, Enter/Space
 * activation, and the connected-stack frame geometry
 * (#456: radius and the dividing border only on the stack's
 * outer edges — pinned in source where SSR cannot observe
 * styled props).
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

const code = readCode("src/widgets/overlays/AccordionSection.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  AccordionSection: dist.AccordionSection as TestComponent,
}));

void test("AccordionSection is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.AccordionSection, "function", "AccordionSection must be exported");
});

void test("open state follows the controlled/uncontrolled pair (source)", () => {
  assert.match(code, /const open = isOpen \?\? internalOpen;/, "the controlled prop wins over internal state");
  assert.match(
    code,
    /if \(isOpen === undefined\) \{\s+setInternalOpen\(next\);\s+\}/,
    "only an uncontrolled section toggles itself",
  );
  assert.match(code, /onOpenChange\?\.\(next\);/, "every press reports the next state");
  assert.match(code, /defaultOpen = false/, "uncontrolled sections start closed by default");
});

void test("the header is a keyboard-operable button with a 44px floor (source)", () => {
  assert.match(code, /accessibilityRole: "button",\s+accessibilityLabel: title,\s+accessibilityState: \{ expanded: open \}/, "the header carries role, name, and expanded state");
  assert.match(code, /minHeight=\{44\}/, "the header keeps the 44px touch floor");
  assert.match(
    code,
    /if \(event\.key === "Enter" \|\| event\.key === " "\) \{\s+event\.preventDefault\(\);\s+toggle\(\);/,
    "Enter and Space activate the header like a press",
  );
  assert.match(code, /<CollapsibleIcon isOpen=\{open\} size=\{20\}/, "the chevron rotates with the open state");
  assert.match(code, /<Collapsible isOpen=\{open\}>/, "the body expands through Collapsible");
});

void test("stack geometry keeps radius and borders on the outer edges only (source)", () => {
  assert.match(
    code,
    /const topRadius = stackPosition === "first" \|\| stackPosition === "only" \? outerRadius : 0;/,
    "only the first (or only) section rounds its top corners",
  );
  assert.match(
    code,
    /const bottomRadius = stackPosition === "last" \|\| stackPosition === "only" \? outerRadius : 0;/,
    "only the last (or only) section rounds its bottom corners",
  );
  assert.match(
    code,
    /borderTopWidth=\{stackPosition === "first" \|\| stackPosition === "only" \? 1 : 0\}/,
    "sections after the first drop their top border — one border divides neighbours",
  );
  assert.match(code, /stackPosition = "only"/, "a standalone section keeps the full frame");
});

void describe("AccordionSection SSR", () => {
  void test("a default section renders its title collapsed, with the content mounted", async () => {
    const { AccordionSection } = await loadRuntime();
    const html = await renderToHtml(
      <AccordionSection title="Ingredients">
        <span>Two cups of flour</span>
      </AccordionSection>,
    );
    assert.ok(html.includes("Ingredients"), "the title renders");
    assert.ok(html.includes("Two cups of flour"), "the content stays mounted for the animation");
    assert.match(html, /aria-expanded="false"/, "the header reports collapsed");
    assert.match(html, /role="button"/, "the header is a button on web");
    assert.ok(html.includes('aria-label="Ingredients"'), "the title names the header button");
  });

  void test("defaultOpen and controlled isOpen render expanded", async () => {
    const { AccordionSection } = await loadRuntime();
    const uncontrolled = await renderToHtml(
      <AccordionSection title="Method" defaultOpen={true}>
        <span>Mix well</span>
      </AccordionSection>,
    );
    assert.match(uncontrolled, /aria-expanded="true"/, "defaultOpen starts expanded");
    const controlled = await renderToHtml(
      <AccordionSection title="Method" isOpen={true} onOpenChange={() => undefined}>
        <span>Mix well</span>
      </AccordionSection>,
    );
    assert.match(controlled, /aria-expanded="true"/, "a controlled open section reports expanded");
    const controlledClosed = await renderToHtml(
      <AccordionSection title="Method" isOpen={false} onOpenChange={() => undefined}>
        <span>Mix well</span>
      </AccordionSection>,
    );
    assert.match(controlledClosed, /aria-expanded="false"/, "a controlled closed section reports collapsed");
  });
});
