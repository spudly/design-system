/**
 * Contract tests for #1056: RecipeImageCropView, the recipe
 * form's image-crop dialog — the frame with its runtime
 * aspect ratio, the full-bleed image, the crop box in
 * runtime percentages of the crop rectangle, its resize
 * handle, the move / resize buttons, and the crop error,
 * all of which eciperay's RecipeForm renders host-side with
 * inline styles because the form page had no crop slot (4
 * of that file's 6 adoption-time inline styles live in this
 * flow). The re-scoped fix follows the pages-only rule: the
 * dialog is an internal view that RecipeFormPage renders
 * itself through its `imageCrop` data prop, so hosts keep
 * only data, state, and callbacks and no new root export
 * exists.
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

const view = readCode("src/views/eciperay/RecipeImageCropView.tsx");
const stories = readCode("src/views/eciperay/RecipeImageCropView.stories.tsx");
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

void test("the crop props are geometry as data, responder forwarding, and intents — nothing styling-shaped (#1056)", () => {
  const props = typeBlock(view, "RecipeImageCropViewProps");
  assert.ok(props.includes("imageUri: string;"), "the image crosses as its URI");
  assert.ok(props.includes("imageWidth: number;"), "the image's natural width crosses as data");
  assert.ok(props.includes("imageHeight: number;"), "the image's natural height crosses as data");
  assert.ok(props.includes("cropRect: RecipeCropRect;"), "the crop rectangle crosses as data");
  assert.ok(props.includes("error?: string | null;"), "the crop error crosses as data");
  assert.ok(props.includes("isBusy?: boolean;"), "the applying state crosses as data");
  assert.ok(
    props.includes("movePanHandlers?: GestureResponderHandlers;"),
    "the host's move-gesture handlers forward through a prop",
  );
  assert.ok(
    props.includes("resizePanHandlers?: GestureResponderHandlers;"),
    "the host's resize-gesture handlers forward through a prop",
  );
  assert.ok(
    props.includes("onFrameLayout?: (event: LayoutChangeEvent) => void;"),
    "the frame's layout crosses back for the host's gesture scaling",
  );
  assert.ok(
    props.includes("onNudge?: (direction: RecipeCropNudgeDirection) => void;"),
    "nudges report a direction intent — the step size stays the host's",
  );
  assert.ok(props.includes("onApply: () => void;"), "the apply intent is a bare callback");
  assert.ok(props.includes("onCancel: () => void;"), "the cancel intent is a bare callback");
  assertNoStylingProps(props);
});

void test("the crop rectangle is image-space pixels and the view derives the percentages (#1056)", () => {
  const rect = typeBlock(view, "RecipeCropRect");
  assert.ok(rect.includes("x: number;"), "the rectangle carries its x in image pixels");
  assert.ok(rect.includes("y: number;"), "the rectangle carries its y in image pixels");
  assert.ok(rect.includes("width: number;"), "the rectangle carries its width in image pixels");
  assert.ok(rect.includes("height: number;"), "the rectangle carries its height in image pixels");
  assert.ok(
    view.includes("imageWidth > 0 && imageHeight > 0 ? imageWidth / imageHeight : 4 / 3"),
    "the frame's aspect ratio derives from the image's dimensions, with the 4:3 fallback",
  );
  assert.ok(
    view.includes("left={`${cropRect.x * percentX}%`}"),
    "the box's left is the rectangle's x as a percentage of the image width",
  );
  assert.ok(
    view.includes("width={`${cropRect.width * percentX}%`}"),
    "the box's width is the rectangle's width as a percentage of the image width",
  );
  assert.ok(
    view.includes("height={`${cropRect.height * percentY}%`}"),
    "the box's height is the rectangle's height as a percentage of the image height",
  );
});

void test("the view composes the DS Dialog and widgets and owns the frame geometry (#1056)", () => {
  assert.ok(
    view.includes('import { Dialog } from "../../widgets/overlays/Dialog.js";'),
    "the dialog is the DS Dialog",
  );
  assert.ok(view.includes("<Dialog"), "the view renders through the Dialog");
  assert.ok(
    view.includes('import { Col } from "../../widgets/layout/Col.js";'),
    "the frame and the dialog column are the DS Col",
  );
  assert.ok(
    view.includes('import { Image, styled, View } from "tamagui";'),
    "the box and handle render on Tamagui's View — Col's inset-named props are alignment props, not insets (the Slider tick precedent)",
  );
  assert.ok(!view.includes("style="), "no inline style channel — the adoption-time inline styles are gone");
  assert.ok(!view.includes("Modal"), "the host's raw Modal does not reappear");
  assert.ok(
    view.includes("{...(movePanHandlers ?? {})}"),
    "the move handlers spread onto the crop box",
  );
  assert.ok(
    view.includes("{...(resizePanHandlers ?? {})}"),
    "the resize handlers spread onto the handle",
  );
});

void test("dismissal is locked while a crop is applying (#1056)", () => {
  assert.ok(
    view.includes("if (!next && !isBusy) {"),
    "a close request is swallowed while the crop is in flight",
  );
  assert.ok(
    view.includes("isBusy ? copy.applyingLabel : copy.applyLabel"),
    "the apply action reads its busy label while applying",
  );
});

void test("labels and accessible names come from the voice object (#1056)", () => {
  assert.ok(voice.includes("recipeImageCropView: {"), "the voice carries the view's slots");
  assert.ok(
    view.includes("titleProp ?? copy.title"),
    "the title defaults from the voice",
  );
  assert.ok(
    view.includes("accessibilityLabel: copy.imageLabel"),
    "the image's accessible name comes from the voice",
  );
  assert.ok(
    view.includes("accessibilityLabel={copy.cropAreaLabel}"),
    "the crop box's accessible name comes from the voice",
  );
  assert.ok(
    view.includes("accessibilityLabel={copy.resizeHandleLabel}"),
    "the handle's accessible name comes from the voice",
  );
});

void test("the view is internal: views barrel and page only, never the package root (#1056)", () => {
  assert.match(viewsBarrel, /RecipeImageCropView/, "the views barrel exports the view");
  assert.match(
    viewsBarrel,
    /type RecipeImageCropViewProps/,
    "the views barrel exports its prop type",
  );
  assert.ok(!root.includes("RecipeImageCropView"), "no root export for the crop view");
  assert.ok(page.includes("RecipeImageCropView"), "RecipeFormPage renders the view itself");
  assert.ok(page.includes("imageCrop?:"), "the view crosses as the page's imageCrop data prop");
});

void test("the stories pin the default, error, and applying states (#1056)", () => {
  assert.match(stories, /export const Default/);
  assert.match(stories, /export const WithError/);
  assert.match(stories, /export const Applying/);
});
