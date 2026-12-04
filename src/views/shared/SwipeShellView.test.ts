/**
 * Contract tests for #982: SwipeShellView, the flex-fill
 * swipe shell for full-screen pages — the surface eciperay's
 * cooking mode hand-built as a host View with an inline
 * flex: 1 style forwarding responder handlers, kept alive by
 * a per-file no-page-styling override. The DS surface is a
 * named exception to the pages-only rule (the #671 / #876
 * form): the view and its prop type are exported from the
 * package root so the host mounts the shell from @spudly/ui
 * and deletes the inline style and its override.
 *
 * Source scans, like the other view contract tests: the
 * invariant is a per-file property of the source, and the
 * repo has no JS renderer for these components (Chromatic
 * screenshots in CI). Comments are stripped before scanning
 * so prose cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const view = readCode("src/views/shared/SwipeShellView.tsx");
const stories = readCode("src/views/shared/SwipeShellView.stories.tsx");
const root = readCode("src/index.ts");
const viewsBarrel = readCode("src/views/index.ts");

function typeBlock(source: string, name: string) {
  const start = source.indexOf(`export type ${name} = {`);
  assert.ok(start !== -1, `${name} must be an exported object type`);
  const end = source.indexOf("};", start);
  assert.ok(end > start, `${name} must close`);
  return source.slice(start, end);
}

void test("the props are the two responder handlers plus children, and nothing styling-shaped (#982)", () => {
  const props = typeBlock(view, "SwipeShellViewProps");
  assert.ok(
    props.includes("onResponderGrant?: ((event: GestureResponderEvent) => void) | undefined;"),
    "the shell forwards the responder grant",
  );
  assert.ok(
    props.includes("onResponderRelease?: ((event: GestureResponderEvent) => void) | undefined;"),
    "the shell forwards the responder release",
  );
  assert.ok(props.includes("children: ReactNode;"), "the shell takes the page content as children");
  assert.match(
    view,
    /import type \{ GestureResponderEvent \} from "react-native";/,
    "the handler events are react-native's GestureResponderEvent, the host hook's own type",
  );
  for (const stylingProp of ["style", "className", "backgroundColor", "flex", "width", "height"]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
});

void test("the shell is a flex-fill frame: Col grow shrink, positioned for full-region children (#982)", () => {
  assert.match(
    view,
    /<Col\s+grow\s+shrink\s+position="relative"/,
    "flex: 1 in Col's grow/shrink translation, positioned",
  );
  assert.ok(
    !view.includes("style="),
    "no style channel — the fill is Col props, not an inline style",
  );
  assert.ok(!view.includes('from "tamagui"'), "the shell composes Col, not a raw Tamagui stack");
});

void test("the shell claims the responder only while a handler is supplied, and forwards both handlers (#982)", () => {
  assert.ok(
    view.includes("onResponderGrant !== undefined || onResponderRelease !== undefined"),
    "the claim is gated on a handler being present — a handler-less shell steals no touches",
  );
  assert.ok(
    view.includes("onStartShouldSetResponder: () => true"),
    "while claiming, touch start sets the responder (the host shell's own behavior)",
  );
  assert.ok(view.includes("onResponderGrant={onResponderGrant}"), "grant forwards to the host");
  assert.ok(
    view.includes("onResponderRelease={onResponderRelease}"),
    "release forwards to the host",
  );
});

void test("the view is exported from the views barrel and the package root (#982)", () => {
  assert.match(viewsBarrel, /SwipeShellView/, "the views barrel exports the shell");
  assert.match(viewsBarrel, /type SwipeShellViewProps/, "the views barrel exports its prop type");
  assert.match(
    root,
    /SwipeShellView,\s+type SwipeShellViewProps,\s+\} from "\.\/views\/shared\/SwipeShellView\.js";/,
    "the package root re-exports the shell and its prop type as the #982 named exception",
  );
});

void test("the stories pin the swipe panels and the handler-less fill (#982)", () => {
  assert.match(stories, /export const SwipePanels/);
  assert.match(stories, /export const FillOnly/);
  const swipe = stories.slice(stories.indexOf("function SwipeStory"));
  assert.ok(
    swipe.includes("onResponderGrant={onGrant}"),
    "the swipe story passes the grant handler",
  );
  assert.ok(
    swipe.includes("onResponderRelease={onRelease}"),
    "the swipe story passes the release handler",
  );
  assert.ok(
    swipe.includes("delta > 50"),
    "the story's host-side threshold mirrors the eciperay swipe hook",
  );
  const fill = stories.slice(stories.indexOf("export const FillOnly"));
  assert.ok(
    !fill.includes("onResponder"),
    "the fill story passes no handlers — the plain frame case",
  );
});
