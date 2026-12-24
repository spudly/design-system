/**
 * Contract test for CandidateList (spudly/design-system#119,
 * recipes-detail tranche): the activation-candidate list
 * extracted from RecipeDetailPage's lifecycle section.
 *
 * The pins hold the shape the page's contract depends on: the
 * list is exported from the internal widgets barrel (#470), a candidate renders
 * its Activate action ONLY when the activation callback is
 * provided (candidate data alone exposes no dead action — the
 * invariant RecipeDetailPage.test.ts pinned while the block
 * lived in the page), a pending activation disables the
 * actions, and activating reports the candidate's id.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

const code = readCode("src/widgets/data/CandidateList.tsx");

void test("CandidateList is exported from the built internal widgets barrel", async () => {
  const dist = (await import("../../../dist/widgets/data/CandidateList.js")) as Record<string, unknown>;
  assert.equal(
    typeof dist.CandidateList,
    "function",
    "CandidateList must be exported from the internal widgets barrel",
  );
});

void test("the Activate action renders only with its callback, and reports the candidate id", () => {
  assert.match(code, /\{onActivatePress \? \(/, "no callback, no Activate button");
  assert.match(code, /onActivatePress\(candidate\.id\)/, "activation reports the candidate id");
  assert.match(
    code,
    /disabled=\{isActivationPending\}/,
    "a pending activation disables the actions",
  );
  assert.match(code, /key=\{candidate\.id\}/, "cards are keyed by the candidate id");
});

void test("each Activate button carries its candidate's name as its accessible name", () => {
  assert.match(
    code,
    /accessibilityLabel=\{voice\.candidateList\.activateAccessibilityLabel\(candidate\.label\)\}/,
    "a list of identical 'Activate' names would be ambiguous to a screen reader",
  );
  assert.match(
    code,
    /\{voice\.candidateList\.activateLabel\}/,
    "the Activate action's text comes from the voice object, not a hard-coded literal (#1041)",
  );
});

void test("T3 SSR: loading CandidateList and NutritionGoalsForm render skeletons", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { CandidateList, NutritionGoalsForm } = await loadRuntime();
  const candidates = await renderToHtml(
    <CandidateList
      title="Ready to activate"
      candidates={[
        {
          id: "v2",
          label: "Secret version two",
        },
        {
          id: "v3",
          label: "Secret version three",
        },
      ]}
      onActivatePress={noop}
      loading={true}
    />,
  );
  assert.ok(hiddenBones(candidates) > 0, "a loading CandidateList renders bones");
  assert.ok(
    !candidates.includes("Secret version two"),
    "a loading CandidateList shows no real labels",
  );
  assert.match(candidates, /aria-busy/, "a loading CandidateList marks its region busy");
  const goals = await renderToHtml(
    <NutritionGoalsForm
      goals={{
        caloriesMin: 1800,
        caloriesMax: 2000,
        proteinGMin: 110,
        proteinGMax: 120,
        carbsGMin: null,
        carbsGMax: null,
        fatGMin: null,
        fatGMax: null,
        satietyScoreMin: null,
        satietyScoreMax: null,
      }}
      onChange={noop}
      onSave={noop}
      loading={true}
    />,
  );
  assert.ok(hiddenBones(goals) > 0, "a loading NutritionGoalsForm renders bones");
  // Standalone-token match: the raw substring "2000" also occurs inside
  // Tamagui's generated class hashes in the SSR CSS (e.g. _b-2023200006,
  // the hash for the #799 indigo tag shade #4338ca), which is not a goal value.
  assert.ok(
    !/(?<![-\d])2000(?!\d)/.test(goals),
    "a loading NutritionGoalsForm shows no real goal values",
  );
  assert.match(goals, /aria-busy/, "a loading NutritionGoalsForm marks its region busy");
});
