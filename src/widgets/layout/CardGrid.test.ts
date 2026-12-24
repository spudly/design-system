/** Per-module tests split from landingComponents.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import * as landingComponents from "../../../test/landingComponentsShared.js";
import type { TestComponent } from "../../../test/landingComponentsShared.js";

void test("the landing components are not library components anymore", async () => {
  const { ELIMINATED } = landingComponents;
  const dist: Record<string, unknown> = await loadInternalDist();
  const widgetExports = readRepoFile("package.json");
  for (const name of ELIMINATED) {
    assert.equal(
      dist[name],
      undefined,
      `${name} must not be exported from the internal components barrel — it is composed inside LandingPage`,
    );
    assert.ok(!widgetExports.includes(name), `the widget subpaths must not name ${name}`);
  }
  // CtaLink duplicated Button's href form and was deleted
  // (Stephen's ruling, PR #311): it must not come back either.
  assert.equal(dist.CtaLink, undefined, "CtaLink must not be exported — use Button's href form");
  assert.ok(!widgetExports.includes("CtaLink"), "the widget subpaths must not name CtaLink");
});

void test("the feature grid treatment lives in CardGrid: 260px flex basis, wrapping grid", async () => {
  const { flatItems } = landingComponents;
  const dist: Record<string, unknown> = await loadInternalDist();
  const CardGrid = dist.CardGrid as TestComponent;
  const card = createElement("div", { key: "f1" }, "Feature");
  const element = CardGrid({ children: [card] });
  assert.equal(element.type, dist.Row, "the grid renders a Row");
  assert.equal(element.props.wrap, true, "the grid wraps");
  assert.equal(element.props.gap, "m", "the grid owns the 12px gap");
  const sized = flatItems(element).filter(Boolean);
  assert.equal(sized.length, 1, "the card passes through");
  assert.equal(sized[0].props.flex, 1, "the grid grows each card to share its row");
  assert.equal(sized[0].props.flexBasis, 260, "the grid's wrap basis is 260px");
  assert.equal(sized[0].props.gap, "$2", "the grid sets each card's internal rhythm");
});
