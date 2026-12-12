/**
 * Tests for UnifiedLandingPageRecipeRailSection (#1032
 * tranche 9): the shared recipe rail's own contract — its
 * heading always renders, its items become DiscoveryCards
 * carrying only title/image/href (the #1205 tile contract:
 * no author or rating crosses to the card), an empty rail
 * renders its empty message only when one is supplied, and
 * loading swaps the cards for skeleton rows while the real
 * titles stay hidden. The composed page's test pins the
 * rail inside the page; these pin the section module.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { findAllByType } from "../../../test/elementTree.js";
import {
  createDistModuleLoader,
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

type RailItem = {
  id: string;
  slug: string;
  title: string;
  imageUrl?: string | null;
  communityRating?: number | null;
  authorDisplayName?: string | null;
  href: string;
};
type RailProps = {
  recipeRailTitle: string;
  recipeRail: RailItem[];
  recipeRailEmptyMessage?: string;
  loadingRecipeRail?: boolean;
};
type RailComponent = (props: RailProps) => { type: unknown; props: Record<string, unknown> };

const loadRail = createDistModuleLoader(
  "pages/eciperay/UnifiedLandingPageRecipeRailSection",
  (mod) => ({
    UnifiedLandingPageRecipeRailSection: mod.UnifiedLandingPageRecipeRailSection as RailComponent,
  }),
);

const loadCard = createSsrLoader((dist) => ({
  DiscoveryCard: dist.DiscoveryCard as TestComponent,
  LoadingCardRow: dist.LoadingCardRow as TestComponent,
}));

const railItems: RailItem[] = [
  {
    id: "rail-alpha",
    slug: "alpha",
    title: "Alpha Rail Sentinel",
    imageUrl: "https://example.com/alpha.jpg",
    communityRating: 4.5,
    authorDisplayName: "Author Sentinel",
    href: "/recipe/rail-alpha/alpha",
  },
  { id: "rail-beta", slug: "beta", title: "Beta Rail Sentinel", href: "/recipe/rail-beta/beta" },
];

void test("UnifiedLandingPageRecipeRailSection is exported from its built module", async () => {
  const { UnifiedLandingPageRecipeRailSection } = await loadRail();
  assert.equal(
    typeof UnifiedLandingPageRecipeRailSection,
    "function",
    "the rail section must be exported",
  );
});

void describe("UnifiedLandingPageRecipeRailSection", () => {
  void test("items become DiscoveryCards carrying title, image, and href only", async () => {
    const { UnifiedLandingPageRecipeRailSection } = await loadRail();
    const { DiscoveryCard } = await loadCard();
    const tree = UnifiedLandingPageRecipeRailSection({
      recipeRailTitle: "Rail Title Sentinel",
      recipeRail: railItems,
    });
    const cards = findAllByType(tree, DiscoveryCard);
    assert.equal(cards.length, 2, "one card per rail item");
    assert.deepEqual(
      cards.map((card) => card.props.title),
      ["Alpha Rail Sentinel", "Beta Rail Sentinel"],
      "cards keep the host's order",
    );
    assert.equal(cards[0].props.imageUrl, "https://example.com/alpha.jpg");
    assert.equal(cards[0].props.href, "/recipe/rail-alpha/alpha");
    for (const card of cards) {
      assert.deepEqual(
        Object.keys(card.props).sort(),
        ["href", "imageUrl", "title"],
        "no author/rating props cross to the card — the tile is title-only (#1205)",
      );
    }
  });

  void test("loading renders three skeleton rows and no cards", async () => {
    const { UnifiedLandingPageRecipeRailSection } = await loadRail();
    const { DiscoveryCard, LoadingCardRow } = await loadCard();
    const tree = UnifiedLandingPageRecipeRailSection({
      recipeRailTitle: "Rail Title Sentinel",
      recipeRail: railItems,
      loadingRecipeRail: true,
    });
    assert.equal(findAllByType(tree, DiscoveryCard).length, 0, "no cards while loading");
    assert.equal(findAllByType(tree, LoadingCardRow).length, 3, "the dummy row count is three");
  });

  void test("SSR: heading and cards render in order; the author never renders", async () => {
    const { UnifiedLandingPageRecipeRailSection } = await loadRail();
    const Section = UnifiedLandingPageRecipeRailSection as unknown as TestComponent;
    const html = await renderToHtml(
      <Section recipeRailTitle="Rail Title Sentinel" recipeRail={railItems} />,
    );
    assert.ok(html.includes("Rail Title Sentinel"), "the rail heading renders");
    const alpha = html.indexOf("Alpha Rail Sentinel");
    const beta = html.indexOf("Beta Rail Sentinel");
    assert.ok(alpha !== -1 && beta !== -1 && alpha < beta, "cards render in host order");
    assert.ok(html.includes('href="/recipe/rail-beta/beta"'), "cards link to their permalinks");
    assert.ok(!html.includes("Author Sentinel"), "no author line renders on the tile (#1205)");
  });

  void test("SSR: an empty rail renders its message only when one is supplied", async () => {
    const { UnifiedLandingPageRecipeRailSection } = await loadRail();
    const Section = UnifiedLandingPageRecipeRailSection as unknown as TestComponent;
    const withMessage = await renderToHtml(
      <Section
        recipeRailTitle="Rail Title Sentinel"
        recipeRail={[]}
        recipeRailEmptyMessage="Rail Empty Sentinel"
      />,
    );
    assert.ok(withMessage.includes("Rail Empty Sentinel"), "the empty message renders");
    assert.ok(withMessage.includes("Rail Title Sentinel"), "the heading still renders");
    const bare = await renderToHtml(<Section recipeRailTitle="Rail Title Sentinel" recipeRail={[]} />);
    assert.ok(bare.includes("Rail Title Sentinel"), "the heading renders for a bare empty rail");
    assert.ok(!bare.includes("Rail Empty Sentinel"), "no message is invented");
  });

  void test("SSR: loading keeps the heading and hides the real titles behind bones", async () => {
    const { UnifiedLandingPageRecipeRailSection } = await loadRail();
    const Section = UnifiedLandingPageRecipeRailSection as unknown as TestComponent;
    const html = await renderToHtml(
      <Section
        recipeRailTitle="Rail Title Sentinel"
        recipeRail={railItems}
        loadingRecipeRail={true}
      />,
    );
    assert.ok(html.includes("Rail Title Sentinel"), "the heading renders while loading");
    assert.ok(html.includes("SkeletonBone"), "skeleton rows render while loading");
    assert.ok(!html.includes("Alpha Rail Sentinel"), "real titles stay hidden while loading");
  });
});
