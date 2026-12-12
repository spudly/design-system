/**
 * Tests for UnifiedLandingPageSignedInLead (#1032 tranche
 * 9): the signed-in lead's own contract — title plus the
 * optional subtitle, today's meal plan (its title and
 * entries as non-logging RecipeRows) only when a plan
 * crosses, the recent recipes through RecipeRow with the
 * cook-log form attached only to the row it names, the
 * empty message for no recents, and skeleton rows while
 * recents load. The composed page's test pins the lead
 * inside the page; these pin the lead module itself, on its
 * element tree and its rendered output.
 */
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { findAllByType } from "../../../test/elementTree.js";
import {
  createDistModuleLoader,
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

import type { UnifiedLandingPageSignedInLeadProps } from "./UnifiedLandingPageSignedInLead.js";

type LeadComponent = (props: UnifiedLandingPageSignedInLeadProps) => {
  type: unknown;
  props: Record<string, unknown>;
};

const loadLead = createDistModuleLoader("pages/eciperay/UnifiedLandingPageSignedInLead", (mod) => ({
  UnifiedLandingPageSignedInLead: mod.UnifiedLandingPageSignedInLead as LeadComponent,
}));

const loadRow = createDistModuleLoader("pages/shared/recipeRow", (mod) => ({
  RecipeRow: mod.RecipeRow as TestComponent,
}));

const loadForm = createSsrLoader((dist) => ({
  RatingForm: dist.RatingForm as TestComponent,
  LoadingCardRow: dist.LoadingCardRow as TestComponent,
}));

const noop = () => {
  /* noop */
};

const leadProps: UnifiedLandingPageSignedInLeadProps = {
  title: "Welcome Sentinel",
  subtitle: "Subtitle Sentinel",
  todaysMealPlanTitle: "Today Title Sentinel",
  todaysMealPlan: {
    planTitle: "Plan Title Sentinel",
    entries: [
      { id: "entry-1", title: "Entry One Sentinel", subtitle: "Dinner", href: "/recipes/entry-1" },
      { id: "entry-2", title: "Entry Two Sentinel", href: "/recipes/entry-2" },
    ],
  },
  recentTitle: "Recent Title Sentinel",
  recentEmptyMessage: "Recent Empty Sentinel",
  recentRecipes: [
    {
      id: "recent-1",
      href: "/recipes/recent-1",
      title: "Recent One Sentinel",
      subtitle: "4 servings",
      rating: 4,
    },
    { id: "recent-2", href: "/recipes/recent-2", title: "Recent Two Sentinel" },
  ],
  onLogCookPress: noop,
};

void test("UnifiedLandingPageSignedInLead is exported from its built module", async () => {
  const { UnifiedLandingPageSignedInLead } = await loadLead();
  assert.equal(
    typeof UnifiedLandingPageSignedInLead,
    "function",
    "the signed-in lead must be exported",
  );
});

void describe("UnifiedLandingPageSignedInLead element tree", () => {
  void test("meal plan entries become non-logging rows; an entry without a subtitle omits it", async () => {
    const { UnifiedLandingPageSignedInLead } = await loadLead();
    const { RecipeRow } = await loadRow();
    const tree = UnifiedLandingPageSignedInLead(leadProps);
    const rows = findAllByType(tree, RecipeRow);
    assert.equal(rows.length, 4, "two plan rows plus two recent rows");
    const planRows = rows.slice(0, 2);
    assert.deepEqual(
      planRows.map((row) => (row.props.item as { title: string }).title),
      ["Entry One Sentinel", "Entry Two Sentinel"],
      "plan entries keep the plan's order",
    );
    for (const row of planRows) {
      const item = row.props.item as Record<string, unknown>;
      assert.equal(item.canLogCook, false, "plan entries never offer cook logging");
      assert.equal(row.props.onLogCookPress, undefined, "plan rows get no log-cook handler");
    }
    const second = planRows[1].props.item as Record<string, unknown>;
    assert.ok(!("subtitle" in second), "an entry without a subtitle omits the key");
    const recentRows = rows.slice(2);
    for (const row of recentRows) {
      assert.equal(row.props.onLogCookPress, noop, "recent rows carry the host's log-cook handler");
      assert.equal(row.props.accessory, null, "no form accessory without a cookLogForm");
    }
    assert.equal(
      recentRows[0].props.item,
      leadProps.recentRecipes?.[0],
      "recent items cross unchanged",
    );
  });

  void test("the cook-log form attaches only to the recent row it names, with its props", async () => {
    const { UnifiedLandingPageSignedInLead } = await loadLead();
    const { RecipeRow } = await loadRow();
    const { RatingForm } = await loadForm();
    const tree = UnifiedLandingPageSignedInLead({
      ...leadProps,
      todaysMealPlan: null,
      cookLogForm: {
        recipeId: "recent-2",
        onSubmit: noop,
        onSkip: noop,
        isPending: false,
        title: "Cook Log Title Sentinel",
        notesPlaceholder: "Notes placeholder sentinel",
        secondaryLabel: "Skip Sentinel",
      },
    });
    const rows = findAllByType(tree, RecipeRow);
    assert.equal(rows.length, 2, "no plan, only the recent rows");
    const forms = rows
      .map((row) => row.props.accessory)
      .filter((accessory) => accessory !== null && accessory !== undefined);
    assert.equal(forms.length, 1, "exactly one row carries the form");
    const form = forms[0] as { type: unknown; props: Record<string, unknown> };
    assert.equal(form.type, RatingForm, "the accessory is the DS RatingForm");
    assert.equal(form.props.title, "Cook Log Title Sentinel");
    assert.equal(form.props.onSubmit, noop, "the form's submit crosses unchanged");
    assert.equal(form.props.variant, "light", "the row form uses the light variant");
    const carrier = rows.find(
      (row) => row.props.accessory !== null && row.props.accessory !== undefined,
    );
    assert.equal(
      (carrier?.props.item as { id: string }).id,
      "recent-2",
      "the form rides the row whose recipe it names",
    );
  });

  void test("loading recents renders three skeleton rows and no recipe rows", async () => {
    const { UnifiedLandingPageSignedInLead } = await loadLead();
    const { RecipeRow } = await loadRow();
    const { LoadingCardRow } = await loadForm();
    const tree = UnifiedLandingPageSignedInLead({ ...leadProps, loadingRecent: true });
    assert.equal(findAllByType(tree, LoadingCardRow).length, 3, "the dummy row count is three");
    const rows = findAllByType(tree, RecipeRow);
    assert.equal(rows.length, 2, "only the plan's rows render — recents are skeletonized");
  });
});

void describe("UnifiedLandingPageSignedInLead SSR", () => {
  void test("title, subtitle, plan, and recents render in order", async () => {
    const { UnifiedLandingPageSignedInLead } = await loadLead();
    const Lead = UnifiedLandingPageSignedInLead as unknown as TestComponent;
    const html = await renderToHtml(<Lead {...leadProps} />);
    const markers = [
      "Welcome Sentinel",
      "Subtitle Sentinel",
      "Today Title Sentinel",
      "Plan Title Sentinel",
      "Entry One Sentinel",
      "Entry Two Sentinel",
      "Recent Title Sentinel",
      "Recent One Sentinel",
      "Recent Two Sentinel",
    ];
    const positions = markers.map((marker) => html.indexOf(marker));
    assert.ok(
      positions.every((at) => at !== -1),
      "every lead section renders",
    );
    assert.deepEqual(
      positions,
      [...positions].sort((a, b) => a - b),
      "sections render in lead order",
    );
    assert.ok(html.includes('href="/recipes/entry-1"'), "plan entries link to their hrefs");
  });

  void test("no plan renders no plan section; no subtitle renders no subtitle line", async () => {
    const { UnifiedLandingPageSignedInLead } = await loadLead();
    const Lead = UnifiedLandingPageSignedInLead as unknown as TestComponent;
    const { subtitle, ...withoutSubtitle } = leadProps;
    assert.ok(subtitle, "the lead props carry their subtitle");
    const html = await renderToHtml(<Lead {...withoutSubtitle} todaysMealPlan={null} />);
    assert.ok(html.includes("Welcome Sentinel"), "the title still renders");
    assert.ok(!html.includes("Plan Title Sentinel"), "no plan section without a plan");
    assert.ok(!html.includes("Subtitle Sentinel"), "no subtitle line without a subtitle");
    assert.ok(html.includes("Recent One Sentinel"), "the recents still render");
  });

  void test("empty recents render the empty message; loading recents hide them behind bones", async () => {
    const { UnifiedLandingPageSignedInLead } = await loadLead();
    const Lead = UnifiedLandingPageSignedInLead as unknown as TestComponent;
    const empty = await renderToHtml(<Lead {...leadProps} recentRecipes={[]} />);
    assert.ok(empty.includes("Recent Empty Sentinel"), "the empty message renders");
    assert.ok(!empty.includes("Recent One Sentinel"), "no rows in the empty state");
    const loading = await renderToHtml(<Lead {...leadProps} loadingRecent={true} />);
    assert.ok(loading.includes("SkeletonBone"), "skeleton rows render while recents load");
    assert.ok(!loading.includes("Recent One Sentinel"), "real recents stay hidden while loading");
    assert.ok(
      loading.includes("Entry One Sentinel"),
      "the meal plan is unaffected by recent loading",
    );
  });
});
