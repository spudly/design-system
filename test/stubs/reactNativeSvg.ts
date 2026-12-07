/**
 * Stand-in for react-native-svg, substituted by the test
 * harness (see ../registerSvgStub.ts) when the contract tests run
 * in plain Node.
 *
 * The real package's dependency chain reaches react-native's
 * Flow-typed entry, which plain Node cannot parse — so any test
 * that imports the built package (whose module graph includes the
 * icons module since AccordionSection renders CollapsibleIcon,
 * #250) would fail at import time.
 *
 * Each SVG element renders as its plain host element (`<svg>`,
 * `<path>`, `<text>`, …) with the props and children it was given,
 * so SSR markup assertions see what the real package's web build
 * renders — most importantly the text inside an SVG `<text>`: the
 * outlined RatingStars glyph is an SVG ★ with a stroke (#1087),
 * and the RecipeDetailPage #1067 tests count ★ in the rendered
 * HTML. The earlier inert stub (every element rendering nothing)
 * hid those stars entirely and the counts read 0. No SVG geometry
 * or layout is simulated — the tests assert markup, never pixels.
 */
import { createElement, type ReactNode } from "react";

type SvgStubProps = Record<string, unknown> & { children?: ReactNode };

function makeSvgElement(tag: string) {
  return function SvgStubElement(props: SvgStubProps) {
    const { children, ...rest } = props ?? {};
    return createElement(tag, rest, children);
  };
}

export const Svg = makeSvgElement("svg");
export const Circle = makeSvgElement("circle");
export const Line = makeSvgElement("line");
export const Path = makeSvgElement("path");
export const Polygon = makeSvgElement("polygon");
export const Polyline = makeSvgElement("polyline");
export const Rect = makeSvgElement("rect");
export const Text = makeSvgElement("text");
