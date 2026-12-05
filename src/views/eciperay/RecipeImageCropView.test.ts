/**
 * Contract tests for #1056: RecipeImageCropView, the
 * image-crop overlay surface — the modal eciperay's
 * RecipeForm hand-built host-side (~RecipeForm.tsx:1600)
 * with inline styles: a frame at the runtime aspect ratio,
 * the image full-bleed, a crop box positioned and sized in
 * runtime percentages of the crop rectangle, a resize
 * handle, PanResponder handlers, move / resize buttons,
 * and crop-error text. The DS surface is a named exception
 * to the pages-only rule (the #671 / #876 / #982 / #983
 * form): the view and its types are exported from the
 * package root so hosts mount the overlay from @spudly/ui
 * and delete the host-side modal and its inline styles.
 *
 * Source scans, like the other #1056 view contract tests:
 * the invariant is a per-file property of the source, and
 * the repo has no JS renderer for these components
 * (Chromatic screenshots in CI). Comments are stripped
 * before scanning so prose cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const view = readCode("src/views/eciperay/RecipeImageCropView.tsx");
const stories = readCode("src/views/eciperay/RecipeImageCropView.stories.tsx");
const root = readCode("src/index.ts");
const viewsBarrel = readCode("src/views/index.ts");
const voice = readCode("src/voice/Voice.tsx");

function typeBlock(source: string, name: string) {
  const start = source.indexOf(`export type ${name} = {`);
  assert.ok(start !== -1, `${name} must be an exported object type`);
  const end = source.indexOf("};", start);
  assert.ok(end > start, `${name} must close`);
  return source.slice(start, end);
}

void test("the props are modal state, crop geometry, responder bags, labels, and intents — nothing styling-shaped (#1056)", () => {
  const props = typeBlock(view, "RecipeImageCropViewProps");
  assert.ok(props.includes("open: boolean;"), "the modal's open state crosses as a prop");
  assert.ok(
    props.includes("onOpenChange: (open: boolean) => void;"),
    "dismissal reports through onOpenChange",
  );
  assert.ok(props.includes("imageUri: string;"), "the image being cropped crosses as semantic data");
  assert.ok(
    props.includes("imageAspectRatio: number;"),
    "the frame's runtime aspect ratio crosses as semantic data",
  );
  assert.ok(
    props.includes("cropRect: RecipeImageCropRect;"),
    "the crop rectangle crosses as semantic geometry",
  );
  assert.ok(
    props.includes("cropBoxPanHandlers?: RecipeImageCropPanHandlers | undefined;"),
    "the move gesture's PanResponder handlers cross as a forwarded bag",
  );
  assert.ok(
    props.includes("resizeHandlePanHandlers?: RecipeImageCropPanHandlers | undefined;"),
    "the resize gesture's PanResponder handlers cross as a forwarded bag",
  );
  assert.ok(props.includes("error?: string | null;"), "the host-reported crop error crosses as a prop");
  for (const labelProp of [
    "title",
    "imageLabel",
    "cropBoxLabel",
    "resizeHandleLabel",
    "moveUpLabel",
    "moveDownLabel",
    "moveLeftLabel",
    "moveRightLabel",
    "growLabel",
    "shrinkLabel",
    "confirmLabel",
    "cancelLabel",
  ]) {
    assert.ok(props.includes(`${labelProp}?: string;`), `the ${labelProp} label is overridable`);
  }
  assert.ok(props.includes("onConfirm: () => void;"), "the confirm intent is a bare callback");
  assert.ok(props.includes("onCancel: () => void;"), "the cancel intent is a bare callback");
  assert.ok(
    props.includes("onMoveCrop?: ((direction: RecipeImageCropMoveDirection) => void) | undefined;"),
    "the move intent reports a direction",
  );
  assert.ok(
    props.includes("onResizeCrop?: ((direction: RecipeImageCropResizeDirection) => void) | undefined;"),
    "the resize intent reports a direction",
  );
  for (const stylingProp of [
    "style",
    "className",
    "backgroundColor",
    "color",
    "borderColor",
    "fontSize",
    "padding",
    "margin",
  ]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
});

void test("the crop rectangle is percentages of the frame and the direction vocabularies are closed (#1056)", () => {
  const rect = typeBlock(view, "RecipeImageCropRect");
  for (const field of ["x", "y", "width", "height"]) {
    assert.ok(rect.includes(`${field}: number;`), `the rectangle's ${field} is a percentage number`);
  }
  assert.ok(
    view.includes('export type RecipeImageCropMoveDirection = "up" | "down" | "left" | "right";'),
    "the move directions are the four nudges",
  );
  assert.ok(
    view.includes('export type RecipeImageCropResizeDirection = "grow" | "shrink";'),
    "the resize directions are grow and shrink",
  );
  assert.ok(
    view.includes("export type RecipeImageCropPanHandlers = Record<string, unknown>;"),
    "the responder bag is untyped at the boundary, on the DragActivatorView precedent",
  );
});

void test("the surface composes the DS Dialog, Button, and Alert — the frame geometry is applied inside the DS (#1056)", () => {
  assert.ok(
    view.includes('import { Dialog } from "../../widgets/overlays/Dialog.js";'),
    "the modal is the DS Dialog",
  );
  assert.ok(
    view.includes('import { Button } from "../../widgets/actions/Button.js";'),
    "the actions are the internal Button",
  );
  assert.ok(
    view.includes('import { Alert } from "../../widgets/feedback/Alert.js";'),
    "the crop error is the DS Alert",
  );
  assert.ok(
    view.includes("design-system/no-page-styling"),
    "the only style channels are the crop geometry's, under the no-page-styling disable",
  );
  assert.ok(!view.includes("PanResponder"), "no PanResponder is created in the DS — the host's handlers forward in");
  assert.ok(view.includes("aspectRatio={imageAspectRatio}"), "the frame takes the runtime aspect ratio");
  assert.ok(view.includes('left: `${cropRect.x}%`'), "the crop box's left edge is the rectangle's x percentage");
  assert.ok(view.includes('top: `${cropRect.y}%`'), "the crop box's top edge is the rectangle's y percentage");
  assert.ok(view.includes('width: `${cropRect.width}%`'), "the crop box's width is the rectangle's width percentage");
  assert.ok(view.includes('height: `${cropRect.height}%`'), "the crop box's height is the rectangle's height percentage");
  assert.ok(view.includes("style={{ right: 0, bottom: 0 }}"), "the resize handle anchors to the crop box's bottom-right corner");
  assert.ok(view.includes('objectFit="cover"'), "the image renders full-bleed in the frame");
});

void test("the responder bags forward onto the crop box and the resize handle (#1056)", () => {
  assert.ok(view.includes("{...cropBoxPanHandlers}"), "the move handlers land on the crop box");
  assert.ok(
    view.includes("{...resizeHandlePanHandlers}"),
    "the resize handlers land on the resize handle",
  );
  assert.ok(view.includes("accessibilityLabel: cropBoxLabel"), "the crop box carries its accessible name");
  assert.ok(
    view.includes("accessibilityLabel: resizeHandleLabel"),
    "the resize handle carries its accessible name",
  );
  assert.ok(view.includes("accessibilityLabel: imageLabel"), "the image carries its accessible name");
});

void test("the actions are Confirm primary and Cancel secondary, and the button intents render only when bound (#1056)", () => {
  assert.ok(view.includes('<Button variant="primary" size="sm" onPress={onConfirm}>'), "Confirm is primary");
  assert.ok(view.includes('<Button variant="secondary" size="sm" onPress={onCancel}>'), "Cancel is secondary");
  assert.ok(view.includes("{confirmLabel}"), "the confirm action renders its label");
  assert.ok(view.includes("{cancelLabel}"), "the cancel action renders its label");
  assert.ok(view.includes("onMoveCrop ? ("), "the move buttons render only with a move intent");
  assert.ok(view.includes("onResizeCrop ? ("), "the resize buttons render only with a resize intent");
  for (const direction of ["up", "down", "left", "right"]) {
    assert.ok(view.includes(`onMoveCrop("${direction}")`), `the move-${direction} button reports its direction`);
  }
  for (const direction of ["grow", "shrink"]) {
    assert.ok(view.includes(`onResizeCrop("${direction}")`), `the ${direction} button reports its direction`);
  }
});

void test("the crop error renders as error text below the frame (#1056)", () => {
  assert.ok(
    view.includes('{error ? <Alert severity="error" message={error} /> : null}'),
    "a host-reported error renders through the error Alert",
  );
});

void test("the labels default from the voice object's recipeImageCropView slot (#1056)", () => {
  assert.ok(voice.includes("recipeImageCropView: {"), "the voice type carries the slot");
  for (const slot of [
    "title",
    "imageLabel",
    "cropBoxLabel",
    "resizeHandleLabel",
    "moveUpLabel",
    "moveDownLabel",
    "moveLeftLabel",
    "moveRightLabel",
    "growLabel",
    "shrinkLabel",
    "confirmLabel",
    "cancelLabel",
  ]) {
    assert.ok(view.includes(`cropVoice.${slot}`), `the ${slot} defaults from the voice slot`);
  }
});

void test("the view and its types are exported from the views barrel and the package root (#1056)", () => {
  assert.match(viewsBarrel, /RecipeImageCropView/, "the views barrel exports the view");
  assert.match(viewsBarrel, /type RecipeImageCropViewProps/, "the views barrel exports its prop type");
  assert.match(viewsBarrel, /type RecipeImageCropRect/, "the views barrel exports the rectangle type");
  assert.match(
    root,
    /RecipeImageCropView,\s+type RecipeImageCropViewProps,\s+type RecipeImageCropRect,\s+type RecipeImageCropMoveDirection,\s+type RecipeImageCropResizeDirection,\s+type RecipeImageCropPanHandlers,\s+\} from "\.\/views\/eciperay\/RecipeImageCropView\.js";/,
    "the package root re-exports the view and its types as the #1056 named exception",
  );
});

void test("the stories pin the wide, portrait, error, and interactive states (#1056)", () => {
  assert.match(stories, /export const Default/);
  assert.match(stories, /export const Portrait/);
  assert.match(stories, /export const WithCropError/);
  assert.match(stories, /export const Interactive/);
  const interactive = stories.slice(stories.indexOf("function InteractiveCropStory"));
  assert.ok(interactive.includes("onMoveCrop={onMoveCrop}"), "the interactive story binds the move intent");
  assert.ok(interactive.includes("onResizeCrop={onResizeCrop}"), "the interactive story binds the resize intent");
});
