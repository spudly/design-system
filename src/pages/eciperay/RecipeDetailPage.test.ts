/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract test for RecipeDetailPage (spudly/design-system#49,
 * wave A): Eciperay's recipe detail screen as a controlled DS page
 * component, following the RecipesPage pilot.
 *
 * Converted from source scans to runtime checks in #981: the
 * page is SSR-rendered from the built output with fixture data
 * (and, for callback wiring, called directly with its returned
 * element tree expanded through the page-local panels) — the
 * state union's rendered states, the section order, the slots'
 * rendered positions, the optional content's clean omission,
 * the guest form's error copy and absent CTA bar (#974), and the shared-shape
 * treatments are all observable in the rendered output.
 * Deleted: the story source scans (story coverage is not
 * runtime-observable), the file-absence check for the retired
 * shared recipeStatusBadges map and the other absence pins for
 * removed contract members (tabs, version picker, CandidateList
 * activation, recipe status — absence of a prop is a type-level
 * property enforced by the TypeScript build, and the rendered
 * absences that ARE observable are pinned below), the
 * lineHeight scan (#162's rule is a styling invariant, not
 * runtime-observable), the fixed-shell frame platform-split
 * pins (native layout geometry is not SSR-observable), the
 * NutritionPanel union source scan (the union is a type-level
 * contract; the panel's rendered states are its own tests'
 * concern), and the icon-name source pins' component-absence
 * half (the rendered print/share buttons' icon names and
 * accessible labels are pinned below instead). The dist
 * `.d.ts` read below is a built-artifact read, not a source
 * read, and stays.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode, readRepoFile } from "../../../test/sourceRead.js";
import { loadRecipeDetailPageRuntime as loadBehaviorRuntime, recipeDetailOwnerProps as behaviorOwnerProps, loadRecipeDetailPageRuntime as loadRuntime, recipeDetailGuestProps, recipeDetailOwnerProps as ownerProps } from "../../../test/recipeDetailFixtures.js";
import { findBehaviorElements, type BehaviorElement } from "../../../test/elementTree.js";
import * as servingsScaleControls from "../../../test/servingsScaleControlsShared.js";

// ---------------------------------------------------------------------------
// Versions-history behavior tests (#936): rendered-output and
// element-tree checks — these do NOT read source files. The SSR
// cases render the built page; the callback case walks the
// element tree the page function returns, expanding the
// hook-free history panel, and presses the Restore buttons it
// finds there.
// ---------------------------------------------------------------------------

const behaviorVersions = [
  {
    id: "version-3",
    versionNumber: 3,
    changeSummary: "Sear the chicken harder",
    dateLabel: "Oct 12, 2026",
    isCurrent: true,
  },
  { id: "version-2", versionNumber: 2, changeSummary: "Initial import", dateLabel: "Sep 28, 2026" },
  { id: "version-1", versionNumber: 1, dateLabel: "Sep 20, 2026" },
];

type BehaviorKit = {
  runtime: Record<string, unknown>;
  React: { createElement: (...args: unknown[]) => unknown };
  renderToHtml: (element: unknown) => Promise<string>;
};

/** The behavior tests' shared kit: the runtime plus typed handles
 * on its React and its HTML renderer. */
async function behaviorKit(): Promise<BehaviorKit> {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as BehaviorKit["React"];
  const renderToHtml = runtime.renderToHtml as BehaviorKit["renderToHtml"];
  return { runtime, React, renderToHtml };
}

void test("behavior: version rows render in History with summary, date fallback, and the Current marker (#936)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerProps({
        versionHistory: {
          versions: behaviorVersions,
          onRestoreVersionPress: () => {
            /* noop */
          },
        },
      }),
    ),
  );
  assert.ok(html.includes("History"), "the section is headed History");
  assert.ok(html.includes("v3 — Sear the chicken harder"), "the current row shows its edit name");
  assert.ok(html.includes("v2 — Initial import"), "a non-current row shows its edit name");
  assert.ok(
    html.includes("v1 — Sep 20, 2026"),
    "a row without an edit name falls back to its date",
  );
  assert.ok(html.includes("Current"), "the current version is marked");
  assert.ok(html.includes("Restore version 2"), "a non-current row carries a Restore action");
  assert.ok(html.includes("Restore version 1"), "the oldest row carries a Restore action");
  assert.ok(!html.includes("Restore version 3"), "the current row carries no Restore action");
});

void test("behavior: read-only version history renders rows without Restore actions (#936)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerProps({
        versionHistory: { versions: behaviorVersions },
      }),
    ),
  );
  assert.ok(html.includes("v2 — Initial import"), "rows still render without a restore callback");
  assert.ok(html.includes("Current"), "the current marker still renders");
  assert.ok(!html.includes("Restore version"), "no Restore actions render in the read-only form");
});

void test("behavior: pressing Restore reports the version id, and an open restoreConfirmation renders its dialog (#936)", async () => {
  const runtime = await loadBehaviorRuntime();
  const Page = runtime.RecipeDetailPage as (props: Record<string, unknown>) => unknown;
  const restored: string[] = [];
  const tree = Page(
    behaviorOwnerProps({
      versionHistory: {
        versions: behaviorVersions,
        onRestoreVersionPress: (versionId: string) => {
          restored.push(versionId);
        },
      },
    }),
  );
  const historyPanel = findBehaviorElements(tree).find(
    (element) => element.props.versionHistory !== undefined,
  );
  assert.ok(historyPanel, "the page renders a history panel carrying versionHistory");
  const panelTree = (historyPanel.type as (props: Record<string, unknown>) => unknown)(
    historyPanel.props,
  );
  const rowsElement = findBehaviorElements(panelTree).find(
    (element) => element.props.versionHistory !== undefined && element !== historyPanel,
  );
  assert.ok(rowsElement, "the history panel renders the version rows");
  const rowsTree = (rowsElement.type as (props: Record<string, unknown>) => unknown)(
    rowsElement.props,
  );
  const restoreButtons = findBehaviorElements(rowsTree).filter(
    (element) =>
      typeof element.props.accessibilityLabel === "string" &&
      element.props.accessibilityLabel.startsWith("Restore version"),
  );
  assert.equal(restoreButtons.length, 2, "exactly the two non-current rows carry Restore buttons");
  for (const button of restoreButtons) {
    (button.props.onPress as () => void)();
  }
  assert.deepEqual(
    restored,
    ["version-2", "version-1"],
    "each Restore press reports its version id",
  );
  // The confirmation dialog itself renders through a portal,
  // so its title is not in SSR output; the page-level behavior
  // is that the tree carries a confirmation element with the
  // host's restoreConfirmation props verbatim.
  const confirmTree = Page(
    behaviorOwnerProps({
      versionHistory: {
        versions: behaviorVersions,
        onRestoreVersionPress: () => {
          /* noop */
        },
      },
      restoreConfirmation: {
        open: true,
        onOpenChange: () => {
          /* noop */
        },
        title: "Restore this version?",
        description: "v2: Initial import becomes the current version.",
        confirmLabel: "Restore",
        confirmTone: "primary" as const,
        cancelLabel: "Cancel",
        onConfirm: () => {
          /* noop */
        },
      },
    }),
  );
  const confirmation = findBehaviorElements(confirmTree).find(
    (element) => element.props.title === "Restore this version?",
  );
  assert.ok(confirmation, "the page renders the restore confirmation from its data prop");
  assert.equal(confirmation.props.open, true, "the confirmation carries the host's open flag");
  assert.equal(
    confirmation.props.confirmLabel,
    "Restore",
    "the confirmation carries its confirm label",
  );
});

// ---------------------------------------------------------------------------
// Attribution behavior tests (#945): rendered-output checks on
// the SSR HTML — these do NOT read source files. The linked
// form must render a real anchor whose text is the label (the
// label is the link's accessible name); the text-only form
// renders the label with no anchor; an absent or null
// attribution renders nothing. Both page forms are covered.
// ---------------------------------------------------------------------------

const behaviorAttributionHref = "https://example.com/recipes/tuscan-chicken";
const behaviorAttributionLinkLabel = "Recipe from Example Kitchen";
const behaviorAttributionTextLabel = "From The Weeknight Cookbook by A. Cook";

function behaviorOwnerPropsWithOverview(
  overviewExtra: Record<string, unknown>,
): Record<string, unknown> {
  const props = behaviorOwnerProps();
  props.overview = {
    ...(props.overview as Record<string, unknown>),
    ...overviewExtra,
  };
  return props;
}

function behaviorGuestProps(overviewExtra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    state: "ready",
    viewer: "signedOut",
    overview: {
      title: "Tuscan Chicken",
      servingsLabel: "4",
      tags: [],
      ...overviewExtra,
    },
    ingredients: {
      servings: 4,
      onServingsChange: () => {
        /* noop */
      },
      scaleValue: "1",
      onScaleChange: () => {
        /* noop */
      },
      ingredients: [],
    },
    instructions: { instructions: [] },
  };
}

function assertAttributionLink(html: string, form: string): void {
  const hrefIndex = html.indexOf(`href="${behaviorAttributionHref}"`);
  assert.ok(hrefIndex !== -1, `${form}: the attribution renders an anchor with the source href`);
  const anchorEnd = html.indexOf("</a>", hrefIndex);
  assert.ok(
    html.slice(hrefIndex, anchorEnd).includes(behaviorAttributionLinkLabel),
    `${form}: the label is the link's text (its accessible name)`,
  );
}

function assertAttributionTextOnly(html: string, form: string): void {
  assert.ok(
    html.includes(behaviorAttributionTextLabel),
    `${form}: the text-only attribution label renders`,
  );
  assert.ok(
    !html.includes(behaviorAttributionHref),
    `${form}: no anchor carries the attribution when no href is passed`,
  );
}

function assertNoAttribution(html: string, form: string): void {
  assert.ok(
    !html.includes(behaviorAttributionLinkLabel) && !html.includes(behaviorAttributionTextLabel),
    `${form}: no attribution line renders`,
  );
}

void test("behavior: owner attribution with an href renders as a link named by its label (#945)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({
        attribution: { label: behaviorAttributionLinkLabel, href: behaviorAttributionHref },
      }),
    ),
  );
  assertAttributionLink(html, "owner form");
});

void test("behavior: owner attribution without an href renders as plain text (#945)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({
        attribution: { label: behaviorAttributionTextLabel },
      }),
    ),
  );
  assertAttributionTextOnly(html, "owner form");
});

void test("behavior: owner overview renders no attribution when it is absent or null (#945)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  assertNoAttribution(
    await renderToHtml(React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps())),
    "owner form (absent)",
  );
  assertNoAttribution(
    await renderToHtml(
      React.createElement(
        runtime.RecipeDetailPage,
        behaviorOwnerPropsWithOverview({
          attribution: null,
        }),
      ),
    ),
    "owner form (null)",
  );
});

void test("behavior: guest attribution with an href renders as a link named by its label (#945)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorGuestProps({
        attribution: { label: behaviorAttributionLinkLabel, href: behaviorAttributionHref },
      }),
    ),
  );
  assertAttributionLink(html, "guest form");
});

void test("behavior: guest attribution without an href renders as plain text (#945)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorGuestProps({
        attribution: { label: behaviorAttributionTextLabel },
      }),
    ),
  );
  assertAttributionTextOnly(html, "guest form");
});

// ---------------------------------------------------------------------------
// Warnings behavior tests (#948): rendered-output checks on the
// SSR HTML — these do NOT read source files. The owner form
// renders the host-supplied warnings as a warning alert (the
// heading plus each line) above the overview; absent, null, or
// empty-lines warnings render nothing.
// ---------------------------------------------------------------------------

const behaviorWarningsHeading = "Recipe warnings";
const behaviorWarningLineOne = "Missing photo: this recipe has no hero image yet.";
const behaviorWarningLineTwo = "Nutrition has not been estimated for the current version.";

void test("behavior: owner warnings render the heading and each line above the overview (#948)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerProps({
        warnings: {
          heading: behaviorWarningsHeading,
          lines: [behaviorWarningLineOne, behaviorWarningLineTwo],
        },
      }),
    ),
  );
  assert.ok(html.includes(behaviorWarningsHeading), "the warnings heading renders");
  assert.ok(html.includes(behaviorWarningLineOne), "the first warning line renders");
  assert.ok(html.includes(behaviorWarningLineTwo), "the second warning line renders");
  assert.ok(
    html.includes('role="alert"'),
    "the warnings render with the alert role (warning severity)",
  );
  const warningsIndex = html.indexOf(behaviorWarningsHeading);
  const overviewIndex = html.indexOf("Tuscan Chicken");
  assert.ok(
    warningsIndex !== -1 && overviewIndex !== -1 && warningsIndex < overviewIndex,
    "the warnings block renders above the overview section",
  );
});

void test("behavior: owner overview renders no warnings when they are absent, null, or empty (#948)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  for (const extra of [
    {},
    { warnings: null },
    { warnings: { heading: behaviorWarningsHeading, lines: [] } },
  ]) {
    const html = await renderToHtml(
      React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps(extra)),
    );
    assert.ok(
      !html.includes(behaviorWarningsHeading) &&
        !html.includes(behaviorWarningLineOne) &&
        !html.includes(behaviorWarningLineTwo),
      `no warnings block renders for ${JSON.stringify(extra)}`,
    );
  }
});

void test("behavior: guest overview renders no attribution when it is absent or null (#945)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  assertNoAttribution(
    await renderToHtml(React.createElement(runtime.RecipeDetailPage, behaviorGuestProps())),
    "guest form (absent)",
  );
  assertNoAttribution(
    await renderToHtml(
      React.createElement(
        runtime.RecipeDetailPage,
        behaviorGuestProps({
          attribution: null,
        }),
      ),
    ),
    "guest form (null)",
  );
});

// ---------------------------------------------------------------------------
// Runtime conversions (#981): rendered-output and element-tree
// checks replacing the former source scans — these do NOT read
// source files. The barrel check reads the built pages type
// surface (a dist artifact). Deleted with the scans: the
// ConfirmActionView render-order pins (the confirmations render
// through a portal, so their relative order is not observable
// in SSR output) and the restore story's tone pin (story
// coverage is not runtime-observable; the confirmation's
// element-tree presence is pinned by the #936 behavior test
// above).
// ---------------------------------------------------------------------------

void test("RecipeDetailPage is exported from its built per-component page module", async () => {
  const runtime = await loadBehaviorRuntime();
  assert.equal(typeof runtime.RecipeDetailPage, "function");
  const types = readRepoFile("dist/pages/eciperay/RecipeDetailPage.d.ts");
  assert.match(types, /RecipeDetailPage/);
  assert.ok(
    !types.includes("RecipeDetailPageTab"),
    "the removed tab type stays off the page module (#71)",
  );
  assert.ok(
    !types.includes("RecipeDetailPageVersion,"),
    "the removed version-picker type stays off the page module (#936)",
  );
});

void test("behavior: the loading state renders skeletons, never the recipe chrome (#278)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, { state: "loading" }),
  );
  assert.ok(html.includes("Ingredients"), "the skeleton composition keeps the section headings");
  assert.ok(html.includes("Nutrition"), "the skeleton composition runs through Nutrition");
  assert.ok(!html.includes("Tuscan Chicken"), "no real recipe content renders while loading");
  assert.ok(!html.includes("Start Cooking"), "the ready chrome does not render while loading");
});

void test("behavior: the owner sections render in tab order in one scroll, details below Start Cooking (#71, #721)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps()),
  );
  const sequence = [
    "Tuscan Chicken",
    "Ingredients",
    "4 servings",
    "Instructions",
    "Start Cooking",
    "History",
    "Nutrition",
  ];
  let lastAt = -1;
  for (const marker of sequence) {
    const at = html.indexOf(marker);
    assert.ok(at > lastAt, `${marker} renders after the previous marker in the one scroll`);
    lastAt = at;
  }
});

// ---------------------------------------------------------------------------
// Star-overlay ratings, servings pill + sheet, and
// comments-only-when-present (#1067): rendered-output checks on
// the SSR HTML plus element-tree pins for the wiring the SSR
// output cannot show (the overlay's ratings prop, the sheet's
// ingredients view-model). The ratings card's copy and the
// in-flow servings/scale controls must be gone from the
// rendered page; the sheet's controls render only inside the
// (closed, portalled) sheet, never in the page flow.
// ---------------------------------------------------------------------------

function countStars(html: string): number {
  return html.split("★").length - 1;
}

void test("behavior: the hero overlay renders only the personal rating when both exist, with no ratings card (#1067)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({
        imageUrl: "https://example.com/hero.jpg",
        ratings: {
          communityRating: 4.6,
          personalRating: 4,
          onCommunityRatingPress: () => {
            /* noop */
          },
          onPersonalRatingPress: () => {
            /* noop */
          },
        },
      }),
    ),
  );
  assert.equal(countStars(html), 5, "only one five-star row renders over the hero");
  assert.ok(html.includes("Your rating"), "the rendered row carries the personal accessible name");
  assert.ok(
    !html.includes("Community rating"),
    "the community row does not render beside a personal rating",
  );
  assert.ok(!html.includes("No community ratings yet"), "no ratings-card copy renders");
  assert.ok(!html.includes("COMMUNITY RATING"), "no ratings-card heading renders");
});

void test("behavior: no personal rating falls back to the community row; neither rating collapses to one gray star (#1067)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const unrated = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({
        imageUrl: "https://example.com/hero.jpg",
        ratings: { personalRating: null },
      }),
    ),
  );
  assert.equal(countStars(unrated), 1, "only the single gray star renders");
  const communityOnly = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({
        imageUrl: "https://example.com/hero.jpg",
        ratings: {
          communityRating: 4.6,
          personalRating: null,
          onPersonalRatingPress: () => {
            /* noop */
          },
        },
      }),
    ),
  );
  assert.equal(
    countStars(communityOnly),
    5,
    "the community row renders when there is no personal rating",
  );
  assert.ok(
    communityOnly.includes("Community rating"),
    "the community row carries its accessible name",
  );
  const noOverlay = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({ imageUrl: "https://example.com/hero.jpg" }),
    ),
  );
  assert.equal(countStars(noOverlay), 0, "no ratings prop renders no overlay stars");
});

void test("behavior: the servings pill sits in the page flow and the sheet's controls do not (#1067)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps()),
  );
  assert.ok(html.includes("4 servings"), "the pill shows the current servings count");
  assert.ok(!html.includes("Decrease Servings"), "no in-flow servings stepper renders");
  assert.ok(!html.includes("Custom scale"), "no in-flow scale selector renders");
  const Page = runtime.RecipeDetailPage as (props: Record<string, unknown>) => unknown;
  const tree = Page(behaviorOwnerProps());
  const sheet = findBehaviorElements(tree).find(
    (element) => element.props.view !== undefined && element.props.overview === undefined,
  );
  assert.ok(sheet, "the page renders its servings sheet from the ingredients view-model");
});

void test("behavior: comments render only when the recipe has them, in both forms (#1067)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const ownerEmpty = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({ comments: { comments: [] } }),
    ),
  );
  assert.ok(!ownerEmpty.includes("Comments"), "an empty owner comments list renders no section");
  const ownerWith = behaviorOwnerPropsWithOverview({
    comments: {
      comments: [{ id: "c1", authorName: "Alex", body: "Doubled the garlic — perfect." }],
    },
  });
  const ownerHtml = await renderToHtml(React.createElement(runtime.RecipeDetailPage, ownerWith));
  assert.ok(ownerHtml.includes("Doubled the garlic — perfect."), "the owner comment renders");
  const guestEmptyProps = behaviorGuestProps({});
  guestEmptyProps.comments = { comments: [] };
  const guestEmpty = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, guestEmptyProps),
  );
  assert.ok(!guestEmpty.includes("Comments"), "an empty guest comments list renders no section");
  const guestWith = behaviorGuestProps({});
  guestWith.comments = {
    comments: [{ id: "c1", authorName: "Jamie", body: "Made this last night." }],
  };
  const guestHtml = await renderToHtml(React.createElement(runtime.RecipeDetailPage, guestWith));
  assert.ok(guestHtml.includes("Made this last night."), "the guest comment renders");
});

void test("behavior: the built contract carries the #1067 ratings and drops the card contract", () => {
  const types = readRepoFile("dist/pages/eciperay/RecipeDetailPage.d.ts");
  assert.ok(
    types.includes("onCommunityRatingPress"),
    "the community press intent is in the contract",
  );
  assert.ok(
    types.includes("onPersonalRatingPress"),
    "the personal press intent is in the contract",
  );
  assert.ok(!types.includes("onViewerRatingChange"), "the card's rating-change callback is gone");
  assert.ok(!types.includes("RecipeDetailPageViewerRating"), "the card's viewer type is gone");
});

void test("behavior: optional content is omitted cleanly, never rendered as a shell", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const minimal = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps()),
  );
  assert.ok(!minimal.includes('href="/recipes/1/edit"'), "no Edit link without an editHref");
  assert.ok(!minimal.includes("Substitutions"), "no substitutions panel without substitutions");
  const loaded = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({ editHref: "/recipes/1/edit" }),
    ),
  );
  assert.ok(loaded.includes('href="/recipes/1/edit"'), "the Edit action renders with its href");
  const withSubstitutions = behaviorOwnerProps();
  (withSubstitutions.ingredients as Record<string, unknown>).substitutions = [
    { ingredient: "Butter", suggestions: "Use olive oil" },
  ];
  const subsHtml = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, withSubstitutions),
  );
  assert.ok(subsHtml.includes("Substitutions"), "the substitutions panel renders with data");
  assert.ok(subsHtml.includes("Butter"), "the substituted ingredient renders");
});

void test("behavior: the overview pill and cooking tips render from the overview data (#721, #918)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({
        categoryLabel: "Chicken",
        totalTimeLabel: "45m",
        cookingTipLabels: ["Tip: Let the chicken rest 5 minutes before slicing."],
      }),
    ),
  );
  assert.ok(html.includes("Chicken"), "the category part renders in the metadata pill");
  assert.ok(html.includes("45m"), "the total-time part renders in the metadata pill");
  assert.ok(html.includes("Serves 4"), "the servings part renders in the metadata pill");
  const startAt = html.indexOf("Start Cooking");
  const tipAt = html.indexOf("Tip: Let the chicken rest 5 minutes before slicing.");
  assert.ok(tipAt > startAt, "each cooking tip renders under the Start Cooking action");
});

void test("behavior: the cook-log form replaces the Log a cook button while the form is open (#687)", async () => {
  const runtime = await loadBehaviorRuntime();
  const Page = runtime.RecipeDetailPage as (props: Record<string, unknown>) => unknown;
  const expandHistory = (props: Record<string, unknown>): BehaviorElement[] => {
    const panel = findBehaviorElements(Page(props)).find(
      (element) => element.props.history !== undefined,
    );
    assert.ok(panel, "the page renders its history panel");
    return findBehaviorElements(
      (panel.type as (props: Record<string, unknown>) => unknown)(panel.props),
    );
  };
  const withButton = behaviorOwnerProps();
  (withButton.history as Record<string, unknown>).onLogCookPress = () => {
    /* noop */
  };
  const closed = expandHistory(withButton);
  assert.ok(
    closed.some((element) => element.props.children === "Log a cook"),
    "the Log a cook button renders with its callback",
  );
  assert.ok(
    !closed.some((element) => element.props.title === "Log your cook"),
    "no RatingForm renders while no form data is passed",
  );
  const withForm = behaviorOwnerProps();
  (withForm.history as Record<string, unknown>).onLogCookPress = () => {
    /* noop */
  };
  (withForm.history as Record<string, unknown>).cookLogForm = {
    title: "Log your cook",
    onSubmit: () => {
      /* noop */
    },
    onSkip: () => {
      /* noop */
    },
    isPending: false,
  };
  const open = expandHistory(withForm);
  const form = open.find((element) => element.props.title === "Log your cook");
  assert.ok(form, "the RatingForm renders from the history data prop (#687)");
  assert.equal(form.props.variant, "light", "the form renders in its light variant");
  assert.ok(
    !open.some((element) => element.props.children === "Log a cook"),
    "the Log a cook button does not render while the form is open",
  );
});

void test("behavior: cook-log entries carry an entry-specific Delete action only with the callback (#266)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const withDelete = behaviorOwnerProps();
  (withDelete.history as Record<string, unknown>).cookLogs = [
    { id: "log-1", dateLabel: "Oct 12, 2026", starRating: 5 },
  ];
  (withDelete.history as Record<string, unknown>).onDeleteCookLogPress = () => {
    /* noop */
  };
  const html = await renderToHtml(React.createElement(runtime.RecipeDetailPage, withDelete));
  assert.ok(
    html.includes("Delete cook log 1 from Oct 12, 2026"),
    "the entry's Delete action is named by position and date",
  );
  const readOnly = behaviorOwnerProps();
  (readOnly.history as Record<string, unknown>).cookLogs = [
    { id: "log-1", dateLabel: "Oct 12, 2026", starRating: 5 },
  ];
  const readOnlyHtml = await renderToHtml(React.createElement(runtime.RecipeDetailPage, readOnly));
  assert.ok(
    !readOnlyHtml.includes("Delete cook log"),
    "no Delete action renders without the callback",
  );
});

const detailOnPrintPress = () => {
  /* noop */
};
const detailOnSharePress = () => {
  /* noop */
};
const detailOnCreateDraftPress = () => {
  /* noop */
};
const detailOnTweakManuallyPress = () => {
  /* noop */
};

void test("behavior: print/share name the icons by name, and the draft/tweak actions follow the #248/#357 rules", async () => {
  const runtime = await loadBehaviorRuntime();
  const Page = runtime.RecipeDetailPage as (props: Record<string, unknown>) => unknown;
  const tree = Page(
    behaviorOwnerPropsWithOverview({
      onPrintPress: detailOnPrintPress,
      onSharePress: detailOnSharePress,
      onCreateDraftPress: detailOnCreateDraftPress,
      onTweakManuallyPress: detailOnTweakManuallyPress,
      tweakAiHref: "/recipes/1/tweak-ai",
      lifecycle: { isEditable: true },
    }),
  );
  const detailsPanel = findBehaviorElements(tree).find(
    (element) => element.props.overview !== undefined && element.props.ingredients !== undefined,
  );
  assert.ok(detailsPanel, "the page renders its details panel");
  const detailsTree = (detailsPanel.type as (props: Record<string, unknown>) => unknown)(
    detailsPanel.props,
  );
  const detailsElements = findBehaviorElements(detailsTree);
  const print = detailsElements.find((element) => element.props.icon === "print");
  assert.ok(print, "the print button names the icons module's print glyph by name (#187)");
  assert.equal(print.props.accessibilityLabel, "Print recipe");
  assert.equal(print.props.onPress, detailOnPrintPress);
  const share = detailsElements.find((element) => element.props.icon === "share");
  assert.ok(share, "the share button names the icons module's share glyph by name (#187)");
  assert.equal(share.props.accessibilityLabel, "Share recipe");
  assert.equal(share.props.onPress, detailOnSharePress);
  const createDraft = detailsElements.find(
    (element) => element.props.children === "Edit draft" && element.props.href === undefined,
  );
  assert.ok(
    createDraft,
    "with no existing draft the Edit draft action is the exempt callback (#357)",
  );
  assert.equal(createDraft.props.onPress, detailOnCreateDraftPress);
  const lifecycleElement = detailsElements.find(
    (element) => element.props.tweakAiHref === "/recipes/1/tweak-ai",
  );
  assert.ok(lifecycleElement, "the lifecycle section receives the tweak href");
  assert.equal(
    lifecycleElement.props.onTweakManuallyPress,
    detailOnTweakManuallyPress,
    "Tweak manually stays the exempt callback (#248)",
  );
  const withDraft = Page(
    behaviorOwnerPropsWithOverview({
      editDraftHref: "/recipes/1/drafts/2/edit",
      onCreateDraftPress: detailOnCreateDraftPress,
    }),
  );
  const withDraftPanel = findBehaviorElements(withDraft).find(
    (element) => element.props.overview !== undefined && element.props.ingredients !== undefined,
  );
  assert.ok(withDraftPanel, "the page renders its details panel");
  const withDraftElements = findBehaviorElements(
    (withDraftPanel.type as (props: Record<string, unknown>) => unknown)(withDraftPanel.props),
  );
  const editDraft = withDraftElements.find((element) => element.props.children === "Edit draft");
  assert.ok(editDraft, "the Edit draft action renders");
  assert.equal(
    editDraft.props.href,
    "/recipes/1/drafts/2/edit",
    "an existing draft is linked, not created (#357)",
  );
});

// ---------------------------------------------------------------------------
// Guest mode (#757): the retired PublicRecipePage's invariants,
// carried onto the merged page — the error states and their
// verbatim copy, the CTA bar, and the guest scroll sequence,
// as rendered output.
// ---------------------------------------------------------------------------

void test("behavior: guest error states render the web surface's verbatim copy (#757)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const notFound = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, { state: "notFound" }),
  );
  assert.ok(notFound.includes("Recipe not found"), "the notFound title renders");
  assert.ok(
    notFound.includes("This recipe may be private or no longer available."),
    "the notFound message renders verbatim",
  );
  const unavailable = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, { state: "unavailable" }),
  );
  assert.ok(unavailable.includes("Recipe unavailable"), "the unavailable title renders");
  assert.ok(
    unavailable.includes("This recipe link is invalid or has expired."),
    "the unavailable message renders verbatim",
  );
});

void test("behavior: guest sections render in the public order (#757, #974)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, behaviorGuestProps()),
  );
  const sequence = ["Tuscan Chicken", "Ingredients", "Instructions"];
  let lastAt = -1;
  for (const marker of sequence) {
    const at = html.indexOf(marker);
    assert.ok(at > lastAt, `guest sections render in public order: ${marker} after the previous`);
    lastAt = at;
  }
});

void test("behavior: guest mode renders no CTA bar anywhere — the card is removed, not relocated (#974)", async () => {
  // Stephen's decision (2026-12-03, #974): the sign-up / save-a-copy /
  // get-the-app card is deleted from the guest composition altogether;
  // the view-model, its labels, and its intents left the contract with it.
  const { runtime, React, renderToHtml } = await behaviorKit();
  const signedOut = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, behaviorGuestProps()),
  );
  const signedInProps = behaviorGuestProps();
  signedInProps.viewer = "signedIn";
  const signedIn = await renderToHtml(React.createElement(runtime.RecipeDetailPage, signedInProps));
  for (const label of ["Sign up free", "Clone this recipe", "Get the mobile app", "Save a copy"]) {
    assert.ok(!signedOut.includes(label), `the signed-out guest form renders no ${label} action`);
    assert.ok(!signedIn.includes(label), `the signed-in guest form renders no ${label} action`);
  }
  const types = readRepoFile("dist/pages/eciperay/RecipeDetailPage.d.ts");
  for (const gone of ["RecipeDetailPageCtas", "onSignUpPress", "onClonePress", "onGetAppPress"]) {
    assert.ok(!types.includes(gone), `the built guest contract carries no ${gone} (#974)`);
  }
});

void test("behavior: guest overview renders the plural cooking tips, one line each (#939)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorGuestProps({
        cookingTipLabels: [
          "Tip: Let the chicken rest 5 minutes before slicing.",
          "Tip: Warm the plates before serving.",
        ],
      }),
    ),
  );
  assert.ok(
    html.includes("Tip: Let the chicken rest 5 minutes before slicing."),
    "the first guest tip renders",
  );
  assert.ok(html.includes("Tip: Warm the plates before serving."), "the second guest tip renders");
});

// ---------------------------------------------------------------------------
// Pending hero image behavior tests (#1068): rendered-output checks
// on the SSR HTML — these do NOT expand the overview section by
// calling it directly, because OverviewSection calls useVoice (a
// hook), so a direct call outside a renderer fails with a null
// React dispatcher ("Cannot read properties of null (reading
// 'useContext')"). Rendered through the page's providers instead,
// the skeleton bone's aspect ratio is observable in the SSR style
// output as an `aspect-ratio:` declaration. The pending skeleton
// must hold the HOST-supplied ratio, fall back to the hero frame's
// 4:3 shape when the host supplies none, and render nothing when
// the image is not pending and no URL has arrived. Assertions
// run on the markup with <style> blocks stripped: the bone's
// ratio is an inline style on the bone element, while Tamagui's
// generated stylesheet can carry aspect-ratio rules for other
// components (the hero frame) rendered earlier in the suite.
// ---------------------------------------------------------------------------

void test("behavior: a pending hero image renders a skeleton at the host-supplied aspect ratio (#1068)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({ isImagePending: true, imageAspectRatio: 16 / 9 }),
    ),
  );
  assert.ok(
    html.replaceAll(/<style[\s\S]*?<\/style>/g, "").includes(`aspect-ratio:${16 / 9}`),
    "the pending skeleton holds the host-supplied 16:9 ratio",
  );
});

void test("behavior: a pending hero image with no host ratio holds the hero fallback shape (#1068)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({ isImagePending: true }),
    ),
  );
  assert.ok(
    html.replaceAll(/<style[\s\S]*?<\/style>/g, "").includes(`aspect-ratio:${4 / 3}`),
    "the pending skeleton falls back to the 4:3 hero shape",
  );
});

void test("behavior: no pending skeleton renders when the image is not pending and no URL has arrived (#1068)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps()),
  );
  assert.ok(
    !html.replaceAll(/<style[\s\S]*?<\/style>/g, "").includes("aspect-ratio:"),
    "no aspect-shaped skeleton bone renders in the not-pending, no-image form",
  );
});

void test("behavior: sectioned instructions render group headings, continuous numbers skipping headings, and step titles (#1081)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerProps({
        ingredients: {
          servings: 4,
          onServingsChange: () => {
            /* noop */
          },
          scaleValue: "1",
          onScaleChange: () => {
            /* noop */
          },
          ingredients: [
            { id: "g1", kind: "heading", label: "For the sauce" },
            { id: "i1", label: "1 cup heavy cream" },
          ],
        },
        instructions: {
          instructions: [
            { id: "h1", stepNumber: 1, kind: "heading", body: "For the crust" },
            { id: "s1", stepNumber: 2, title: "Mix the dough", body: "Whisk the flour and salt." },
            { id: "s2", stepNumber: 3, body: "Chill the dough." },
            { id: "h2", stepNumber: 4, kind: "heading", body: "For the filling" },
            { id: "s3", stepNumber: 5, body: "Fill and bake until golden." },
          ],
        },
      }),
    ),
  );
  assert.ok(html.includes("For the crust"), "the first section heading renders");
  assert.ok(html.includes("For the filling"), "the second section heading renders");
  assert.ok(html.includes("For the sauce"), "the ingredient group heading renders");
  assert.ok(html.includes("Mix the dough"), "the step title renders");
  assert.ok(html.includes(">1<!-- -->."), "the first step number renders");
  assert.ok(html.includes(">3<!-- -->."), "numbering is continuous across sections");
  assert.ok(!html.includes(">4<!-- -->."), "headings never consume a step number");
  assert.ok(
    !html.includes(">5<!-- -->."),
    "display numbering counts step rows only, not storage slots",
  );
});

void test("behavior: ingredient trailing notes render muted metadata, join the optional marker, and omit cleanly (#1248)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const withNotes = behaviorOwnerProps({
    ingredients: {
      servings: 4,
      onServingsChange: () => {
        /* noop */
      },
      scaleValue: "1",
      onScaleChange: () => {
        /* noop */
      },
      ingredients: [
        {
          id: "i1",
          label: "1 1/2 lb chicken breasts, sliced",
          trailingNote: "120 cal · 3g net carbs",
        },
        { id: "i2", label: "4 garlic cloves, minced" },
        {
          id: "i3",
          label: "1/2 cup Parmesan cheese, grated",
          isOptional: true,
          trailingNote: "50 cal · 0g net carbs",
        },
        { id: "i4", label: "1 cup heavy cream", isOptional: true },
      ],
    },
  });
  const html = await renderToHtml(React.createElement(runtime.RecipeDetailPage, withNotes));
  assert.ok(html.includes("120 cal · 3g net carbs"), "a row's trailing note renders");
  assert.ok(
    html.includes("50 cal · 0g net carbs · optional"),
    "a note and the optional marker join in the one trailing slot",
  );
  assert.ok(html.includes("optional"), "an optional row without a note keeps its marker");
  const withoutNotes = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps()),
  );
  assert.ok(!withoutNotes.includes("net carbs"), "no trailing note renders when none is supplied");
  const guestProps = behaviorGuestProps();
  guestProps.ingredients = {
    servings: 4,
    onServingsChange: () => {
      /* noop */
    },
    scaleValue: "1",
    onScaleChange: () => {
      /* noop */
    },
    ingredients: [
      {
        id: "i1",
        label: "1 1/2 lb chicken breasts, sliced",
        trailingNote: "120 cal · 3g net carbs",
      },
    ],
  };
  const guestHtml = await renderToHtml(React.createElement(runtime.RecipeDetailPage, guestProps));
  assert.ok(guestHtml.includes("120 cal · 3g net carbs"), "the guest form renders the note too");
  const types = readRepoFile("dist/pages/eciperay/RecipeDetailPage.d.ts");
  assert.ok(types.includes("trailingNote"), "the built contract carries trailingNote (#1248)");
});

void test("the owner form renders only the servings pill in flow — the controls live in the sheet (#1067)", async () => {
  const { renderElement } = servingsScaleControls;
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.RecipeDetailPage, ownerProps());
  assert.ok(html.includes("4 servings"), "the pill shows the current servings count");
  assert.ok(!html.includes("Decrease Servings"), "no stepper renders in the page flow");
  assert.ok(!html.includes("Custom scale"), "no scale selector renders in the page flow");
});

void test("the guest form renders the same pill and no in-flow controls (#1067)", async () => {
  const { renderElement } = servingsScaleControls;
  const runtime = await loadRuntime();
  const html = await renderElement(runtime.RecipeDetailPage, recipeDetailGuestProps());
  assert.ok(html.includes("4 servings"), "the guest pill shows the current servings count");
  assert.ok(!html.includes("Decrease Servings"), "no stepper renders in the guest flow");
  assert.ok(!html.includes("Custom scale"), "no scale selector renders in the guest flow");
});

// Folded from viewerRatingInput.test.ts (#1103): the regression
// pins the RecipeDetailPage surface directly.
const pages = [["RecipeDetailPage", "src/pages/eciperay/RecipeDetailPage.tsx"]];

for (const [name, rel] of pages) {
  const code = readCode(rel);

  void test(`${name} carries no page-local viewer rating input (#330)`, () => {
    assert.ok(
      !code.includes("ViewerRatingInput"),
      "the page-local ViewerRatingInput copy stays deleted",
    );
    assert.ok(
      !code.includes("StarRatingInput"),
      "the page does not render StarRatingInput directly",
    );
    assert.ok(!code.includes("pointerEvents"), "no pointerEvents wrapper fakes non-interactivity");
  });

  void test(`${name} routes ratings through the hero overlay's press intents (#1067)`, () => {
    assert.ok(code.includes("HeroRatingsOverlay"), "the page renders its hero ratings overlay");
    assert.match(code, /onCommunityRatingPress\?: \(\) => void;/);
    assert.match(code, /onPersonalRatingPress\?: \(\) => void;/);
    assert.ok(!code.includes("onViewerRatingChange"), "the ratings-card change handler is gone");
  });
}

void test("behavior: recipe rows render linked with an expand toggle, unavailable rows as plain text (#1234)", async () => {
  const { runtime, React, renderToHtml } = await behaviorKit();
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerProps({
        ingredients: {
          servings: 4,
          onServingsChange: () => {
            /* noop */
          },
          scaleValue: "1",
          onScaleChange: () => {
            /* noop */
          },
          ingredients: [
            {
              id: "ranch",
              kind: "recipe",
              label: "2 servings Yogurt Ranch Dressing",
              componentRecipeId: "ranch-dressing",
              componentHref: "/recipes/ranch-dressing",
              componentChildren: [{ id: "ranch-yogurt", label: "1 cup Greek yogurt" }],
            },
            { id: "gravy", kind: "recipe", label: "1 serving Pan Gravy", componentRecipeId: "pan-gravy" },
          ],
        },
      }),
    ),
  );
  assert.ok(html.includes("2 servings Yogurt Ranch Dressing"), "the linked reference label renders");
  assert.ok(html.includes("/recipes/ranch-dressing"), "the label links to the component recipe");
  assert.ok(
    html.includes("Show ingredients for 2 servings Yogurt Ranch Dressing"),
    "the preview toggle is named for the component",
  );
  assert.ok(!html.includes("1 cup Greek yogurt"), "child lines stay hidden until expanded");
  assert.ok(html.includes("1 serving Pan Gravy"), "the unavailable component renders as plain text");
  assert.ok(
    !html.includes("Show ingredients for 1 serving Pan Gravy"),
    "a row without child lines carries no preview toggle",
  );
});
