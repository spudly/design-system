/**
 * Contract test for PreviewCard (spudly/design-system#119, the
 * AI & import tranche): the framed preview panel extracted from
 * AiSessionPage's and ImportReviewPage's preview stages — a
 * bordered surface card framing host-rendered content for
 * review before acting.
 *
 * The pins hold the frame's identity: the border is the fixed
 * gray3 hairline — deliberately NOT Card's theme border, which
 * is why the frame is its own component rather than a Card
 * fold-in — the fill is the surface token, and the title and
 * actions render only when the caller passes them, separated
 * from the content by the card's own spacing.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile, readCode } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

const code = readCode("src/widgets/content/PreviewCard.tsx");

void test("PreviewCard is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.PreviewCard,
    "function",
    "PreviewCard must be exported from the internal components barrel",
  );
});

void test("PreviewCardProps is a type-only export from its built per-component module", () => {
  const types = readRepoFile("dist/widgets/content/PreviewCard.d.ts");
  assert.match(types, /export type PreviewCardProps/);
});

void test("the frame is the fixed gray3 border on the surface fill, not Card's theme border", () => {
  assert.match(code, /borderColor=\{tokens\.colors\.gray\.gray3\}/);
  assert.match(code, /backgroundColor="\$surface"/);
  assert.match(code, /borderRadius="\$radiusLg"/);
  assert.ok(!/interface\s/.test(code), "type aliases only");
});

void test("the title and actions render only when passed, on the card's own separation", () => {
  assert.match(code, /\{title \? \(/, "no title, no title block");
  assert.match(
    code,
    /\{actions \? \(\s*<Col>\s*<Spacer y="l" \/>\s*\{actions\}\s*<\/Col>\s*\) : null\}/,
    "the actions sit below a 16px Spacer in their slot (the former paddingTop $4, #746)",
  );
  assert.match(code, /\{children\}/, "the preview content renders between title and actions");
});

void test("T1 SSR: loading PreviewCard and the collections render their dummy items", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { PreviewCard, CheckboxSelectList, MasonryGrid, Button } = await loadRuntime();
  const preview = await renderToHtml(
    <PreviewCard
      title="Your recipe"
      loading={true}
      actions=<Button onPress={noop}>ConfirmAction</Button>
    >
      <span>SecretPreviewBody</span>
    </PreviewCard>,
  );
  assert.equal(hiddenBones(preview), 4, "a loading PreviewCard renders title + 3 body bones");
  assert.ok(!preview.includes("SecretPreviewBody"), "a loading PreviewCard shows no content");
  assert.ok(
    preview.includes("ConfirmAction"),
    "a loading PreviewCard keeps its actions, as inert rectangle skeletons",
  );
  const selectList = await renderToHtml(
    <CheckboxSelectList
      items={[
        {
          id: "a",
          label: "AlphaItem",
        },
        {
          id: "b",
          label: "BetaItem",
        },
      ]}
      selectedIds={[]}
      onToggle={noop}
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(selectList),
    4,
    "a loading CheckboxSelectList renders one row per known item (2 rows x 2 bones)",
  );
  assert.ok(!selectList.includes("AlphaItem"), "a loading CheckboxSelectList shows no real items");
  const unknownSelectList = await renderToHtml(
    <CheckboxSelectList items={[]} selectedIds={[]} onToggle={noop} loading={true} />,
  );
  assert.equal(
    hiddenBones(unknownSelectList),
    6,
    "a loading CheckboxSelectList with no known items renders 3 dummy rows x 2 bones",
  );
  let renderCalls = 0;
  const grid = await renderToHtml(
    <MasonryGrid
      items={[
        {
          id: "x",
        },
        {
          id: "y",
        },
      ]}
      renderItem={() => {
        renderCalls += 1;
        return <span>GridItemBody</span>;
      }}
      loading={true}
    />,
  );
  assert.equal(hiddenBones(grid), 24, "a loading MasonryGrid renders 24 varied-height dummy items");
  assert.equal(renderCalls, 0, "a loading MasonryGrid never calls renderItem with dummy data");
  assert.ok(!grid.includes("GridItemBody"), "a loading MasonryGrid shows no real items");
});
