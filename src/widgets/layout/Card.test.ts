/**
 * Contract test for Card's `compact` variant (spudly/design-system
 * #119, the meals & planning tranche; Stephen's ruling
 * 2026-10-29): the small surface card — 12px padding, the medium
 * radius, the small shadow — for dense list rows and inline
 * editors shipped briefly as a separate CompactCard component.
 * Stephen's case ruling folded it into Card as
 * `variant="compact"`: a surface treatment difference is a
 * variant of Card, not a separate component, and no tranche PR
 * adds components.
 *
 * Converted from source scans to runtime checks in #981:
 * CompactCard's absence and Card's presence are asserted on the
 * built module, the `compact` member of the variant union on
 * the built declaration surface (a built-artifact read), and
 * the compact treatment itself by SSR-rendering Card with and
 * without the variant — the two renders must differ, and both
 * must render their content.
 *
 * Deleted: the variant's style-literal pins (border width,
 * radius and shadow token values, the `p` padding expression) —
 * styled-treatment geometry is not observable as values from
 * rendered output in this harness; the file-absence check for
 * src/widgets/CompactCard.tsx (a file-absence check — the
 * built-export absence is the runtime equivalent); and the
 * TagsPage consumer-composition scan (a page's composition is a
 * source-level property of the page, not a runtime behavior of
 * Card; TagsPage carries its own tests).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

type CardComponent = (props: { variant?: string; children?: ReactNode }) => ReactNode;

void test("CompactCard is gone — the treatment lives on Card as a variant", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.Card,
    "function",
    "Card must be exported from the internal components barrel",
  );
  assert.equal(
    dist.CompactCard,
    undefined,
    "CompactCard must not survive as a separate component — it is Card's compact variant now",
  );
});

void test("the built Card surface carries compact in the variant union", () => {
  // The built declaration surface (a dist artifact, not source).
  const types = readFileSync(
    join(
      dirname(fileURLToPath(import.meta.url)),
      "../../..",
      "dist",
      "widgets",
      "layout",
      "Card.d.ts",
    ),
    "utf8",
  );
  assert.match(
    types,
    /"compact"/,
    'Card\'s variant union must include "compact" — the folded-in CompactCard treatment',
  );
});

void test("SSR: the compact variant renders its content with a distinct treatment", async () => {
  const { React, dist } = await loadSsrCore();
  const Card = dist.Card as CardComponent;
  const compactHtml = await renderSsr(React.createElement(Card, { variant: "compact" }, "row"));
  const defaultHtml = await renderSsr(React.createElement(Card, {}, "row"));
  assert.ok(compactHtml.includes("row"), "the compact card renders its content");
  assert.ok(defaultHtml.includes("row"), "the default card renders its content");
  assert.notEqual(
    compactHtml,
    defaultHtml,
    "the compact variant's treatment (padding, radius, shadow) must differ from the default Card's",
  );
});
