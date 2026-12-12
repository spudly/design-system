/**
 * Tests for RecipeRow (#1032 tranche 9): the shared recipe row
 * (#657) mapping a RecipeRowItem onto MediaRow, with the
 * RatingStars log-cook control as its subtitle action — present
 * only when a log-cook callback exists, the item allows logging,
 * and no accessory owns the action surface. The component is
 * called directly and the MediaRow element it returns is
 * inspected; the stars' press is invoked to pin the callback's
 * recipe id.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

type RowElement = { type: unknown; props: Record<string, unknown> };
type ActionElement = { type: unknown; props: Record<string, unknown> };

type RowRuntime = {
  RecipeRow: (props: Record<string, unknown>) => RowElement;
  MediaRow: unknown;
  RatingStars: unknown;
};

let runtimePromise: Promise<RowRuntime> | undefined;
function loadRuntime(): Promise<RowRuntime> {
  runtimePromise ??= (async () => {
    const row = (await import("../../../dist/pages/shared/recipeRow.js")) as Record<
      string,
      unknown
    >;
    const media = (await import("../../../dist/widgets/data/MediaRow.js")) as Record<
      string,
      unknown
    >;
    const stars = (await import("../../../dist/widgets/form/RatingStars.js")) as Record<
      string,
      unknown
    >;
    return {
      RecipeRow: row.RecipeRow as RowRuntime["RecipeRow"],
      MediaRow: media.MediaRow,
      RatingStars: stars.RatingStars,
    };
  })();
  return runtimePromise;
}

const item = {
  id: "rec-9",
  href: "/recipes/rec-9",
  title: "Weeknight Soup",
  subtitle: "4 servings · 30 min",
  rating: 4,
  imageUrl: "https://example.com/soup.jpg",
  badgeLabel: "Shared with you",
  warningLabel: "Has recipe warnings",
};

void test("the item's display fields cross to MediaRow unchanged", async () => {
  const { RecipeRow, MediaRow } = await loadRuntime();
  const tree = RecipeRow({ item });
  assert.equal(tree.type, MediaRow, "the row is the shared MediaRow composition");
  for (const key of ["href", "title", "subtitle", "badgeLabel", "warningLabel", "imageUrl"]) {
    assert.equal(tree.props[key], item[key as keyof typeof item], `${key} passes through`);
  }
  assert.equal(tree.props.subtitleAction, undefined, "no log-cook callback, no control");
  assert.equal(tree.props.accessory, undefined, "no accessory was supplied");
});

void test("a rated recipe's stars are the log-cook control and report the item id", async () => {
  const { RecipeRow, RatingStars } = await loadRuntime();
  const logged: string[] = [];
  const tree = RecipeRow({
    item,
    onLogCookPress: (id: string) => {
      logged.push(id);
    },
  });
  const action = tree.props.subtitleAction as ActionElement;
  assert.equal(action.type, RatingStars, "the subtitle action is the RatingStars control");
  assert.equal(action.props.rating, 4, "the display rating reaches the stars");
  assert.equal(
    action.props.accessibilityLabel,
    "Log a cook of Weeknight Soup, rated 4 out of 5 stars",
    "a rated recipe's control names the cook and the rating",
  );
  (action.props.onPress as () => void)();
  assert.deepEqual(logged, ["rec-9"], "pressing the stars logs a cook for the item's id");
});

void test("an unrated recipe's control drops the rating clause from its name", async () => {
  const { RecipeRow } = await loadRuntime();
  for (const rating of [null, 0, undefined]) {
    const tree = RecipeRow({
      item: { ...item, rating },
      onLogCookPress: () => undefined,
    });
    const action = tree.props.subtitleAction as ActionElement;
    assert.equal(
      action.props.accessibilityLabel,
      "Log a cook of Weeknight Soup",
      `rating ${String(rating)} reads as unrated`,
    );
  }
});

void test("canLogCook false suppresses the control even with a callback", async () => {
  const { RecipeRow } = await loadRuntime();
  const tree = RecipeRow({
    item: { ...item, canLogCook: false },
    onLogCookPress: () => undefined,
  });
  assert.equal(tree.props.subtitleAction, undefined, "the host's capability gate wins");
});

void test("an accessory owns the action surface and suppresses the log-cook control", async () => {
  const { RecipeRow } = await loadRuntime();
  const accessory = { marker: "accessory-sentinel" };
  const tree = RecipeRow({ item, onLogCookPress: () => undefined, accessory });
  assert.equal(tree.props.accessory, accessory, "the accessory reaches MediaRow by reference");
  assert.equal(tree.props.subtitleAction, undefined, "no stars compete with the accessory");
  const nullAccessory = RecipeRow({ item, onLogCookPress: () => undefined, accessory: null });
  assert.equal(nullAccessory.props.accessory, undefined, "a null accessory is no accessory");
  assert.notEqual(
    nullAccessory.props.subtitleAction,
    undefined,
    "the log-cook control returns when the accessory is null",
  );
});
