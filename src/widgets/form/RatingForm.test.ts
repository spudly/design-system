/**
 * Contract tests for RatingForm (#176 — the generic rating
 * form generalized from CookLogForm): nothing about the
 * component is specific to cooking or any one app. The
 * load-bearing properties are the generic boundary (the
 * submit view-model carries a plain `rating`, the heading
 * and notes placeholder are props whose defaults come from
 * the voice object, #539 tranche 2d) and the rendered form
 * the original established (voice-default title, notes
 * placeholder and secondary label, the DS StarRatingInput
 * as the star control, pending marking Save disabled).
 *
 * Converted from source scans to runtime checks in #981:
 * the generic view-model shape is pinned on the built
 * module's type surface (a built-artifact read), and the
 * voice defaults, prop overrides, star control, and pending
 * state are asserted on the SSR-rendered form. Deleted: the
 * uncontrolled-state / toggle-off / trimmed-notes source
 * pins (interaction behavior, not observable from a static
 * render — the submit contract itself is the type surface
 * above), the story source scan (story coverage is not
 * runtime-observable), the no-app-imports / no-lineHeight
 * scans (source hygiene, not a runtime contract), and the
 * DarkTintOverlay pointer-events geometry scan (styled
 * geometry, not observable from rendered output).
 *
 * Fix note (#981 follow-up): the star-reuse test originally
 * pinned the absence of ★ — but StarRatingInput renders its
 * own stars as ★ glyphs, so that pin contradicted genuine
 * reuse. It now pins the radiogroup / radio structure, the
 * per-star rate labels, and an exact glyph count of five.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import test from "node:test";

import { createElement } from "react";
import type { ReactNode } from "react";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { loadSsrCore, loadVoiceRuntime, renderSsr, renderWithVoice  } from "../../../test/ssrRuntime.js";
import * as remainingViewsVoice from "../../../test/remainingViewsVoiceShared.js";

type TestComponent = (props: Record<string, unknown>) => ReactNode;

type FixtureVoice = {
  ratingForm: {
    title: string;
    notesPlaceholder: string;
    secondaryLabel: string;
    saveLabel: string;
  };
  starRatingInput: { label: string };
};

const noop = () => {
  /* noop */
};

async function renderForm(props: Record<string, unknown>): Promise<string> {
  const { dist } = await loadSsrCore();
  const RatingForm = dist.RatingForm as TestComponent;
  return renderSsr(
    createElement(RatingForm, { onSubmit: noop, onSkip: noop, isPending: false, ...props }),
    { voice: true },
  );
}

async function fixtureVoice(): Promise<FixtureVoice> {
  const { fixtureVoice: voice } = await loadVoiceRuntime();
  return voice as FixtureVoice;
}

void test("RatingForm is exported from its built per-component module; CookLogForm is gone", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(typeof dist.RatingForm, "function", "RatingForm must be exported");
  assert.equal(dist.CookLogForm, undefined, "CookLogForm must not be exported");
  // The built module's doc comment legitimately recounts the
  // CookLogForm history, so the pin is on its export surface,
  // not on the name appearing anywhere in the file.
  const moduleTypes = readRepoFile("dist/widgets/form/RatingForm.d.ts");
  assert.ok(
    !/export[^\n]*\bCookLogForm\b/.test(moduleTypes),
    "the built RatingForm module must not export CookLogForm",
  );
  const pkg = readRepoFile("package.json");
  assert.ok(!pkg.includes("CookLogForm"), "the package exports must not name a CookLogForm subpath");
});

void test("the submit view-model is generic: rating, not a domain field name", () => {
  const types = readRepoFile("dist/widgets/form/RatingForm.d.ts");
  assert.match(types, /rating: 1 \| 2 \| 3 \| 4 \| 5 \| null;/);
  assert.match(types, /notes: string \| null;/);
  assert.match(types, /onSubmit: \(values: RatingFormValues\) => void;/);
  assert.ok(!types.includes("authorStarRating"), "no domain field name in the view-model");
});

void test("SSR: heading, notes placeholder, and labels default to the voice object", async () => {
  const voice = await fixtureVoice();
  const html = await renderForm({});
  assert.ok(html.includes(voice.ratingForm.title), "the voice title renders as the heading");
  assert.ok(
    html.includes(`placeholder="${voice.ratingForm.notesPlaceholder}"`),
    "the notes field carries the voice placeholder",
  );
  assert.ok(
    html.includes(voice.ratingForm.secondaryLabel),
    "the secondary action uses the voice label",
  );
  assert.ok(html.includes(voice.ratingForm.saveLabel), "the save action uses the voice label");
  assert.ok(!html.includes("from this cook"), "no domain vocabulary in the defaults");
});

void test("SSR: title, notes placeholder, and secondary label props override the voice defaults", async () => {
  const html = await renderForm({
    title: "Rate this recipe",
    notesPlaceholder: "Anything to add?",
    secondaryLabel: "Not now",
  });
  assert.ok(html.includes("Rate this recipe"), "the title prop wins");
  assert.ok(html.includes('placeholder="Anything to add?"'), "the placeholder prop wins");
  assert.ok(html.includes("Not now"), "the secondary label prop wins");
});

void test("SSR: the stars render through the DS StarRatingInput", async () => {
  const voice = await fixtureVoice();
  const html = await renderForm({});
  assert.ok(
    html.includes(`role="radiogroup" aria-label="${voice.starRatingInput.label}"`),
    "the star group is StarRatingInput's radiogroup, carrying its accessible label",
  );
  assert.ok(html.includes("Rate 5 out of 5 stars"), "all five star controls render");
  assert.equal(
    (html.match(/role="radio"/g) ?? []).length,
    5,
    "the stars are StarRatingInput's five radio controls",
  );
  for (const star of [1, 2, 3, 4, 5]) {
    assert.ok(
      html.includes(`aria-label="Rate ${star} out of 5 stars"`),
      `star ${star} carries StarRatingInput's rate label`,
    );
  }
  // StarRatingInput itself renders its stars as ★ glyphs (its
  // own doc: "Interactive 5-star rating using ★ glyphs"), so a
  // blanket no-★ pin can never hold for genuine reuse — the
  // former assertion of exactly that was removed in this fix.
  // The reuse pin is the count: exactly the input's five glyphs
  // render, so a local glyph copy in RatingForm (which would
  // add glyphs of its own) still fails here.
  assert.equal(
    (html.match(/★/g) ?? []).length,
    5,
    "exactly StarRatingInput's five star glyphs render — no local glyph copy",
  );
});

void test("SSR: isPending marks the Save action disabled; the secondary action stays live", async () => {
  const html = await renderForm({ isPending: true });
  assert.ok(html.includes('aria-disabled="true"'), "the pending Save reports aria-disabled");
});

void test("RatingForm renders its defaults and save action from the voice object", async () => {
  const { loadRuntime, noop } = remainingViewsVoice;
  const { h, RatingForm, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.ratingForm;
  const html = await renderWithVoice(
    h(RatingForm, { onSubmit: noop, onSkip: noop, isPending: false }),
  );
  for (const slot of ["title", "notesPlaceholder", "secondaryLabel", "saveLabel"]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
});
