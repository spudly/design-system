/**
 * Voice-slot pins for SecretRevealPanel (#539 tranche 1d): the
 * panel's title, copy label, show-once hint, and dismiss label
 * come from the app-supplied voice object — the DS ships no
 * default strings — while the title and copyLabel props still
 * override their slots when a caller passes them.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

const code = readCode("src/widgets/form/SecretRevealPanel.tsx");

void test("SecretRevealPanel reads its text from the voice object", () => {
  assert.match(code, /useVoice\(\)/);
  assert.match(code, /voice\.secretRevealPanel\.title/);
  assert.match(code, /voice\.secretRevealPanel\.copyLabel/);
  assert.match(code, /voice\.secretRevealPanel\.hint/);
  assert.match(code, /voice\.secretRevealPanel\.dismissLabel/);
});

void test("SecretRevealPanel carries no hard-coded copy defaults", () => {
  assert.doesNotMatch(code, /"Your secret"/);
  assert.doesNotMatch(code, /"Copy"/);
  assert.doesNotMatch(code, /Copy it now/);
  assert.doesNotMatch(code, />\s*Dismiss\s*</);
});

void test("the title and copyLabel props override the voice slots", () => {
  assert.match(code, /title \?\? voice\.secretRevealPanel\.title/);
  assert.match(code, /copyLabel \?\? voice\.secretRevealPanel\.copyLabel/);
});

void test("T2 SSR: loading SecretRevealPanel and StepList hide their content", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { SecretRevealPanel, StepList } = await loadRuntime();
  const secret = await renderToHtml(
    <SecretRevealPanel
      secret="fixture-hidden-value"
      onCopy={noop}
      onDismiss={noop}
      loading={true}
    />,
  );
  assert.equal(
    hiddenBones(secret),
    3,
    "a loading SecretRevealPanel renders title + hint + secret-box bones",
  );
  assert.ok(
    !secret.includes("fixture-hidden-value"),
    "a loading SecretRevealPanel never shows the secret",
  );
  assert.ok(secret.includes("Copy"), "its Copy action stays, as an inert rectangle skeleton");
  assert.ok(secret.includes("Dismiss"), "its Dismiss action stays, as an inert rectangle skeleton");
  assert.match(secret, /aria-busy/, "a loading SecretRevealPanel marks its region busy");
  const idleSecret = await renderToHtml(
    <SecretRevealPanel secret="fixture-shown-value" onCopy={noop} />,
  );
  assert.equal(hiddenBones(idleSecret), 0, "a non-loading SecretRevealPanel renders no bones");
  assert.ok(
    idleSecret.includes("fixture-shown-value"),
    "a non-loading SecretRevealPanel shows the secret",
  );
  const steps = [
    {
      id: "s1",
      label: "Step 1",
      body: "Secret first step body",
    },
    {
      id: "s2",
      label: "Step 2",
      body: "Secret second step body",
    },
  ];
  const instructions = await renderToHtml(<StepList steps={steps} loading={true} />);
  assert.equal(
    hiddenBones(instructions),
    6,
    "a loading StepList renders eyebrow + 2 body bones per step card",
  );
  assert.ok(
    !instructions.includes("Secret first step body"),
    "a loading StepList shows no step text",
  );
  assert.match(instructions, /aria-busy/, "a loading StepList marks its region busy");
  const idleSteps = await renderToHtml(<StepList steps={steps} />);
  assert.equal(hiddenBones(idleSteps), 0, "a non-loading StepList renders no bones");
  assert.ok(
    idleSteps.includes("Secret first step body"),
    "a non-loading StepList renders its steps",
  );
});
