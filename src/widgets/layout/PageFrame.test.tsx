/**
 * Tests for PageFrame (#1032 tranche 7): the phone-width page
 * frame for the full-page demo stories — a fixed 430px frame
 * around a ScreenContainer. It is story scaffolding, not a
 * widget: not exported from the widgets barrel, so the runtime
 * tests load its built module directly, like skeletonOverlay's.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactElement, ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/layout/PageFrame.tsx");

const loadComponent = createDistModuleLoader<TestComponent>(
  "widgets/layout/PageFrame",
  (mod) => mod.PageFrame as TestComponent,
);

type FrameElement = ReactElement<{ width?: number; maxWidth?: string; children?: ReactNode }>;

void test("PageFrame is not exported from the built widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(dist.PageFrame, undefined, "PageFrame is story scaffolding, not a barrel export");
  assert.equal(typeof (await loadComponent()), "function", "its built module loads directly");
});

void test("PageFrame fixes the 430px phone width and forwards the variant only when given", () => {
  assert.match(code, /<View width=\{430\} maxWidth="100%">/, "the frame is 430px wide, capped at the canvas");
  assert.match(
    code,
    /\{\.\.\.\(variant \? \{ variant \} : \{\}\)\}/,
    "an unset variant is omitted rather than passed as undefined",
  );
  assert.match(
    code,
    /variant\?: "default" \| "padded" \| "list" \| "auth"/,
    "the variant is the ScreenContainer shell mode",
  );
});

void describe("PageFrame element tree", () => {
  void test("the outer View carries the fixed frame width around the shell", async () => {
    const PageFrame = await loadComponent();
    const el = PageFrame({ children: "Page body" }) as FrameElement;
    assert.equal(el.props.width, 430, "the frame width is fixed at 430");
    assert.equal(el.props.maxWidth, "100%", "the frame never exceeds the canvas");
    const shell = el.props.children as ReactElement<{ variant?: string; children?: ReactNode }>;
    assert.equal(shell.props.variant, undefined, "no variant reaches the shell by default");
    assert.equal(shell.props.children, "Page body", "the page content renders inside the shell");
  });
  void test("a variant reaches the ScreenContainer", async () => {
    const PageFrame = await loadComponent();
    const el = PageFrame({ children: "List body", variant: "list" }) as FrameElement;
    const shell = el.props.children as ReactElement<{ variant?: string }>;
    assert.equal(shell.props.variant, "list", "the list variant reaches the shell");
  });
});

void describe("PageFrame SSR", () => {
  void test("renders the framed page content", async () => {
    const PageFrame = await loadComponent();
    const { createElement } = await import("react");
    const html = await renderToHtml(
      <PageFrame>{createElement("span", null, "Framed page")}</PageFrame>,
    );
    assert.ok(html.includes("Framed page"), "the page content renders inside the frame");
  });
});
