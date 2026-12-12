/**
 * Tests for FeedbackBubbleView (#1032 tranche 9), following
 * its .test.steps.md (#876): closed renders only the circular
 * primary bubble (feedback glyph, accessible name from
 * `label`, collapsed state); open adds the dialog panel above
 * it — a raised card capped at 24rem holding the slotted form
 * content — and the bubble reports expanded. The view is
 * called directly and its Col/Button element tree is
 * inspected; the stack's bottom-right pinning is pinned on
 * the root element's props.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/views/shared/FeedbackBubbleView.tsx");

type ElementNode = { type: unknown; props: Record<string, unknown> };

type BubbleRuntime = {
  FeedbackBubbleView: (props: Record<string, unknown>) => ElementNode;
  Button: unknown;
  Col: unknown;
};

let runtimePromise: Promise<BubbleRuntime> | undefined;
function loadRuntime(): Promise<BubbleRuntime> {
  runtimePromise ??= (async () => {
    const dist = await loadInternalDist();
    return {
      FeedbackBubbleView: dist.FeedbackBubbleView as BubbleRuntime["FeedbackBubbleView"],
      Button: dist.Button,
      Col: dist.Col,
    };
  })();
  return runtimePromise;
}

function childrenOf(tree: ElementNode): unknown[] {
  const children: unknown = tree.props.children;
  return Array.isArray(children) ? children : [children];
}

void test("FeedbackBubbleView is exported from the built internal views surface", async () => {
  const { FeedbackBubbleView } = await loadRuntime();
  assert.equal(typeof FeedbackBubbleView, "function", "FeedbackBubbleView must be exported");
});

const onToggle = () => {};

void test("closed: only the bubble renders, pinned bottom-right, named by the default label", async () => {
  const { FeedbackBubbleView, Button, Col } = await loadRuntime();
  const tree = FeedbackBubbleView({ open: false, onToggle, children: "form-sentinel" });
  assert.equal(tree.type, Col, "the root is the floating stack");
  assert.deepEqual(tree.props.position, { default: "absolute", web: "fixed" });
  assert.equal(tree.props.zIndex, 50);
  assert.deepEqual(tree.props.style, { right: 16, bottom: 80 }, "16px in, 80px up from the bottom");
  const children = childrenOf(tree);
  assert.equal(children[0], null, "no panel is mounted while closed");
  const bubble = children[1] as ElementNode;
  assert.equal(bubble.type, Button, "the only control is the bubble button");
  assert.equal(bubble.props.variant, "primary");
  assert.equal(bubble.props.icon, "feedback", "the bubble carries the feedback glyph");
  assert.equal(
    bubble.props.accessibilityLabel,
    "Send feedback",
    "the label defaults to the host's name",
  );
  assert.equal(bubble.props["aria-expanded"], false, "the bubble reports the collapsed panel");
  assert.equal(bubble.props["aria-haspopup"], "dialog");
  assert.equal(bubble.props.onPress, onToggle, "pressing the bubble is the host's toggle");
});

void test("open: the dialog panel renders above the bubble holding the slotted content", async () => {
  const { FeedbackBubbleView, Col } = await loadRuntime();
  const tree = FeedbackBubbleView({
    open: true,
    onToggle: () => {},
    label: "Report a problem",
    children: "form-sentinel",
  });
  const [panel, bubble] = childrenOf(tree) as ElementNode[];
  assert.ok(panel, "the panel mounts when open");
  assert.equal(panel.type, Col, "the panel is a DS column card");
  assert.equal(panel.props.role, "dialog");
  assert.equal(
    panel.props["aria-label"],
    "Report a problem",
    "the panel takes the label as its name",
  );
  assert.equal(panel.props.maxWidth, 384, "the panel caps at 24rem");
  assert.equal(
    panel.props.children,
    "form-sentinel",
    "the host's form content slots into the panel",
  );
  assert.equal(
    bubble.props.accessibilityLabel,
    "Report a problem",
    "a custom label names the bubble too",
  );
  assert.equal(bubble.props["aria-expanded"], true, "the bubble reports the expanded panel");
});

void test("the panel's narrow-screen width and raised-card treatment are pinned (source)", () => {
  assert.match(
    code,
    /width=\{\{ web: "min\(100vw - 2rem, 24rem\)" \}\}/,
    "viewport-capped on narrow screens",
  );
  assert.match(code, /backgroundColor="\$surface"/, "the panel is a surface card");
  assert.match(code, /borderRadius="\$radiusXl"/, "the panel takes the xl radius");
  assert.match(code, /borderRadius=\{tokens\.radii\.full\}/, "the bubble is fully circular");
});
