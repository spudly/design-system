/** Per-module test for typography (#1032 tranche 5). */
import assert from "node:assert/strict";
import { test } from "node:test";

import { typography } from "./typography.js";

void test("typography carries exactly the five groups in order", () => {
  assert.deepEqual(Object.keys(typography), [
    "fontFamily",
    "fontSize",
    "fontWeight",
    "displayFontWeight",
    "lineHeight",
  ]);
});

void test("fontSize pins the exact type scale and strictly increases", () => {
  assert.deepEqual(typography.fontSize, {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
    "4xl": 36,
  });
  const values = Object.values(typography.fontSize);
  for (let i = 1; i < values.length; i += 1) {
    const prev = values[i - 1];
    const curr = values[i];
    assert.ok(prev !== undefined && curr !== undefined && curr > prev);
  }
});

void test("fontWeight pins the exact steps and displayFontWeight is its title subset", () => {
  assert.deepEqual(typography.fontWeight, {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  });
  assert.deepEqual(typography.displayFontWeight, {
    semibold: 600,
    bold: 700,
  });
  assert.equal(typography.displayFontWeight.semibold, typography.fontWeight.semibold);
  assert.equal(typography.displayFontWeight.bold, typography.fontWeight.bold);
});

void test("lineHeight pins the exact unitless multipliers, tight to relaxed", () => {
  assert.deepEqual(typography.lineHeight, {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  });
  const ordered = [
    typography.lineHeight.tight,
    typography.lineHeight.normal,
    typography.lineHeight.relaxed,
  ];
  for (let i = 1; i < ordered.length; i += 1) {
    const prev = ordered[i - 1];
    const curr = ordered[i];
    assert.ok(prev !== undefined && curr !== undefined && curr > prev);
  }
});

void test("the sans stack leads with Raleway and the display stack mirrors it", () => {
  assert.ok(typography.fontFamily.sans.startsWith("Raleway, "));
  assert.ok(typography.fontFamily.sans.endsWith("sans-serif"));
  assert.equal(typography.fontFamily.display, typography.fontFamily.sans);
});

void test("serif and verse stacks are the Georgia serif stack", () => {
  assert.equal(typography.fontFamily.serif, "Georgia, 'Times New Roman', serif");
  assert.equal(typography.fontFamily.verse, typography.fontFamily.serif);
  assert.equal(typography.fontFamily.verseNative, "Georgia");
  assert.equal(typography.fontFamily.verseNativeAndroid, "serif");
});

void test("native sans and display roles name the UiSans faces identically", () => {
  const { fontFamily } = typography;
  assert.equal(fontFamily.sansNative, "UiSans");
  assert.equal(fontFamily.sansNativeAndroid, "UiSans");
  assert.equal(fontFamily.displayNative, fontFamily.sansNative);
  assert.equal(fontFamily.displayNativeAndroid, fontFamily.sansNativeAndroid);
  assert.deepEqual(fontFamily.sansNativeFaces, {
    "400": "UiSans",
    "500": "UiSans-Medium",
    "600": "UiSans-SemiBold",
    "700": "UiSans-Bold",
    normal: "UiSans",
    bold: "UiSans-Bold",
  });
  assert.deepEqual(fontFamily.sansNativeAndroidFaces, fontFamily.sansNativeFaces);
  assert.deepEqual(fontFamily.displayNativeFaces, fontFamily.sansNativeFaces);
  assert.deepEqual(fontFamily.displayNativeAndroidFaces, fontFamily.sansNativeFaces);
});

void test("the keyword faces agree with the numeric faces they alias", () => {
  const { sansNativeFaces } = typography.fontFamily;
  assert.equal(sansNativeFaces.normal, sansNativeFaces["400"]);
  assert.equal(sansNativeFaces.bold, sansNativeFaces["700"]);
});

void test("the mono stack is the system monospace stack", () => {
  assert.equal(
    typography.fontFamily.mono,
    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  );
});
