/**
 * Runtime regression test for the StepOverlay Done pill backdrop
 * (spudly/design-system#1138).
 *
 * The bug: the pill's decorative backdrop — an empty, absolutely
 * positioned View with inset 0 and a 10%-opacity surface fill —
 * escaped the pill and blanketed the full overlay region, painting
 * and press-swallowing above the step content, including the
 * caller's Prev/Next row (on step 1, with no Back button, Next
 * read as dead).
 *
 * These are rendered-output assertions (the ScrollRegion.test.tsx
 * SSR pattern), not source shape: they render the real StepOverlay
 * and inspect the web markup it produces. The backdrop is located
 * by its rendered treatment (the empty element whose class sets
 * the 10% opacity over the surface fill), and the test then holds
 * the two properties that make the bug impossible:
 *
 * - Press transparency: the backdrop's classes resolve to
 *   `pointer-events: none`, so it can never intercept a press,
 *   whatever its layout.
 * - Containment: the backdrop's parent element is positioned
 *   (`position: relative`) and sits inside the Done pill (the
 *   role="button" element), so the backdrop's inset-0 box is the
 *   pill's box — never the overlay shell's.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

type HtmlElement = {
  tag: string;
  attrs: Record<string, string>;
  parent: HtmlElement | null;
  children: HtmlElement[];
  text: string;
};

/** Parse the rendered markup into an element tree (tags, attributes, text). */
function parseHtml(html: string): HtmlElement {
  const root: HtmlElement = { tag: "#root", attrs: {}, parent: null, children: [], text: "" };
  const stack: HtmlElement[] = [root];
  const tokenPattern = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^<>]*?)?)(\/?)>|([^<]+)/g;
  let match: RegExpExecArray | null;
  while ((match = tokenPattern.exec(html)) !== null) {
    const [, closing, tag, attrText, selfClosing, text] = match;
    if (text !== undefined) {
      const current = stack[stack.length - 1];
      if (current) current.text += text;
      continue;
    }
    if (!tag) continue;
    const name = tag.toLowerCase();
    if (closing) {
      // Pop back to the matching open tag (the SSR markup is
      // well-formed; this tolerates void elements left open).
      for (let index = stack.length - 1; index > 0; index -= 1) {
        if (stack[index]?.tag === name) {
          stack.length = index;
          break;
        }
      }
      continue;
    }
    const attrs: Record<string, string> = {};
    const attrPattern = /([a-zA-Z-]+)(?:="([^"]*)")?/g;
    let attrMatch: RegExpExecArray | null;
    while ((attrMatch = attrPattern.exec(attrText ?? "")) !== null) {
      const [, attrName, attrValue] = attrMatch;
      if (attrName) attrs[attrName] = attrValue ?? "";
    }
    const parent = stack[stack.length - 1] ?? root;
    const element: HtmlElement = { tag: name, attrs, parent, children: [], text: "" };
    parent.children.push(element);
    if (!selfClosing && name !== "link" && name !== "meta" && name !== "br" && name !== "img") {
      stack.push(element);
    }
  }
  return root;
}

function walk(element: HtmlElement, out: HtmlElement[] = []): HtmlElement[] {
  out.push(element);
  for (const child of element.children) walk(child, out);
  return out;
}

/** Map each Tamagui CSS class in the rendered <style> block to its declarations. */
function classDeclarations(html: string): Map<string, string> {
  const declarations = new Map<string, string>();
  const rulePattern = /\.(_[a-z]+-\d+)(?::[^{]+)?\{([^}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = rulePattern.exec(html)) !== null) {
    const [, className, body] = match;
    if (className && body) {
      declarations.set(className, `${declarations.get(className) ?? ""}${body}`);
    }
  }
  return declarations;
}

function elementDeclarations(
  element: HtmlElement,
  declarations: Map<string, string>,
): string {
  const fromClasses = (element.attrs.class ?? "")
    .split(/\s+/)
    .map((className) => declarations.get(className) ?? "")
    .join(";");
  return `${fromClasses};${element.attrs.style ?? ""}`;
}

async function renderOverlay() {
  const core = await loadSsrCore();
  const { StepOverlay } = (await import(
    "../../../dist/widgets/overlays/StepOverlay.js"
  )) as Record<string, unknown>;
  const React = core.React as typeof import("react");
  const element = React.createElement(
    "div",
    { style: { position: "relative", height: 520, width: 430 } },
    React.createElement(
      StepOverlay as never,
      {
        title: "Beef tacos",
        stepLabel: "Step 1 of 3",
        body: "Brown the beef.",
        onDone: () => {},
      },
      React.createElement("div", null, "STEP NAV"),
    ),
  );
  return renderSsr(element, { voice: true });
}

void test("SSR: the Done pill backdrop is press-transparent and contained in the pill (#1138)", async () => {
  const html = await renderOverlay();
  const declarations = classDeclarations(html);
  const elements = walk(parseHtml(html));

  const pill = elements.find(
    (element) => element.attrs.role === "button" && element.attrs["aria-label"] === "Done",
  );
  assert.ok(pill, "the Done pill renders as a button named for its label");

  // The backdrop: the empty element inside the pill whose rendered
  // treatment is the layered fill — 10% opacity over the surface
  // color. (The shell itself is also absolutely positioned with
  // inset 0, so the search is scoped to the pill's subtree.)
  const pillSubtree = walk(pill);
  const backdrop = pillSubtree.find((element) => {
    if (element === pill || element.children.length > 0 || element.text.trim() !== "") {
      return false;
    }
    const style = elementDeclarations(element, declarations);
    return style.includes("opacity:0.1") && style.includes("background-color:var(--surface)");
  });
  assert.ok(backdrop, "the Done pill renders its layered-fill backdrop");

  const backdropStyle = elementDeclarations(backdrop, declarations);
  assert.ok(
    backdropStyle.includes("pointer-events:none"),
    "the decorative backdrop is press-transparent (pointer-events: none), so it can never swallow presses meant for the step content or navigation",
  );
  assert.ok(
    backdropStyle.includes("position:absolute"),
    "the backdrop fills its offset parent with absolute positioning and inset 0",
  );

  const parent = backdrop.parent;
  assert.ok(parent, "the backdrop has a parent element");
  assert.ok(
    elementDeclarations(parent, declarations).includes("position:relative"),
    "the backdrop's parent is positioned (position: relative), so the backdrop's inset-0 box is bounded by that parent inside the pill — not by the overlay shell",
  );
  assert.equal(
    parent.parent,
    pill,
    "the backdrop's positioned wrapper sits directly inside the Done pill",
  );
});
