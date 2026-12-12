/**
 * Tests for SectionCard (#1032 tranche 8): the titled card
 * section — a subheading title row with an optional trailing
 * action over the card's children, and the loading form
 * (#278) swapping the title for an xl text skeleton while the
 * action and children stay rendered (the Card shell carries
 * the busy state).
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/content/SectionCard.tsx");

const loadRuntime = createSsrLoader((dist) => ({ SectionCard: dist.SectionCard as TestComponent }));

void test("SectionCard is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.SectionCard, "function", "SectionCard must be exported");
});

void test("the header composes title, action, and the loading swap (source)", () => {
  assert.match(code, /const showSkeleton = useLoadingScope\(loading\);/, "loading resolves through the LoadingScope");
  assert.match(code, /<Card loading=\{showSkeleton\}/, "the Card shell carries the skeleton state");
  assert.match(code, /<TextSkeleton size="xl" lines=\{1\} \/>/, "the title swaps for an xl skeleton");
  assert.match(code, /<Text variant="subheading">\{title\}<\/Text>/, "the title renders as a subheading");
  assert.match(code, /<Row between middle gap="s">/, "title and action share one header row");
  assert.match(code, /<Spacer y="m" \/>/, "the header is separated from the body by the m spacer");
});

void describe("SectionCard SSR", () => {
  void test("renders the title, the trailing action, and the children", async () => {
    const { SectionCard } = await loadRuntime();
    const html = await renderToHtml(
      <SectionCard title="Ingredients" action={<span>Edit section</span>}>
        <span>Two cups of flour</span>
      </SectionCard>,
    );
    assert.ok(html.includes("Ingredients"), "the title renders");
    assert.ok(html.includes("Edit section"), "the header action renders");
    assert.ok(html.includes("Two cups of flour"), "the children render");
    assert.ok(html.indexOf("Ingredients") < html.indexOf("Two cups of flour"), "the header precedes the body");
  });

  void test("the loading form hides the title but keeps the action and children", async () => {
    const { SectionCard } = await loadRuntime();
    const html = await renderToHtml(
      <SectionCard title="Ingredients" loading={true} action={<span>Edit section</span>}>
        <span>Two cups of flour</span>
      </SectionCard>,
    );
    assert.ok(!html.includes("Ingredients"), "the title is skeletonized while loading");
    assert.ok(html.includes("Two cups of flour"), "the children still render");
  });
});
