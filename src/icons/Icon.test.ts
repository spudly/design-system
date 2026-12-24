/** Per-module tests split from icons.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../test/sourceRead.js";
import { pageSubpaths } from "../../test/pageSubpaths.js";
import { viewSubpaths } from "../../test/viewSubpaths.js";
import { widgetSubpaths } from "../../test/widgetSubpaths.js";
import * as icons from "../../test/iconsShared.js";

void test("each icon component passes its glyph data via the base Icon's elements prop (#246)", async () => {
  const { ICONS, elementsOf } = icons;
  for (const [name] of ICONS) {
    await elementsOf(name);
  }
});

void test("each icon carries its glyph's data (official Feather, except the custom Meals plate) (#246)", async () => {
  const { ICONS, dataOf } = icons;
  for (const [name, literal] of ICONS) {
    if (!literal) continue;
    const data = await dataOf(name);
    assert.ok(
      data.includes(literal),
      `${name} is missing its glyph data (${literal.slice(0, 40)}…)`,
    );
  }
  // plus is two bare lines with no path data: pin its line endpoints.
  // alert-circle and info are circles with bare lines (#856): pin
  // their line endpoints the same way as plus.
  const errorData = await dataOf("ErrorIcon");
  assert.ok(errorData.includes('"cx":"12","cy":"12","r":"10"'), "ErrorIcon lost its circle");
  assert.ok(
    errorData.includes('"x1":"12","y1":"8","x2":"12","y2":"12"'),
    "ErrorIcon lost its stem",
  );
  const infoData = await dataOf("InfoIcon");
  assert.ok(infoData.includes('"cx":"12","cy":"12","r":"10"'), "InfoIcon lost its circle");
  assert.ok(infoData.includes('"x1":"12","y1":"16","x2":"12","y2":"12"'), "InfoIcon lost its stem");
  const successData = await dataOf("SuccessIcon");
  assert.ok(successData.includes("22 4 12 14.01 9 11.01"), "SuccessIcon lost its check polyline");
  const add = await dataOf("AddIcon");
  assert.ok(
    add.includes('"x1":"12","y1":"5","x2":"12","y2":"19"'),
    "AddIcon lost its vertical line",
  );
  const close = await dataOf("CloseIcon");
  assert.ok(
    close.includes('"x1":"18","y1":"6","x2":"6","y2":"18"'),
    "CloseIcon lost its falling diagonal line",
  );
  assert.ok(
    close.includes('"x1":"6","y1":"6","x2":"18","y2":"18"'),
    "CloseIcon lost its rising diagonal line",
  );
  assert.ok(
    add.includes('"x1":"5","y1":"12","x2":"19","y2":"12"'),
    "AddIcon lost its horizontal line",
  );
});

void test("no icon carries another icon's glyph (#246)", async () => {
  const { ICONS, dataOf } = icons;
  const literals = ICONS.filter(([, literal]) => literal).map(
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- the filter above keeps only entries with a literal
    ([name, literal]): [string, string] => [name, literal!],
  );
  for (const [name] of ICONS) {
    const data = await dataOf(name);
    for (const [owner, literal] of literals) {
      if (owner === name) continue;
      assert.ok(!data.includes(literal), `${name} also carries ${owner}'s glyph data`);
    }
  }
});

void test("the base Icon renders an SVG with Feather stroke treatment (#246)", async () => {
  const { loadIcon } = icons;
  const { Icon } = await loadIcon("Icon");
  const element = Icon({ elements: [{ kind: "line", x1: "5", y1: "12", x2: "19", y2: "12" }] });
  assert.equal(element.props.viewBox, "0 0 24 24", "Icon lost its 24x24 viewBox");
  assert.equal(element.props.fill, "none", "Icon lost its no-fill treatment");
  assert.equal(element.props.strokeLinecap, "round", "Icon lost its round line caps");
  assert.equal(element.props.strokeLinejoin, "round", "Icon lost its round line joins");
});

void test("the icons module ships as the ./icons subpath (#246, #1258)", () => {
  const pkg = JSON.parse(readRepoFile("package.json")) as {
    exports: Record<string, unknown>;
    dependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
  };
  assert.deepEqual(
    pkg.exports["./icons"],
    { types: "./dist/icons/index.d.ts", default: "./dist/icons/index.js" },
    "package.json must export ./icons onto the icons barrel (#1258)",
  );
  assert.deepEqual(
    Object.keys(pkg.exports),
    [
      ...pageSubpaths.map(([subpath]) => subpath),
      ...widgetSubpaths.map(([subpath]) => subpath),
      ...viewSubpaths.map(([subpath]) => subpath),
      "./icons",
      "./contexts",
      "./themes",
      "./tokens",
      "./voice",
      "./tamagui.config",
      "./styles/eciperay.css",
      "./styles/emindray.css",
    ],
    "the #1258 subpaths plus the #1254/#1260 per-brand styles.css artifacts are the only exports — no root entry",
  );
  assert.ok(
    pkg.dependencies["react-native-svg"] ?? pkg.peerDependencies["react-native-svg"],
    "react-native-svg is not declared as a dependency or peer",
  );
});
