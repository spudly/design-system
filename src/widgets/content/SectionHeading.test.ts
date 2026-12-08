/** Per-module tests split from shellComponents.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import { renderSsr } from "../../../test/ssrRuntime.js";

void test("SSR: SectionHeading carries the header role at level 2 (#317)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const SectionHeading = dist.SectionHeading as (props: Record<string, unknown>) => ReactNode;
  const html = await renderSsr(createElement(SectionHeading, null, "Ingredients"));
  const heading = /<[a-zA-Z][^>]*role="heading"[^>]*>/.exec(html)?.[0];
  assert.ok(heading, "the heading renders with the heading role");
  assert.ok(heading.includes('aria-level="2"'), "the heading is level 2, under the page title");
  assert.ok(html.includes("Ingredients"), "the heading text renders");
});
