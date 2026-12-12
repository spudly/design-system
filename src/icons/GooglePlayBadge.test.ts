/** Per-module test for GooglePlayBadge (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

type BadgeElement = {
  type: unknown;
  props: Record<string, unknown> & { children?: unknown };
};

void test("GooglePlayBadge renders Google's badge layout at the fixed 155x46 size (#1032 tranche 3)", async () => {
  const { loadIcon } = icons;
  const svg = await import("react-native-svg");
  const mod = await loadIcon("GooglePlayBadge");
  const component = mod["GooglePlayBadge"];
  assert.equal(typeof component, "function", "GooglePlayBadge is not exported as a component");
  const element = component({}) as unknown as BadgeElement;
  // The badge is filled artwork, not a Feather glyph: it renders
  // react-native-svg's Svg directly at the official generic
  // badge's size, decorative (the wrapping anchor carries the name).
  assert.equal(element.type, svg.Svg, "GooglePlayBadge does not render an Svg root");
  assert.equal(element.props.width, 155, "GooglePlayBadge lost its fixed 155 width");
  assert.equal(element.props.height, 46, "GooglePlayBadge lost its fixed 46 height");
  assert.equal(element.props.viewBox, "0 0 155 46", "GooglePlayBadge lost its viewBox");
  assert.equal(element.props["aria-hidden"], true, "GooglePlayBadge is not marked decorative");
  const children = element.props.children as BadgeElement[];
  assert.ok(Array.isArray(children), "GooglePlayBadge renders no badge artwork");
  assert.deepEqual(
    children.map((child) => child.type),
    [svg.Rect, svg.Path, svg.Path, svg.Path, svg.Path, svg.Text, svg.Text],
    "GooglePlayBadge artwork is not field + triangle segments + two-line lockup",
  );
  const field = children[0] as BadgeElement;
  assert.equal(field.props.fill, "#000000", "GooglePlayBadge lost its black field");
  assert.equal(field.props.stroke, "#ffffff", "GooglePlayBadge lost its white border");
  assert.equal(field.props.width, 154, "GooglePlayBadge field width drifted");
  assert.equal(field.props.height, 45, "GooglePlayBadge field height drifted");
  const segments = children.slice(1, 5);
  assert.deepEqual(
    segments.map((segment) => segment.props.fill),
    ["#00d2ff", "#00f076", "#ffce00", "#ff3a44"],
    "GooglePlayBadge Play triangle segment colors drifted",
  );
  assert.equal(
    segments[0]?.props.d,
    "M17 12 L26 23 L17 34 Z",
    "GooglePlayBadge lost the triangle's blue segment path",
  );
  const lockup = children.slice(5).map((child) => child.props.children);
  assert.deepEqual(lockup, ["GET IT ON", "Google Play"], "GooglePlayBadge lockup text drifted");
  assert.ok(
    children.slice(5).every((child) => child.props.fill === "#ffffff"),
    "GooglePlayBadge lockup is not white",
  );
});
