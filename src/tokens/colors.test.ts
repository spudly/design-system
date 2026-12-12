/** Per-module test for colors (#1032 tranche 5). */
import assert from "node:assert/strict";
import { test } from "node:test";

import { colors } from "./colors.js";

void test("colors carries exactly the seven ramps in order", () => {
  assert.deepEqual(Object.keys(colors), [
    "gray",
    "primary",
    "success",
    "warning",
    "danger",
    "terracotta",
    "teal",
  ]);
});

void test("colors pins every ramp's exact steps", () => {
  assert.deepEqual(colors, {
    gray: {
      gray1: "#fafafa",
      gray2: "#f5f5f5",
      gray3: "#e5e5e5",
      gray4: "#d4d4d4",
      gray5: "#a3a3a3",
      gray6: "#737373",
      gray7: "#525252",
      gray8: "#404040",
      gray9: "#262626",
      gray10: "#171717",
    },
    primary: {
      primary1: "#eef2ff",
      primary2: "#e0e7ff",
      primary3: "#c7d2fe",
      primary4: "#a5b4fc",
      primary5: "#818cf8",
      primary6: "#6366f1",
      primary7: "#4f46e5",
      primary8: "#4338ca",
      primary9: "#3730a3",
      primary10: "#312e81",
    },
    success: {
      success1: "#f3f4ef",
      success2: "#e4e7dc",
      success3: "#cfd4c0",
      success4: "#b0b99e",
      success5: "#8f9a7a",
      success6: "#71805e",
      success7: "#5c614f",
      success8: "#4a5040",
      success9: "#3a3f33",
      success10: "#2b2f27",
    },
    warning: {
      warning1: "#fffbeb",
      warning2: "#fef3c7",
      warning3: "#fde68a",
      warning4: "#fcd34d",
      warning5: "#fbbf24",
      warning6: "#f59e0b",
      warning7: "#d97706",
      warning8: "#b45309",
      warning9: "#92400e",
      warning10: "#78350f",
    },
    danger: {
      danger1: "#fef2f2",
      danger2: "#fee2e2",
      danger3: "#fecaca",
      danger4: "#fca5a5",
      danger5: "#f87171",
      danger6: "#ef4444",
      danger7: "#dc2626",
      danger8: "#b91c1c",
      danger9: "#991b1b",
      danger10: "#7f1d1d",
    },
    terracotta: {
      terracotta1: "#fff7ed",
      terracotta2: "#ffedd5",
      terracotta3: "#fed7aa",
      terracotta4: "#fdba74",
      terracotta5: "#fb923c",
      terracotta6: "#ea580c",
      terracotta7: "#c2410c",
      terracotta8: "#9a3412",
      terracotta9: "#7c2d12",
      terracotta10: "#431407",
    },
    teal: {
      teal1: "#f0fdfa",
      teal2: "#ccfbf1",
      teal3: "#99f6e4",
      teal4: "#5eead4",
      teal5: "#2dd4bf",
      teal6: "#14b8a6",
      teal7: "#0d9488",
      teal8: "#0f766e",
      teal9: "#115e59",
      teal10: "#134e4a",
    },
  });
});

void test("every ramp is a 10-step ramp named after itself, light to dark", () => {
  for (const [rampName, ramp] of Object.entries(colors)) {
    assert.deepEqual(
      Object.keys(ramp),
      Array.from({ length: 10 }, (_, i) => `${rampName}${i + 1}`),
      `${rampName} step names drifted`,
    );
  }
});

void test("every color is a lowercase 6-digit hex string and all 70 are unique", () => {
  const values = Object.values(colors).flatMap((ramp) => Object.values(ramp));
  assert.equal(values.length, 70);
  for (const value of values) assert.match(value, /^#[0-9a-f]{6}$/);
  assert.equal(new Set(values).size, values.length, "color values must be unique");
});
