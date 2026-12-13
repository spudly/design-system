/**
 * Tests for MealsHubPlansSection (#1032 tranche 9): the
 * plans-tab list split out of MealsHubPage (#1145) — a
 * level-2 "Meal plans" heading, the create action as an
 * href, one CardRow per plan in host order with delete as a
 * callback, exactly three skeleton rows while loading, and
 * the EmptyState for an empty list. The hub's own test pins
 * that the plans tab composes this section; these pin the
 * section module's own contract, on its element tree and its
 * rendered output.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { findAllByType } from "../../../test/elementTree.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  createDistModuleLoader,
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";
import { renderedHeadings } from "../../../test/ssrRuntime.js";

const code = readCode("src/pages/eciperay/MealsHubPlansSection.tsx");

type SectionProps = {
  plans: { id: string; href: string; title: string; subtitle?: string }[];
  loading: boolean;
  createPlanHref: string;
  onDeletePlan: (planId: string) => void;
};
type SectionComponent = (props: SectionProps) => { type: unknown; props: Record<string, unknown> };

const loadSection = createDistModuleLoader("pages/eciperay/MealsHubPlansSection", (mod) => ({
  MealsHubPlansSection: mod.MealsHubPlansSection as SectionComponent,
}));

const loadWidgets = createSsrLoader((dist) => ({
  Button: dist.Button as TestComponent,
  CardRow: dist.CardRow as TestComponent,
  EmptyState: dist.EmptyState as TestComponent,
}));

const loadShell = createDistModuleLoader("widgets/content/BigFooter", (mod) => ({
  BigFooterShell: mod.BigFooterShell as TestComponent,
}));

const noop = () => {
  /* noop */
};

const plansFixture = [
  {
    id: "plan-alpha",
    href: "/meal-plans/alpha",
    title: "Alpha Plan Sentinel",
    subtitle: "3 meals · Nov 2 – Nov 9",
  },
  { id: "plan-beta", href: "/meal-plans/beta", title: "Beta Plan Sentinel" },
];

function sectionProps(overrides: Partial<SectionProps> = {}): SectionProps {
  return {
    plans: plansFixture,
    loading: false,
    createPlanHref: "/meal-plans/new",
    onDeletePlan: noop,
    ...overrides,
  };
}

void test("MealsHubPlansSection is exported from its built module; the hub barrel does not carry it", async () => {
  const { MealsHubPlansSection } = await loadSection();
  assert.equal(typeof MealsHubPlansSection, "function", "the section must be exported");
  const dist = await loadInternalDist();
  assert.equal(
    dist.MealsHubPlansSection,
    undefined,
    "internal composition only — no barrel export",
  );
});

void test("the loading rows come from a frozen three-key constant (source)", () => {
  assert.match(
    code,
    /const LOADING_PLAN_KEYS = \["loading-1", "loading-2", "loading-3"\] as const;/,
    "exactly three dummy rows, never generated per render (#278)",
  );
  assert.match(
    code,
    /aria-level=\{2\}/,
    "the section heading sits at level 2 under the hub's title",
  );
});

void describe("MealsHubPlansSection element tree", () => {
  void test("the shell is footer-less BigFooterShell; rows carry plan data and report deletes by id", async () => {
    const { MealsHubPlansSection } = await loadSection();
    const { Button, CardRow } = await loadWidgets();
    const { BigFooterShell } = await loadShell();
    const deleted: string[] = [];
    const tree = MealsHubPlansSection(
      sectionProps({
        onDeletePlan: (planId) => {
          deleted.push(planId);
        },
      }),
    );
    assert.equal(tree.type, BigFooterShell, "the section renders inside its own shell");
    assert.equal(tree.props.footer, undefined, "the hub owns the footer — the section passes none");
    const create = findAllByType(tree, Button).find((el) => el.props.href === "/meal-plans/new");
    assert.ok(create, "the create action renders as a link to createPlanHref (#248)");
    assert.equal(create.props.children, "New meal plan");
    const rows = findAllByType(tree, CardRow);
    assert.deepEqual(
      rows.map((row) => row.props.title),
      ["Alpha Plan Sentinel", "Beta Plan Sentinel"],
      "one row per plan, in host order",
    );
    assert.deepEqual(
      rows.map((row) => row.props.href),
      ["/meal-plans/alpha", "/meal-plans/beta"],
      "rows navigate by the plan's href",
    );
    assert.equal(rows[0].props.subtitle, "3 meals · Nov 2 – Nov 9", "a present subtitle crosses");
    assert.ok(!("subtitle" in rows[1].props), "an absent subtitle is omitted, not blanked");
    for (const row of rows) {
      assert.equal(row.props.actionLabel, "Delete");
      assert.equal(row.props.actionTone, "danger");
    }
    (rows[1].props.onActionPress as () => void)();
    assert.deepEqual(deleted, ["plan-beta"], "a row's delete reports that plan's id");
  });

  void test("loading renders exactly three skeleton CardRows and no plan rows", async () => {
    const { MealsHubPlansSection } = await loadSection();
    const { CardRow, EmptyState } = await loadWidgets();
    const tree = MealsHubPlansSection(sectionProps({ loading: true }));
    const rows = findAllByType(tree, CardRow);
    assert.equal(rows.length, 3, "the loading list is exactly the three dummy rows");
    for (const row of rows) {
      assert.equal(row.props.loading, true, "dummy rows render in their loading treatment");
      assert.equal(row.props.title, "Meal plan", "dummy rows carry placeholder copy");
    }
    assert.equal(findAllByType(tree, EmptyState).length, 0, "no empty state while loading");
  });

  void test("an empty list renders the EmptyState and no rows", async () => {
    const { MealsHubPlansSection } = await loadSection();
    const { CardRow, EmptyState } = await loadWidgets();
    const tree = MealsHubPlansSection(sectionProps({ plans: [] }));
    assert.equal(findAllByType(tree, CardRow).length, 0, "no rows for an empty list");
    const empty = findAllByType(tree, EmptyState);
    assert.equal(empty.length, 1, "the empty state renders");
    assert.equal(empty[0].props.title, "No meal plans yet.");
  });
});

void describe("MealsHubPlansSection SSR", () => {
  void test("the heading is level 2 and the plans render in order with their links", async () => {
    const { MealsHubPlansSection } = await loadSection();
    const Section = MealsHubPlansSection as unknown as TestComponent;
    const html = await renderToHtml(<Section {...sectionProps()} />);
    assert.deepEqual(renderedHeadings(html), [{ level: 2, text: "Meal plans" }]);
    const alpha = html.indexOf("Alpha Plan Sentinel");
    const beta = html.indexOf("Beta Plan Sentinel");
    assert.ok(alpha !== -1 && beta !== -1 && alpha < beta, "plans render in host order");
    assert.ok(html.includes('href="/meal-plans/alpha"'), "the row links to the plan");
    assert.ok(html.includes('href="/meal-plans/new"'), "the create action links out");
    assert.ok(html.includes("3 meals · Nov 2 – Nov 9"), "the subtitle renders");
  });

  void test("loading hides the real plans behind bones; empty shows the empty message", async () => {
    const { MealsHubPlansSection } = await loadSection();
    const Section = MealsHubPlansSection as unknown as TestComponent;
    const loading = await renderToHtml(<Section {...sectionProps({ loading: true })} />);
    assert.ok(loading.includes("SkeletonBone"), "the loading list renders bones");
    assert.ok(!loading.includes("Alpha Plan Sentinel"), "real plans stay hidden while loading");
    const empty = await renderToHtml(<Section {...sectionProps({ plans: [] })} />);
    assert.ok(empty.includes("No meal plans yet."), "the empty state's message renders");
    assert.ok(!empty.includes("Alpha Plan Sentinel"), "no plan rows in the empty state");
  });
});
