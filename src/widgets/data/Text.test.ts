/**
 * Contract tests for Text's font context and variants.
 *
 * Converted from source scans to runtime checks in #981: Text
 * and VerseText are plain function components, so the font
 * contract (#69, #851) is asserted on the element trees they
 * return — each role crosses as a bare-name `fontFamily`
 * instance prop ("verse" / "display" / "body") — and the
 * heading contract is asserted on the same trees' translated
 * accessibility props (level 1 for heading / title / formTitle /
 * display, level 2 for subheading, none for the non-title
 * variants). The variant union itself is read from the built
 * declaration surface (a built-artifact read).
 *
 * Deleted: the styled-variant style-literal scans (the label
 * eyebrow's size/weight/spacing/transform, formTitle's and
 * display's size/weight/family, muted's and success's colors) —
 * styled-component variant geometry is not observable from the
 * returned element tree or rendered output in this harness, and
 * the values resolve through the token/theme build. Also
 * deleted: the Button and SelectField fontFamily source scans
 * (both components need their full provider/voice context to
 * render, so their instance-prop wiring is not runtime-
 * observable from this file; Text and VerseText — the primitives
 * this file owns — are pinned directly), and the #69 page
 * fontFamily-absence scan (page composition is a source-level
 * property, not a runtime behavior of the text primitives).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactElement, ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";

type ElementProps = {
  fontFamily?: string;
  variant?: string;
  role?: string;
  "aria-level"?: number;
  children?: ReactNode;
};
type TextElement = ReactElement<ElementProps>;
type TextComponent = (props: { variant?: string; children?: ReactNode }) => TextElement;
type VerseTextComponent = (props: { children?: ReactNode }) => TextElement;

const dist: Record<string, unknown> = await loadInternalDist();
const Text = dist.Text as TextComponent;
const VerseText = dist.VerseText as VerseTextComponent;

// The built declaration surface for Text (a dist artifact, not
// source): the public variant union lives here.
const textTypes = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../..", "dist", "widgets", "data", "Text.d.ts"),
  "utf8",
);

const titleVariants = ["heading", "title", "formTitle", "display"] as const;
const allVariants = [
  "heading",
  "title",
  "formTitle",
  "display",
  "subheading",
  "body",
  "strong",
  "hint",
  "muted",
  "error",
  "success",
  "label",
  "verse",
] as const;

void describe("textFontContext", () => {
  void test("Text passes fontFamily as an instance prop for each role (#69, #851)", () => {
    assert.equal(
      Text({ variant: "verse", children: "text" }).props.fontFamily,
      "verse",
      'Text must pass the verse role as fontFamily="verse" for the verse variant (#69)',
    );
    for (const variant of [...titleVariants, "subheading"]) {
      assert.equal(
        Text({ variant, children: "text" }).props.fontFamily,
        "display",
        `Text must pass fontFamily="display" for the title-bearing variant ${variant} (#851)`,
      );
    }
    for (const variant of ["body", "strong", "hint", "muted", "error", "success", "label"]) {
      assert.equal(
        Text({ variant, children: "text" }).props.fontFamily,
        "body",
        `Text must pass fontFamily="body" for the ${variant} variant`,
      );
    }
    assert.equal(
      Text({ children: "text" }).props.fontFamily,
      "body",
      "the default (body) variant passes the body role",
    );
  });

  void test("VerseText passes fontFamily as an instance prop (#69)", () => {
    assert.equal(
      VerseText({ children: "text" }).props.fontFamily,
      "verse",
      'VerseText must pass fontFamily="verse" as an instance prop',
    );
  });
});

void describe("textVariants", () => {
  void test("every variant is in the public TextProps union", () => {
    for (const variant of allVariants) {
      assert.ok(textTypes.includes(`"${variant}"`), `"${variant}" must be in the TextProps union`);
    }
  });

  void test("the title variants are level-1 headings; subheading is level 2", () => {
    for (const variant of titleVariants) {
      const element = Text({ variant, children: "text" });
      assert.equal(element.props["aria-level"], 1, `${variant} must carry heading level 1`);
      assert.equal(element.props.role, "heading", `${variant} must take the heading role`);
    }
    const subheading = Text({ variant: "subheading", children: "text" });
    assert.equal(subheading.props["aria-level"], 2, "subheading must carry heading level 2");
  });

  void test("the non-title variants carry no heading level", () => {
    for (const variant of [
      "body",
      "strong",
      "hint",
      "muted",
      "error",
      "success",
      "label",
      "verse",
    ]) {
      const element = Text({ variant, children: "text" });
      assert.equal(
        element.props["aria-level"],
        undefined,
        `${variant} must carry no heading level`,
      );
    }
  });
});
