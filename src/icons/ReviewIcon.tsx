import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather repeat element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const reviewElements: IconElement[] = [
  { kind: "polyline", points: "17 1 21 5 17 9" },
  { kind: "path", d: "M3 11V9a4 4 0 0 1 4-4h14" },
  { kind: "polyline", points: "7 23 3 19 7 15" },
  { kind: "path", d: "M21 13v2a4 4 0 0 1-4 4H3" },
];

/** The repeat glyph: review / spaced-repetition sections (#1181). Rendered through the Icon base component. */
export function ReviewIcon(props: IconComponentProps) {
  return <Icon elements={reviewElements} {...props} />;
}
