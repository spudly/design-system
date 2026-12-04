/**
 * Contract tests for #983: DragActivatorView, the DS
 * drag-activator surface — the activator button eciperay's
 * MealPlanDrag and SortableDragHandle hand-built in the
 * host with inline styles (transform / transition /
 * opacity from the drag state, grab cursor, touch-action)
 * kept alive by per-file no-page-styling overrides. The DS
 * surface is a named exception to the pages-only rule (the
 * #671 / #876 / #982 form): the view and its prop types are
 * exported from the package root so the hosts mount the
 * activator from @spudly/ui and delete the inline styles
 * and their overrides. Hosts keep drag behavior: the drag
 * library's activator wiring forwards through
 * `activatorProps`, and no drag library enters the DS.
 *
 * Source scans, like the other view contract tests: the
 * invariant is a per-file property of the source, and the
 * repo has no JS renderer for these components (Chromatic
 * screenshots in CI). Comments are stripped before
 * scanning so prose cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const view = readCode("src/views/eciperay/DragActivatorView.tsx");
const stories = readCode("src/views/eciperay/DragActivatorView.stories.tsx");
const root = readCode("src/index.ts");
const viewsBarrel = readCode("src/views/index.ts");

function typeBlock(source: string, name: string) {
  const start = source.indexOf(`export type ${name} = {`);
  assert.ok(start !== -1, `${name} must be an exported object type`);
  const end = source.indexOf("};", start);
  assert.ok(end > start, `${name} must close`);
  return source.slice(start, end);
}

void test("the props are drag state, the label, and the host wiring — nothing styling-shaped (#983)", () => {
  const props = typeBlock(view, "DragActivatorViewProps");
  assert.ok(props.includes("accessibilityLabel?: string;"), "the activator takes its accessible name");
  assert.ok(props.includes("dragTransform?: string | undefined;"), "the drag transform crosses as a semantic prop");
  assert.ok(props.includes("dragTransition?: string | undefined;"), "the drag transition crosses as a semantic prop");
  assert.ok(props.includes("dragOpacity?: number | undefined;"), "the drag opacity crosses as a semantic prop");
  assert.ok(props.includes("isDragging?: boolean;"), "the in-flight drag flag crosses as a semantic prop");
  assert.ok(props.includes("activatorProps?: DragActivatorHostProps;"), "the host's activator wiring forwards through one bag");
  for (const stylingProp of ["style", "className", "backgroundColor", "color", "width", "height", "cursor"]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
});

void test("the surface owns the button reset, grab cursor, grip centering, and touch-action (#983)", () => {
  assert.ok(view.includes('accessibilityRole: "button"'), "the activator claims the button role itself");
  assert.ok(view.includes('"Drag to reorder"'), "the accessible name defaults to Drag to reorder");
  assert.ok(
    view.includes('cursor={isDragging ? "grabbing" : "grab"}'),
    "grab at rest, grabbing while a drag is in flight",
  );
  assert.ok(view.includes('touchAction: "none"'), "touch-action none is owned by the surface");
  assert.ok(view.includes("<GripIcon />"), "the grip visual is the DS GripIcon, centered through Center");
  assert.ok(view.includes("<Center"), "the surface composes Center — no raw stack, no host element");
});

void test("the drag-state props are applied inside the DS, and the host wiring forwards untouched (#983)", () => {
  assert.ok(view.includes("transform: dragTransform"), "the drag transform is applied by the surface");
  assert.ok(view.includes("transition: dragTransition"), "the drag transition is applied by the surface");
  assert.ok(view.includes("opacity: dragOpacity"), "the drag opacity is applied by the surface");
  assert.ok(view.includes("{...activatorProps}"), "the host's activator wiring spreads onto the surface");
  assert.ok(!view.includes("@dnd-kit"), "no drag library enters the DS");
  assert.ok(!view.includes("useSortable"), "no drag-library hook enters the DS");
});

void test("the view is exported from the views barrel and the package root (#983)", () => {
  assert.match(viewsBarrel, /DragActivatorView/, "the views barrel exports the activator");
  assert.match(viewsBarrel, /type DragActivatorViewProps/, "the views barrel exports its prop type");
  assert.match(
    root,
    /DragActivatorView,\s+type DragActivatorViewProps,\s+type DragActivatorHostProps,\s+\} from "\.\/views\/eciperay\/DragActivatorView\.js";/,
    "the package root re-exports the activator and its prop types as the #983 named exception",
  );
});

void test("the stories pin the resting, named, and dragging activators (#983)", () => {
  assert.match(stories, /export const Default/);
  assert.match(stories, /export const CustomLabel/);
  assert.match(stories, /export const Dragging/);
  const dragging = stories.slice(stories.indexOf("export const Dragging"));
  assert.ok(dragging.includes("dragTransform="), "the dragging story passes a drag transform");
  assert.ok(dragging.includes("dragTransition="), "the dragging story passes a drag transition");
  assert.ok(dragging.includes("dragOpacity={0.5}"), "the dragging story passes the dragged opacity");
  assert.ok(dragging.includes("isDragging"), "the dragging story passes the in-flight flag");
});
