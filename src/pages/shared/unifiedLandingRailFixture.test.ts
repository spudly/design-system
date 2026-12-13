/**
 * Tests for unifiedLandingRailFixture (#1032 tranche 9): the
 * shared public recipe rail (#1002) both landing variants
 * render. Rail items are data-shaped like the host's
 * PublicRecipeDiscoveryItem and server-ordered rating-first;
 * each item's href is the permalink the host composes from
 * its id and slug, and every DiscoveryCard field the rail
 * renders (title, image, rating, author) is populated.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

type RailItem = {
  id: string;
  slug: string;
  title: string;
  imageUrl?: string | null;
  communityRating?: number | null;
  authorDisplayName?: string | null;
  href: string;
};

const { unifiedLandingRailFixture } = (await import(
  "../../../dist/pages/shared/unifiedLandingRailFixture.js"
)) as {
  unifiedLandingRailFixture: {
    recipeRailTitle: string;
    recipeRailEmptyMessage: string;
    recipeRail: RailItem[];
  };
};

void test("the rail carries its heading and its empty-state message", () => {
  assert.equal(unifiedLandingRailFixture.recipeRailTitle, "From the community");
  assert.ok(
    unifiedLandingRailFixture.recipeRailEmptyMessage.length > 0,
    "an empty rail still has copy to render",
  );
  assert.equal(unifiedLandingRailFixture.recipeRail.length, 2, "the story rail shows two recipes");
});

void test("every rail item is a complete discovery item with its permalink href", () => {
  for (const item of unifiedLandingRailFixture.recipeRail) {
    assert.ok(item.title.length > 0, "the card title is present");
    assert.equal(typeof item.imageUrl, "string", `${item.title} carries its photo`);
    assert.ok((item.imageUrl ?? "").length > 0);
    assert.equal(typeof item.communityRating, "number", `${item.title} carries its rating`);
    assert.ok((item.authorDisplayName ?? "").length > 0, `${item.title} names its author`);
    assert.equal(
      item.href,
      `/recipe/${item.id}/${item.slug}`,
      "the href is the permalink composed from the item's id and slug",
    );
  }
});

void test("rail ids and slugs are unique and the order is rating-first", () => {
  const rail = unifiedLandingRailFixture.recipeRail;
  assert.equal(new Set(rail.map((item) => item.id)).size, rail.length, "ids are unique");
  assert.equal(new Set(rail.map((item) => item.slug)).size, rail.length, "slugs are unique");
  const ratings = rail.map((item) => item.communityRating ?? 0);
  assert.deepEqual(ratings, [...ratings].sort((a, b) => b - a), "the host's rating-first order holds");
  assert.ok(ratings.every((rating) => rating > 0 && rating <= 5), "ratings sit on the 0–5 scale");
});
