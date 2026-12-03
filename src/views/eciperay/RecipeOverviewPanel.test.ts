/**
 * Contract test for RecipeOverviewPanel
 * (spudly/design-system#119), a recipe's overview header block —
 * hero image, metadata badge, title, status badge, description,
 * tag row — shared by the two recipe surfaces, which each
 * carried it inline before it moved here. Its invariants: the
 * hero renders only with an image (through Thumbnail's hero
 * frame), the status badge is the shared Badge fed a tone and
 * label the caller resolved from its own status vocabulary (the
 * panel owns no status map — status words are caller data, #119
 * dedupe), the stats compose the MetadataBadge with
 * conditional Prep and Cook parts, and tags render through
 * TagList (Badge's color form, #207). Since #364 the title
 * also carries Text's `heading` treatment (level-1 heading
 * semantics on web); since #974 the blocks render in the visual
 * direction's order (hero, ONE meta pill, title, description)
 * and the title takes the heading variant's own serif display
 * treatment with no instance overrides — both pinned below
 * together with the check that neither recipe surface gains a
 * second level-1 heading.
 *
 * Source scan plus a dist export check, like the other component
 * contract tests. The dist import needs the harness's
 * react-native-svg stub registered first, so this file imports
 * registerSvgStub.ts before anything else.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../../test/internalDist.js";

const here = dirname(fileURLToPath(import.meta.url));
const componentsDir = join(here, "../../..", "src", "views", "eciperay");
const panelSource = readFileSync(join(componentsDir, "RecipeOverviewPanel.tsx"), "utf8");

const panelCode = panelSource
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("RecipeOverviewPanel is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.RecipeOverviewPanel,
    "function",
    "RecipeOverviewPanel must be exported from the internal components barrel",
  );
});

void test("RecipeOverviewPanel's types are type-only exports from the built components barrel", () => {
  const types = readFileSync(join(here, "../../..", "dist", "views", "index.d.ts"), "utf8");
  assert.match(types, /RecipeOverviewPanelProps/);
});

void test("the panel composes the shared building blocks with its conditional content", () => {
  assert.match(panelCode, /\{imageUrl \? \(/, "the hero renders only with an imageUrl");
  assert.match(panelCode, /<Thumbnail src=\{imageUrl\} \/>/, "the hero is Thumbnail's hero frame");
  assert.match(panelCode, /\{description \? \(/, "the description renders only when present");
  assert.match(
    panelCode,
    /<MetadataBadge parts=\{metadataParts\} \/>/,
    "the stats render through the shared MetadataBadge (#743)",
  );
  assert.match(
    panelCode,
    /`(?:\$\{voice\.recipeOverviewPanel\.servingsLabel\} \$\{servingsLabel\})`/,
    "the servings part composes the voice label with the value",
  );
  assert.match(
    panelCode,
    /prepTimeLabel \? `\$\{voice\.recipeOverviewPanel\.prepLabel\} \$\{prepTimeLabel\}` : undefined/,
    "the Prep part exists only with a prep time",
  );
  assert.match(
    panelCode,
    /cookTimeLabel \? `\$\{voice\.recipeOverviewPanel\.cookLabel\} \$\{cookTimeLabel\}` : undefined/,
    "the Cook part exists only with a cook time",
  );
  assert.match(panelCode, /\{tags\.length > 0 \?/, "the tag row renders only with tags");
  assert.match(
    panelCode,
    /<TagList tags=\{tags\} \/>/,
    "tags render through TagList (Badge's color form)",
  );
  assert.ok(!panelCode.includes("{tag.color}22"), "no inline tag tint");
});

void test("the blocks render in the visual direction's order: hero, meta pill, title, description (#974)", () => {
  // #974 (Stephen, 2026-12-03): the first screen is dominated by
  // the hero photo with title + meta visible — the ONE quiet
  // meta pill renders directly under the hero, before the
  // title, exactly as the owner form's overview composes it.
  const sequence = [
    "<Thumbnail src={imageUrl} />",
    "<MetadataBadge parts={metadataParts} />",
    '<Text variant="heading">{title}</Text>',
    "<Text>{description}</Text>",
  ];
  let lastAt = -1;
  for (const marker of sequence) {
    const at = panelCode.indexOf(marker);
    assert.ok(at > lastAt, `overview blocks must render in direction order: ${marker} after the previous`);
    lastAt = at;
  }
});

void test("the title carries level-1 heading semantics in the serif display treatment (#364, #974)", () => {
  // The title Text takes the `heading` variant — the level-1
  // treatment — with NO instance overrides (#974): the variant's
  // registered `display` family (serif under Warm Harvest, the
  // design brief's cookbook title face), its display weight
  // scale, and the theme text ink govern the rendering, matching
  // the owner form's `display`-variant title. The pre-#974
  // fontSize/fontWeight/color props pinned a smaller raw-gray
  // numeric-bold rendering and must not come back.
  assert.match(
    panelCode,
    /<Text variant="heading">\{title\}<\/Text>/,
    "the title is a bare heading-variant Text (the variant owns its treatment)",
  );
  assert.ok(
    !panelCode.includes("fontWeight.bold"),
    "the title must not pin a raw numeric bold weight over the display scale",
  );
  assert.ok(
    !panelCode.includes("gray10"),
    "the title must not pin a raw gray ramp color over the theme text ink",
  );
  assert.equal(
    panelCode.match(/variant="heading"/g)?.length,
    1,
    "the panel renders exactly one heading-variant Text (its title)",
  );
  // Pin the variant's semantics against Text itself: the
  // `heading` variant maps to heading level 1.
  const textSource = readFileSync(
    join(componentsDir, "..", "..", "widgets", "data", "Text.tsx"),
    "utf8",
  );
  assert.match(
    textSource,
    /variant === "heading" \|\| variant === "title" \|\| variant === "formTitle" \|\| variant === "display"\s*\?\s*1/,
    "Text maps the heading variant to heading level 1",
  );
});

void test("no recipe surface gains a second level-1 heading from the panel (#364)", () => {
  const pagesDir = join(here, "../../..", "src", "pages");
  const readCode = (name: string) =>
    readFileSync(join(pagesDir, name), "utf8")
      .replaceAll(/\/\*[\s\S]*?\*\//g, "")
      .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
  // Since #757 the merged RecipeDetailPage composes the panel
  // in its guest branch and renders no level-1 heading variant
  // of its own there — the panel's title is the guest form's
  // sole level-1 heading (its section headings are
  // SectionHeading, level 2).
  const detailCode = readCode("eciperay/RecipeDetailPage.tsx");
  assert.match(detailCode, /<RecipeOverviewPanel/);
  assert.ok(
    !/variant="(heading|title|formTitle)"/.test(detailCode),
    "RecipeDetailPage renders no level-1 heading variant besides the panel's title",
  );
  // The owner form does not compose the panel; its inline
  // overview title already carries level-1 semantics through
  // the `display` variant, so it is untouched by this change.
  assert.match(detailCode, /<Text variant="display">\{title\}<\/Text>/);
});

void test("the status badge is the shared Badge fed caller-resolved tone and label", () => {
  assert.match(
    panelCode,
    /<Badge tone=\{statusTone \?\? "neutral"\}>\{statusLabel\}<\/Badge>/,
    "the badge is the shared Badge with the caller's tone and label",
  );
  assert.ok(
    panelCode.includes("statusLabel ? ("),
    "the badge renders only when the caller supplies a status label (#735)",
  );
  assert.ok(
    !panelCode.includes("STATUS_BADGES"),
    "the panel owns no status vocabulary — the caller resolves its statuses to tone/label",
  );
  assert.ok(!panelCode.includes("lineHeight"), "the panel must not set lineHeight");
});
