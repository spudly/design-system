/**
 * Contract tests for #1056: RecipePendingImageView, the
 * pending-image selection surface — the modal eciperay's
 * RecipeForm hand-built host-side around a preview frame
 * styled from recipeImagePreviewStyles.ts, with Use / Crop /
 * Discard actions, because RecipeImageView explicitly
 * excludes pending selections ("the host's picker flow owns
 * it"). The DS surface is a named exception to the
 * pages-only rule (the #671 / #876 / #982 / #983 form): the
 * view and its prop types are exported from the package root
 * so hosts mount the modal from @spudly/ui and delete the
 * host-side modal.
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

const view = readCode("src/views/eciperay/RecipePendingImageView.tsx");
const stories = readCode("src/views/eciperay/RecipePendingImageView.stories.tsx");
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

void test("the props are modal state, the pending selection, labels, and intents — nothing styling-shaped (#1056)", () => {
  const props = typeBlock(view, "RecipePendingImageViewProps");
  assert.ok(props.includes("open: boolean;"), "the modal's open state crosses as a prop");
  assert.ok(
    props.includes("onOpenChange: (open: boolean) => void;"),
    "dismissal reports through onOpenChange",
  );
  assert.ok(
    props.includes("imagePreviewUri?: string | null;"),
    "the pending selection's preview URI crosses as semantic data",
  );
  for (const labelProp of ["title", "previewLabel", "emptyMessage", "useLabel", "cropLabel", "discardLabel"]) {
    assert.ok(props.includes(`${labelProp}?: string;`), `the ${labelProp} label is overridable`);
  }
  assert.ok(props.includes("onUse: () => void;"), "the use intent is a bare callback");
  assert.ok(props.includes("onCrop: () => void;"), "the crop intent is a bare callback");
  assert.ok(props.includes("onDiscard: () => void;"), "the discard intent is a bare callback");
  for (const stylingProp of [
    "style",
    "className",
    "backgroundColor",
    "color",
    "borderColor",
    "fontSize",
    "padding",
    "margin",
    "height",
    "width",
    "aspectRatio",
  ]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
});

void test("the surface composes the DS Dialog, Thumbnail, placeholder, and Button — no host styling reappears (#1056)", () => {
  assert.ok(
    view.includes('import { Dialog } from "../../widgets/overlays/Dialog.js";'),
    "the modal is the DS Dialog",
  );
  assert.ok(
    view.includes('import { Thumbnail } from "../../widgets/data/Thumbnail.js";'),
    "the preview frame is the DS Thumbnail",
  );
  assert.ok(
    view.includes('import { DashedPlaceholder } from "../../widgets/content/DashedPlaceholder.js";'),
    "the empty state is the DS dashed placeholder",
  );
  assert.ok(
    view.includes('import { Button } from "../../widgets/actions/Button.js";'),
    "the actions are the internal Button",
  );
  assert.ok(!view.includes('from "tamagui"'), "no raw Tamagui — the DS widgets own the rendering");
  assert.ok(!view.includes("style="), "no inline style channel");
  assert.ok(!view.includes("recipeImagePreviewStyles"), "the host's preview stylesheet does not reappear");
  assert.ok(!view.includes("launchImageLibrary"), "the view never calls a picker library (#124)");
});

void test("the actions are Use primary, Crop secondary, Discard danger, each wired to its intent (#1056)", () => {
  assert.ok(view.includes('<Button variant="primary" size="sm" disabled={!hasSelection} onPress={onUse}>'), "Use is primary and needs a selection");
  assert.ok(view.includes('<Button variant="secondary" size="sm" disabled={!hasSelection} onPress={onCrop}>'), "Crop is secondary and needs a selection");
  assert.ok(view.includes('<Button variant="danger" size="sm" onPress={onDiscard}>'), "Discard is danger and always available");
  assert.ok(view.includes("{useLabel}"), "the use action renders its label");
  assert.ok(view.includes("{cropLabel}"), "the crop action renders its label");
  assert.ok(view.includes("{discardLabel}"), "the discard action renders its label");
});

void test("the preview renders the selection through Thumbnail and the empty state otherwise (#1056)", () => {
  assert.ok(
    view.includes('<Thumbnail src={imagePreviewUri} variant="hero" accessibilityLabel={previewLabel} />'),
    "the selection renders as the named hero preview",
  );
  assert.ok(view.includes("const hasSelection = Boolean(imagePreviewUri);"), "the selection's presence gates the actions");
  assert.ok(view.includes("<DashedPlaceholder>"), "no selection renders the dashed empty frame");
  assert.ok(view.includes("{emptyMessage}"), "the empty frame renders its message");
});

void test("the labels default from the voice object's recipePendingImageView slot (#1056)", () => {
  assert.ok(voice.includes("recipePendingImageView: {"), "the voice type carries the slot");
  for (const slot of ["title", "previewLabel", "emptyMessage", "useLabel", "cropLabel", "discardLabel"]) {
    assert.ok(
      view.includes(`voice.recipePendingImageView.${slot}`),
      `the ${slot} defaults from the voice slot`,
    );
  }
});

void test("the view is exported from the views barrel and the package root (#1056)", () => {
  assert.match(viewsBarrel, /RecipePendingImageView/, "the views barrel exports the view");
  assert.match(viewsBarrel, /type RecipePendingImageViewProps/, "the views barrel exports its prop type");
  assert.match(
    root,
    /RecipePendingImageView,\s+type RecipePendingImageViewProps,\s+\} from "\.\/views\/eciperay\/RecipePendingImageView\.js";/,
    "the package root re-exports the view and its prop type as the #1056 named exception",
  );
});

void test("the stories pin the selection, portrait, and no-selection states (#1056)", () => {
  assert.match(stories, /export const WithSelection/);
  assert.match(stories, /export const PortraitSelection/);
  assert.match(stories, /export const NoSelection/);
  const noSelection = stories.slice(stories.indexOf("export const NoSelection"));
  assert.ok(noSelection.includes("imagePreviewUri={null}"), "the no-selection story passes no preview URI");
});
