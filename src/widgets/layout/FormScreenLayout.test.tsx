/**
 * Tests for FormScreenLayout (#1032 tranche 7): the centered
 * narrow column for forms and auth screens — an outer centering
 * Col with the form padding, around an inner Col capped at
 * 480px with the 16px rhythm.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactElement, ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createSsrLoader,
  renderToHtml,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/layout/FormScreenLayout.tsx");

const loadRuntime = createSsrLoader((dist) => ({ FormScreenLayout: dist.FormScreenLayout as TestComponent }));

type ColElement = ReactElement<{
  width?: string;
  maxWidth?: number;
  gap?: string;
  px?: string;
  py?: string;
  center?: boolean;
  children?: ReactNode;
}>;

void test("FormScreenLayout is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.FormScreenLayout, "function", "FormScreenLayout must be exported");
});

void test("FormScreenLayout composes two Cols: centering outer, 480px inner", () => {
  assert.match(
    code,
    /<Col width="100%" center px="l" py="xxl" \{\.\.\.rest\}>/,
    "the outer Col centers with l horizontal and xxl vertical padding",
  );
  assert.match(
    code,
    /<Col width="100%" maxWidth=\{480\} gap="l">/,
    "the inner Col caps the form at 480px with the l rhythm",
  );
});

void describe("FormScreenLayout element tree", () => {
  void test("the outer Col centers and the inner Col carries the form cap and children", async () => {
    const { FormScreenLayout } = await loadRuntime();
    const dist = await loadInternalDist();
    const outer = FormScreenLayout({ children: "Form field" }) as ColElement;
    assert.equal(outer.type, dist.Col, "the layout renders Col directly");
    assert.equal(outer.props.center, true, "the outer column centers its content");
    assert.equal(outer.props.px, "l", "the horizontal padding is l");
    assert.equal(outer.props.py, "xxl", "the vertical padding (form clearance) is xxl");
    const inner = outer.props.children as ColElement;
    assert.equal(inner.type, dist.Col, "the inner layer is also a Col");
    assert.equal(inner.props.maxWidth, 480, "the form column caps at 480px");
    assert.equal(inner.props.gap, "l", "the form rhythm is gap l");
    assert.equal(inner.props.children, "Form field", "the form content lands in the inner column");
  });
});

void describe("FormScreenLayout SSR", () => {
  void test("renders the form content", async () => {
    const { FormScreenLayout } = await loadRuntime();
    const html = await renderToHtml(<FormScreenLayout>{<span>{"Sign in form"}</span>}</FormScreenLayout>);
    assert.ok(html.includes("Sign in form"), "the form content renders inside the layout");
  });
});
