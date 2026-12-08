/** Per-module tests split from skeletonLoading.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

void test("T4 SSR: loading MealsHubPage and ShoppingListPage render skeleton rows", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones, loadPages } = skeletonLoading;
  await loadRuntime();
  const { MealsHubPage, ShoppingListPage } = await loadPages();
  const hub = await renderToHtml(
    <MealsHubPage
      activeTab="meals"
      onSelectTab={noop}
      meals={[
        {
          id: "m1",
          href: "/meals/secret",
          title: "Secret Meal",
          subtitle: "Secret meta",
        },
      ]}
      plans={[]}
      loading={true}
      createMealHref="/meals/new"
      createPlanHref="/plans/new"
      onDeleteMeal={noop}
      onDeletePlan={noop}
    />,
  );
  assert.equal(
    hiddenBones(hub),
    9,
    "3 dummy rows x (title + subtitle bones + the Delete ghost text bone)",
  );
  assert.ok(!hub.includes("Secret Meal"), "a loading MealsHubPage shows no real meal titles");
  assert.ok(hub.includes("New meal"), "the create action stays rendered while loading");
  const list = await renderToHtml(
    <ShoppingListPage
      lines={[
        {
          key: "l1",
          name: "Secret item",
          quantityLabel: "2 lb",
          isChecked: false,
        },
      ]}
      loading={true}
      onToggleLine={noop}
    />,
  );
  assert.equal(hiddenBones(list), 6, "3 dummy rows x (checkbox box + label) bones");
  assert.ok(!list.includes("Secret item"), "a loading ShoppingListPage shows no real lines");
  assert.ok(list.includes("Shopping list"), "the page title stays rendered while loading");
  const listIdle = await renderToHtml(
    <ShoppingListPage
      lines={[
        {
          key: "l1",
          name: "Secret item",
          quantityLabel: "2 lb",
          isChecked: false,
        },
      ]}
      loading={false}
      onToggleLine={noop}
    />,
  );
  assert.equal(hiddenBones(listIdle), 0, "a non-loading ShoppingListPage renders no bones");
  assert.ok(listIdle.includes("Secret item"), "a non-loading ShoppingListPage renders its lines");
});
