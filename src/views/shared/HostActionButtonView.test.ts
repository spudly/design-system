/**
 * Contract tests for #1056: HostActionButtonView, the
 * host-usable action-button surface — the control eciperay's
 * RecipeForm hand-built as its local FieldButton (a Tamagui
 * pressable stack and text) for the actions its modals and
 * sections share, with no root-exported DS button for hosts.
 * The DS surface is a named exception to the pages-only rule
 * (the #671 / #876 / #982 / #983 form): the view and its prop
 * types are exported from the package root so hosts mount the
 * button from @spudly/ui and delete the local pressable.
 *
 * Source scans, like the other view contract tests: the
 * invariant is a per-file property of the source, and the
 * repo has no JS renderer for these components (Chromatic
 * screenshots in CI). Comments are stripped before scanning
 * so prose cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const view = readCode("src/views/shared/HostActionButtonView.tsx");
const stories = readCode("src/views/shared/HostActionButtonView.stories.tsx");
const root = readCode("src/index.ts");
const viewsBarrel = readCode("src/views/index.ts");

function typeBlock(source: string, name: string) {
  const start = source.indexOf(`export type ${name} = {`);
  assert.ok(start !== -1, `${name} must be an exported object type`);
  const end = source.indexOf("};", start);
  assert.ok(end > start, `${name} must close`);
  return source.slice(start, end);
}

void test("the props are label, activation, and semantic state — nothing styling-shaped (#1056)", () => {
  const props = typeBlock(view, "HostActionButtonViewProps");
  assert.ok(props.includes("label: string;"), "the button takes its label text");
  assert.ok(
    props.includes("onPress?: (() => void) | undefined;"),
    "the button form takes a press callback",
  );
  assert.ok(props.includes("href?: string | undefined;"), "the link form takes an href");
  assert.ok(
    props.includes("variant?: HostActionButtonVariant | undefined;"),
    "the variant is a semantic choice",
  );
  assert.ok(props.includes("size?: HostActionButtonSize | undefined;"), "the size is a semantic choice");
  assert.ok(props.includes("disabled?: boolean | undefined;"), "the disabled state crosses as a prop");
  assert.ok(props.includes("ghost?: boolean | undefined;"), "the ghost treatment crosses as a prop");
  assert.ok(props.includes("grow?: boolean | undefined;"), "the row-fill choice crosses as a prop");
  assert.ok(
    props.includes("accessibilityLabel?: string | undefined;"),
    "an accessible-name override crosses as a prop",
  );
  for (const stylingProp of ["style", "className", "backgroundColor", "color", "borderColor", "fontSize", "padding", "margin"]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
});

void test("the variant and size vocabularies are the internal Button's own (#1056)", () => {
  assert.ok(
    view.includes('export type HostActionButtonVariant = "primary" | "secondary" | "danger" | "accent";'),
    "the variant vocabulary matches Button's filled variants",
  );
  assert.ok(
    view.includes('export type HostActionButtonSize = "sm" | "md" | "lg";'),
    "the size vocabulary matches Button's sizes",
  );
});

void test("the surface delegates rendering to the internal Button and owns no styling (#1056)", () => {
  assert.ok(
    view.includes('import { Button } from "../../widgets/actions/Button.js";'),
    "the view composes the internal Button widget",
  );
  assert.ok(view.includes("<Button"), "the view renders through Button");
  assert.ok(view.includes("{label}"), "the label renders as Button's content, naming the control");
  assert.ok(!view.includes('from "tamagui"'), "no raw Tamagui pressable — Button owns the frame");
  assert.ok(!view.includes("style="), "no inline style channel");
  assert.ok(!view.includes("YStack"), "the host's Tamagui stack pressable does not reappear");
});

void test("activation follows the navigation rule: href renders the link form, otherwise the button form (#1056)", () => {
  assert.ok(view.includes("href !== undefined"), "the href selects the link form");
  assert.ok(view.includes("href={href}"), "the link form forwards the href to Button");
  assert.ok(view.includes("onPress={onPress}"), "the button form forwards the press callback to Button");
  const linkForm = view.slice(view.indexOf("href !== undefined"), view.indexOf("return (", view.indexOf("href !== undefined")));
  assert.ok(!linkForm.includes("onPress={onPress}"), "the link form takes no press callback");
});

void test("semantic state forwards to Button: variant, size, disabled, ghost, grow, and the accessible name (#1056)", () => {
  for (const forward of [
    "variant={variant}",
    "size={size}",
    "disabled={disabled}",
    "ghost={ghost}",
    "grow={grow}",
  ]) {
    assert.ok(view.includes(forward), `${forward} forwards to Button`);
    assert.equal(
      view.split(forward).length - 1,
      2,
      `${forward} forwards in both activation forms`,
    );
  }
  assert.ok(
    view.includes("accessibilityLabel === undefined ? null : { accessibilityLabel }"),
    "the accessible-name override forwards only when supplied",
  );
});

void test("the view is exported from the views barrel and the package root (#1056)", () => {
  assert.match(viewsBarrel, /HostActionButtonView/, "the views barrel exports the button");
  assert.match(viewsBarrel, /type HostActionButtonViewProps/, "the views barrel exports its prop type");
  assert.match(
    root,
    /HostActionButtonView,\s+type HostActionButtonSize,\s+type HostActionButtonVariant,\s+type HostActionButtonViewProps,\s+\} from "\.\/views\/shared\/HostActionButtonView\.js";/,
    "the package root re-exports the button and its prop types as the #1056 named exception",
  );
});

void test("the stories pin the modal, danger, disabled, and link actions (#1056)", () => {
  assert.match(stories, /export const Primary/);
  assert.match(stories, /export const Secondary/);
  assert.match(stories, /export const Danger/);
  assert.match(stories, /export const Disabled/);
  assert.match(stories, /export const LinkForm/);
  const danger = stories.slice(stories.indexOf("export const Danger"));
  assert.ok(danger.includes('variant="danger"'), "the danger story uses the danger variant");
  const disabled = stories.slice(stories.indexOf("export const Disabled"));
  assert.ok(disabled.includes("disabled"), "the disabled story passes the disabled state");
  const link = stories.slice(stories.indexOf("export const LinkForm"));
  assert.ok(link.includes("href="), "the link story passes an href and no press callback");
});
