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

const code = readCode("src/widgets/data/CandidateList.tsx");

void test("CandidateList is exported from the built internal widgets barrel", async () => {
  const dist = (await import("../../../dist/widgets/index.js")) as Record<string, unknown>;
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
    /accessibilityLabel=\{`Activate \$\{candidate\.label\}`\}/,
    "a list of identical 'Activate' names would be ambiguous to a screen reader",
  );
});
