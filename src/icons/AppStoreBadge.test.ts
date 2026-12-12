/** Per-module test for AppStoreBadge (#1032 tranche 3). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

type BadgeElement = {
  type: unknown;
  props: Record<string, unknown> & { children?: unknown };
};

void test("AppStoreBadge renders Apple's badge layout at the fixed 120x40 size (#1032 tranche 3)", async () => {
  const { loadIcon } = icons;
  const svg = await import("react-native-svg");
  const mod = await loadIcon("AppStoreBadge");
  const component = mod["AppStoreBadge"];
  assert.equal(typeof component, "function", "AppStoreBadge is not exported as a component");
  const element = component({}) as unknown as BadgeElement;
  // The badge is filled artwork, not a Feather glyph: it renders
  // react-native-svg's Svg directly at Apple's required minimum
  // size, decorative (the wrapping anchor carries the name).
  assert.equal(element.type, svg.Svg, "AppStoreBadge does not render an Svg root");
  assert.equal(element.props.width, 120, "AppStoreBadge lost its fixed 120 width");
  assert.equal(element.props.height, 40, "AppStoreBadge lost its fixed 40 height");
  assert.equal(element.props.viewBox, "0 0 120 40", "AppStoreBadge lost its viewBox");
  assert.equal(element.props["aria-hidden"], true, "AppStoreBadge is not marked decorative");
  const children = element.props.children as BadgeElement[];
  assert.ok(Array.isArray(children), "AppStoreBadge renders no badge artwork");
  assert.deepEqual(
    children.map((child) => child.type),
    [svg.Rect, svg.Path, svg.Text, svg.Text],
    "AppStoreBadge artwork is not field + logo + two-line lockup",
  );
  const field = children[0] as BadgeElement;
  assert.equal(field.props.fill, "#000000", "AppStoreBadge lost its black field");
  assert.equal(field.props.stroke, "#ffffff", "AppStoreBadge lost its white border");
  assert.equal(field.props.width, 119, "AppStoreBadge field width drifted");
  assert.equal(field.props.height, 39, "AppStoreBadge field height drifted");
  const logo = children[1] as BadgeElement;
  assert.equal(logo.props.fill, "#ffffff", "AppStoreBadge lost its white Apple logo");
  assert.equal(
    logo.props.transform,
    "translate(13 8.5) scale(0.044)",
    "AppStoreBadge Apple logo placement drifted",
  );
  assert.ok(
    String(logo.props.d).startsWith("M318.7 268.7"),
    "AppStoreBadge lost the Apple logo glyph path",
  );
  const lockup = children.slice(2).map((child) => child.props.children);
  assert.deepEqual(lockup, ["Download on the", "App Store"], "AppStoreBadge lockup text drifted");
  assert.ok(
    children.slice(2).every((child) => child.props.fill === "#ffffff"),
    "AppStoreBadge lockup is not white",
  );
});
