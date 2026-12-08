/**
 * Contract tests for #1056: RecipePendingImageView, the
 * recipe form's pending-image dialog — the picked asset's
 * preview with its use / crop / discard decision, which
 * eciperay's RecipeForm renders host-side in a raw Modal
 * because the form page had no pending-image slot. The
 * re-scoped fix follows the pages-only rule: the dialog is
 * an internal view that RecipeFormPage renders itself
 * through its `pendingImage` data prop, so hosts keep only
 * data, state, and callbacks and no new root export exists.
 *
 * Source scans, like the other view contract tests: the
 * invariant is a per-file property of the source, and the
 * repo has no JS renderer for these components (Chromatic
 * screenshots in CI). Comments are stripped before scanning
 * so prose cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode, typeBlock } from "../../../test/sourceRead.js";

const view = readCode("src/views/eciperay/RecipePendingImageView.tsx");
const stories = readCode("src/views/eciperay/RecipePendingImageView.stories.tsx");
const root = readCode("src/index.ts");
const page = readCode("src/pages/eciperay/RecipeFormPage.tsx");
const viewsBarrel = readCode("src/views/index.ts");
const voice = readCode("src/voice/Voice.tsx");

/** Semantic props only: no styling-shaped prop, required or
 * optional, may appear in a props block. */
function assertNoStylingProps(props: string) {
  for (const stylingProp of [
    "style",
    "className",
    "backgroundColor",
    "color",
    "fontSize",
    "padding",
    "margin",
  ]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
}

void test("the pending-image props are the asset URI, a title override, and intents — nothing styling-shaped (#1056)", () => {
  const props = typeBlock(view, "RecipePendingImageViewProps");
  assert.ok(props.includes("imageUri: string;"), "the pending asset crosses as its preview URI");
  assert.ok(props.includes("title?: string;"), "the dialog title is overridable");
  assert.ok(props.includes("onUse: () => void;"), "the use intent is a bare callback");
  assert.ok(
    props.includes("onCrop?: () => void;"),
    "the crop intent is optional — it renders only when provided",
  );
  assert.ok(props.includes("onDiscard: () => void;"), "the discard intent is a bare callback");
  assert.ok(!props.includes("open"), "no open state — presence is the open state");
  assertNoStylingProps(props);
});

void test("the view composes the DS Dialog and Thumbnail and owns no styling (#1056)", () => {
  assert.ok(
    view.includes('import { Dialog } from "../../widgets/overlays/Dialog.js";'),
    "the dialog is the DS Dialog",
  );
  assert.ok(view.includes("<Dialog"), "the view renders through the Dialog");
  assert.ok(
    view.includes('import { Thumbnail } from "../../widgets/data/Thumbnail.js";'),
    "the preview is the DS Thumbnail",
  );
  assert.ok(view.includes("<Thumbnail"), "the view renders the preview through Thumbnail");
  assert.ok(!view.includes('from "tamagui"'), "no raw Tamagui — the DS widgets own the rendering");
  assert.ok(!view.includes("style="), "no inline style channel");
  assert.ok(!view.includes("Modal"), "the host's raw Modal does not reappear");
});

void test("dismissal is discard, and the crop action renders only with its intent (#1056)", () => {
  assert.ok(
    view.includes("if (!next) {"),
    "a close request from the dialog is answered, never ignored",
  );
  assert.ok(view.includes("onDiscard();"), "dismissing the dialog reports the discard intent");
  assert.ok(view.includes("{onCrop ? ("), "the crop action renders only when its intent is bound");
  assert.ok(view.includes('variant="primary"'), "the use action is the primary action");
});

void test("labels and accessible names come from the voice object (#1056)", () => {
  assert.ok(voice.includes("recipePendingImageView: {"), "the voice carries the view's slots");
  assert.ok(
    view.includes("titleProp ?? voice.recipePendingImageView.title"),
    "the title defaults from the voice",
  );
  assert.ok(
    view.includes("voice.recipePendingImageView.useLabel"),
    "the use action's label comes from the voice",
  );
  assert.ok(
    view.includes("voice.recipePendingImageView.previewLabel"),
    "the preview's accessible name comes from the voice",
  );
  assert.ok(
    view.includes("voice.recipePendingImageView.discardAccessibilityLabel"),
    "the discard action's accessible name comes from the voice",
  );
});

void test("the view is internal: views barrel and page only, never the package root (#1056)", () => {
  assert.match(viewsBarrel, /RecipePendingImageView/, "the views barrel exports the view");
  assert.match(
    viewsBarrel,
    /type RecipePendingImageViewProps/,
    "the views barrel exports its prop type",
  );
  assert.ok(!root.includes("RecipePendingImageView"), "no root export for the pending-image view");
  assert.ok(page.includes("RecipePendingImageView"), "RecipeFormPage renders the view itself");
  assert.ok(page.includes("pendingImage?:"), "the view crosses as the page's pendingImage data prop");
});

void test("the stories pin the with-crop and without-crop states (#1056)", () => {
  assert.match(stories, /export const Default/);
  assert.match(stories, /export const WithoutCrop/);
});
