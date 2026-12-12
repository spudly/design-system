/**
 * Tests for storyFrame (#1032 tranche 9): the one shared story
 * frame for view stories (#668) — a 430px phone-width column
 * whose named variants fix heights (phone 844, dialog 500,
 * banner 300) or add the panel inset / overlay surface — and
 * StoryLoadingOverlay (#278), which layers a view's skeleton
 * over the loaded view at reduced opacity. Both helpers are
 * called directly and the Tamagui elements they return are
 * inspected.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";

type FrameElement = { type: unknown; props: Record<string, unknown> };

type FrameRuntime = {
  StoryFrame: (props: Record<string, unknown>) => FrameElement;
  StoryLoadingOverlay: (props: Record<string, unknown>) => FrameElement;
  View: unknown;
  YStack: unknown;
  gray10: string;
};

let runtimePromise: Promise<FrameRuntime> | undefined;
function loadRuntime(): Promise<FrameRuntime> {
  runtimePromise ??= (async () => {
    const frame = (await import("../../../dist/views/shared/storyFrame.js")) as Record<
      string,
      unknown
    >;
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports Tamagui directly to identify the frame's element types; tests ship no page code
    const tamagui = (await import("tamagui")) as Record<string, unknown>;
    const dist = await loadInternalDist();
    const tokens = dist.tokens as { colors: { gray: { gray10: string } } };
    return {
      StoryFrame: frame.StoryFrame as FrameRuntime["StoryFrame"],
      StoryLoadingOverlay: frame.StoryLoadingOverlay as FrameRuntime["StoryLoadingOverlay"],
      View: tamagui.View,
      YStack: tamagui.YStack,
      gray10: tokens.colors.gray.gray10,
    };
  })();
  return runtimePromise;
}

void test("the plain frame is a 430px column with no fixed height, padding, or surface", async () => {
  const { StoryFrame, View } = await loadRuntime();
  const tree = StoryFrame({ children: "story-sentinel" });
  assert.equal(tree.type, View, "the frame is a Tamagui View");
  assert.equal(tree.props.width, 430, "the frame is phone-width");
  assert.equal(tree.props.maxWidth, "100%", "the frame never overflows a narrower canvas");
  assert.equal(tree.props.height, undefined, "no variant, no fixed height");
  assert.equal(tree.props.padding, undefined);
  assert.equal(tree.props.backgroundColor, undefined);
  assert.equal(tree.props.children, "story-sentinel", "the story content renders inside");
});

void test("the sized variants fix their heights: phone 844, dialog 500, banner 300", async () => {
  const { StoryFrame } = await loadRuntime();
  for (const [variant, height] of [
    ["phone", 844],
    ["dialog", 500],
    ["banner", 300],
  ] as const) {
    const tree = StoryFrame({ children: "x", variant });
    assert.equal(tree.props.height, height, `${variant} fixes its canvas height`);
    assert.equal(tree.props.padding, undefined, `${variant} is not a padded panel variant`);
  }
});

void test("panel pads without a surface; overlayPanel pads on the overlay surface", async () => {
  const { StoryFrame, gray10 } = await loadRuntime();
  const panel = StoryFrame({ children: "x", variant: "panel" });
  assert.equal(panel.props.padding, "$4", "panel variants take the standard inset");
  assert.equal(panel.props.height, undefined, "panel variants size to their content");
  assert.equal(panel.props.backgroundColor, undefined, "a plain panel keeps the canvas surface");
  const overlay = StoryFrame({ children: "x", variant: "overlayPanel" });
  assert.equal(overlay.props.padding, "$4");
  assert.equal(
    overlay.props.backgroundColor,
    gray10,
    "overlayPanel renders on the overlay surface color (gray10)",
  );
});

void test("StoryLoadingOverlay layers the skeleton absolutely over the loaded view at 0.45 opacity", async () => {
  const { StoryLoadingOverlay, YStack } = await loadRuntime();
  const tree = StoryLoadingOverlay({ children: "loaded-sentinel", overlay: "skeleton-sentinel" });
  assert.equal(tree.type, YStack, "the overlay composition is a stack");
  assert.equal(tree.props.position, "relative", "the base layer anchors the overlay");
  const children = tree.props.children as FrameElement[];
  assert.equal(children[0], "loaded-sentinel", "the loaded view is the base layer");
  const layer = children[1];
  assert.ok(layer, "the overlay layer renders above the loaded view");
  assert.equal(layer.type, YStack);
  assert.deepEqual(
    {
      position: layer.props.position,
      top: layer.props.top,
      left: layer.props.left,
      right: layer.props.right,
      bottom: layer.props.bottom,
    },
    { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
    "the skeleton covers the loaded view exactly",
  );
  assert.equal(layer.props.opacity, 0.45, "the skeleton renders at reduced opacity");
  assert.equal(layer.props.pointerEvents, "none", "the overlay never intercepts interaction");
  assert.equal(layer.props.children, "skeleton-sentinel");
});
