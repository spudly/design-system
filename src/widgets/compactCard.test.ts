/**
 * Contract test for Card's `compact` variant (spudly/design-system
 * #119, the meals & planning tranche; Stephen's ruling
 * 2026-10-29): the small surface card — 12px padding, the medium
 * radius, the small shadow — for dense list rows and inline
 * editors shipped briefly as a separate CompactCard component.
 * Stephen's case ruling folded it into Card as
 * `variant="compact"`: a surface treatment difference is a
 * variant of Card, not a separate component, and no tranche PR
 * adds components. The pins hold the treatment (the app view's
 * row-card values, unchanged), that CompactCard no longer
 * exists in the package, and that the treatment's consumers
 * (TagsPage's editor and display-row cards) compose Card's
 * compact variant.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../test/internalDist.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const source = readFileSync(join(root, "src", "widgets", "layout", "Card.tsx"), "utf8");
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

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
  assert.ok(
    !existsSync(join(root, "src", "widgets", "CompactCard.tsx")),
    "src/widgets/CompactCard.tsx must not exist",
  );
});

void test("the compact variant: surface, medium radius, 12px padding, small shadow, no border", () => {
  // #746 (Option B): the variant treatments are style props the
  // Card's Col root receives — the compact entry carries the
  // border, radius, and shadow; the 12px padding is Col's p "m",
  // applied at the render site.
  assert.match(
    code,
    /compact: \{\s+borderWidth: 0,\s+borderRadius: tokens\.radii\.md,\s+shadowColor: tokens\.shadows\.sm\.shadowColor,/,
  );
  assert.match(code, /shadowRadius: tokens\.shadows\.sm\.shadowRadius,/);
  assert.match(code, /p=\{resolvedVariant === "compact" \? "m" : "l"\}/);
  assert.match(
    code,
    /type CardVariant = "default" \| "bordered" \| "muted" \| "elevated" \| "compact";/,
  );
});

void test("the treatment's consumers compose Card's compact variant", () => {
  const tagsPage = readFileSync(join(root, "src", "pages", "eciperay", "TagsPage.tsx"), "utf8");
  // Editor and display rows both render a compact Card keyed by
  // the tag; scope this pin to the display branch (the compact
  // Card whose TrailingActionsRow leads with the tag's Badge) so
  // it fails if the display row alone loses the variant.
  assert.match(
    tagsPage,
    /<Card key=\{tag\.id\} variant="compact">\s*<TrailingActionsRow leading=\{<Badge color=\{tag\.color\}>\{tag\.name\}<\/Badge>\}>/,
  );
});
