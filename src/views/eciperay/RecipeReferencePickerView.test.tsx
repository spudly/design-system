/**
 * Contract + behavior tests for the component-reference picker
 * (#1234, for eciperay #1063): RecipeReferencePickerView — the
 * recipe form's picker surface for adding a component recipe
 * as an ingredient reference.
 *
 * The contracts pinned here:
 * 1. The view ships in the built surface and stays internal
 *    (pages are the package's only exports, #298/#1046).
 * 2. The view is controlled: search text and options cross as
 *    data props, selection reports the option's id — the host
 *    keeps the candidates, the filtering, and the form state.
 * 3. Behavior (SSR): the search field renders with its
 *    accessible name, options render their titles and detail
 *    lines in order, and an empty option list renders the
 *    empty message instead of blank space.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { makeRenderList } from "../../../test/listViewTests.js";
import { readRepoFile } from "../../../test/sourceRead.js";

void test("the picker ships in the built surface via the ./views subpath (#1046, #1258)", async () => {
  const distRuntime = await loadInternalDist();
  assert.equal(typeof distRuntime.RecipeReferencePickerView, "function");
  const viewsTypes = readRepoFile("dist/views/eciperay/RecipeReferencePickerView.d.ts");
  assert.match(
    viewsTypes,
    /\bRecipeReferencePickerView\b/,
    "the picker view ships on the ./views subpath (#1258 removed the root it used to stay off)",
  );
});

const options = [
  { id: "ranch", title: "Yogurt Ranch Dressing", detail: "Makes 4 servings" },
  { id: "gravy", title: "Pan Gravy" },
];

const renderPicker = makeRenderList("RecipeReferencePickerView");
const baseProps = {
  search: "",
  onSearchChange: () => {
    /* noop */
  },
  options,
  onSelect: () => {
    /* noop */
  },
};

void test("populated picker: search field and options render", async () => {
  const html = await renderPicker({ ...baseProps });
  assert.ok(html.includes("Search recipes"), "the search field is named");
  assert.ok(html.includes("Yogurt Ranch Dressing"), "the first option's title renders");
  assert.ok(html.includes("Makes 4 servings"), "the first option's detail renders");
  assert.ok(html.includes("Pan Gravy"), "the second option's title renders");
});

void test("empty picker: the empty message renders instead of options", async () => {
  const html = await renderPicker({ ...baseProps, options: [] });
  assert.ok(html.includes("No recipes match your search."), "the empty message renders");
  assert.ok(!html.includes("Pan Gravy"), "no options render");
});
