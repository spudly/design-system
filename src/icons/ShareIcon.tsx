import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather share element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 *
 * This is Feather's `share` glyph (tray with an arrow rising out of
 * it), NOT `share-2` (three connected dots): the approved
 * recipe-detail visual direction's slim bar shows the tray-and-arrow
 * share glyph, and Stephen's 2026-12-10 production confirmation on
 * #974 flagged the share-2 dots as an iconography mismatch. The
 * glyph change applies to every share action — one share glyph for
 * the whole system.
 */
const shareElements: IconElement[] = [
  { kind: "path", d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" },
  { kind: "polyline", points: "16 6 12 2 8 6" },
  { kind: "line", x1: "12", y1: "2", x2: "12", y2: "15" },
];

/** The share glyph (tray-and-arrow): share actions (spudly/design-system#187; glyph corrected to the direction's form in #974). Rendered through the Icon base component. */
export function ShareIcon(props: IconComponentProps) {
  return <Icon elements={shareElements} {...props} />;
}
