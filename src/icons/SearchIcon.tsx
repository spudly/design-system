import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather search element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const searchElements: IconElement[] = [
  { kind: "circle", cx: "11", cy: "11", r: "8" },
  { kind: "line", x1: "21", y1: "21", x2: "16.65", y2: "16.65" },
];

/** The search glyph: search fields and the collapsed header search trigger (#1066). Rendered through the Icon base component. */
export function SearchIcon(props: IconComponentProps) {
  return <Icon elements={searchElements} {...props} />;
}
