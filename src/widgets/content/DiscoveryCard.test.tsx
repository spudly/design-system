/**
 * Runtime contract tests for DiscoveryCard's photo-forward
 * masonry tile and its per-card toggle actions
 * (spudly/design-system#1205, actions from #791), rendered
 * against the built output (SSR — `npm test` builds before
 * running):
 *
 * 1. The tile renders its title as its only text — no author
 *    line and no nutrition/satiety line.
 * 2. With `actions`, the tile renders one toggle button per
 *    action, named by the action's host-supplied label and
 *    announcing its host-supplied pressed state through
 *    `aria-pressed`.
 * 3. The toggle buttons are SIBLINGS of the card's link, never
 *    nested inside the anchor — activating one must not
 *    navigate.
 * 4. Without actions (or with an empty array) no toggle button
 *    renders and the tile is exactly the plain link tile.
 * 5. Without an image the tile still renders (the no-image
 *    placeholder case) with its title and link intact.
 * 6. The overlay buttons render on the shared translucent
 *    chip with dark resting ink (#1257), so their contrast no
 *    longer depends on the photo behind them.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { readCode } from "../../../test/sourceRead.js";
import { loadDistSsrRuntime, renderSsr, type TypedSsrRuntime } from "../../../test/ssrRuntime.js";

const code = readCode("src/widgets/content/DiscoveryCard.tsx");

type DiscoveryCardAction = {
  id: string;
  label: string;
  icon: "bookmark" | "thumbsDown" | "trash";
  pressed: boolean;
  onSelect: () => void;
};

type DiscoveryCardProps = {
  title: string;
  href: string;
  imageUrl?: string | null;
  actions?: DiscoveryCardAction[];
};

type Runtime = TypedSsrRuntime<{
  DiscoveryCard: import("react").ComponentType<DiscoveryCardProps>;
}>;

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadDistSsrRuntime((dist) => ({
    DiscoveryCard: dist.DiscoveryCard as Runtime["DiscoveryCard"],
  }));
  return runtimePromise;
}

async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

const cardProps = {
  title: "Creamy Tuscan Garlic Chicken",
  href: "/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken",
};

const noop = () => {
  /* noop */
};

void describe("discoveryCardTile", () => {
  void test("the tile renders the title as its only text line", async () => {
    const { DiscoveryCard } = await loadRuntime();
    const html = await renderToHtml(<DiscoveryCard {...cardProps} />);
    assert.ok(html.includes("Creamy Tuscan Garlic Chicken"), "the title renders below the photo");
    assert.ok(!html.includes("By "), "no author line renders on the tile");
    assert.ok(!html.includes("Satiety"), "no nutrition/satiety line renders on the tile");
    assert.ok(
      html.includes('href="/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken"'),
      "the tile stays a real anchor to its permalink",
    );
  });

  void test("a card with actions renders one toggle button per action with its pressed state", async () => {
    const { DiscoveryCard } = await loadRuntime();
    const html = await renderToHtml(
      <DiscoveryCard
        {...cardProps}
        actions={[
          { id: "save", label: "Save this recipe", icon: "bookmark", pressed: true, onSelect: noop },
          { id: "hide", label: "Not interested in this recipe", icon: "thumbsDown", pressed: false, onSelect: noop },
        ]}
      />,
    );
    assert.match(html, /aria-label="Save this recipe"/, "each button is named by its host-supplied label");
    assert.match(html, /aria-label="Not interested in this recipe"/, "each button is named by its host-supplied label");
    assert.match(html, /aria-pressed="true"/, "a pressed action announces aria-pressed=true");
    assert.match(html, /aria-pressed="false"/, "an unpressed action announces aria-pressed=false");
    assert.ok(!html.includes("aria-haspopup"), "the redesign renders no overflow-menu trigger");
  });

  void test("the toggle buttons are not nested inside the card's anchor", async () => {
    const { DiscoveryCard } = await loadRuntime();
    const html = await renderToHtml(
      <DiscoveryCard
        {...cardProps}
        actions={[{ id: "save", label: "Save this recipe", icon: "bookmark", pressed: false, onSelect: noop }]}
      />,
    );
    const anchorStart = html.indexOf("<a ");
    const anchorEnd = html.indexOf("</a>");
    assert.ok(anchorStart !== -1 && anchorEnd > anchorStart, "the card must render its anchor");
    const anchorHtml = html.slice(anchorStart, anchorEnd);
    assert.ok(
      !anchorHtml.includes("Save this recipe"),
      "the toggle buttons must be siblings of the link, not nested inside it",
    );
    assert.ok(
      html.indexOf("Save this recipe") > anchorEnd,
      "the toggle buttons must render outside the anchor element",
    );
  });

  void test("the overlay buttons sit on the shared chip with dark resting ink (source, #1257)", () => {
    assert.match(
      code,
      /ACTION_CHIP_FILL = "rgba\(255, 255, 255, 0\.92\)"/,
      "the row's backing is the near-opaque light chip fill, independent of the photo",
    );
    assert.match(
      code,
      /backgroundColor=\{ACTION_CHIP_FILL\}/,
      "the chip fill backs the action row",
    );
    assert.match(
      code,
      /borderRadius=\{tokens\.radii\.full\}/,
      "the chip is a pill wrapping the row's existing box",
    );
    assert.match(
      code,
      /variant="secondary"/,
      "the resting buttons take the secondary ghost ink (gray10) so glyphs stay dark on the light chip",
    );
    assert.match(
      code,
      /paddingVertical=\{tokens\.spacing\[1\]\}/,
      "the chip keeps a vertical rim so a pressed button's fill cannot span the pill's full height (PR #1259)",
    );
    assert.match(
      code,
      /paddingHorizontal=\{tokens\.spacing\[2\]\}/,
      "the chip keeps an end rim wide enough that a pressed button's corners stay inside the pill's curved ends (PR #1259)",
    );
  });

  void test("a card without actions renders no toggle buttons", async () => {
    const { DiscoveryCard } = await loadRuntime();
    const plain = await renderToHtml(<DiscoveryCard {...cardProps} />);
    assert.ok(!plain.includes("aria-pressed"), "no actions must render no toggle buttons");
    const empty = await renderToHtml(<DiscoveryCard {...cardProps} actions={[]} />);
    assert.ok(!empty.includes("aria-pressed"), "an empty actions array must render no toggle buttons");
  });

  void test("a card without an image renders the placeholder case with title and link intact", async () => {
    const { DiscoveryCard } = await loadRuntime();
    const html = await renderToHtml(<DiscoveryCard {...cardProps} imageUrl={null} />);
    assert.ok(html.includes("Creamy Tuscan Garlic Chicken"), "the title renders without an image");
    assert.ok(
      html.includes('href="/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken"'),
      "the link renders without an image",
    );
    assert.ok(!html.includes("<img"), "no image element renders in the placeholder case");
  });
});
