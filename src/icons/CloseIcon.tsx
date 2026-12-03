import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather x element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const closeElements: IconElement[] = [
  { kind: "line", x1: "18", y1: "6", x2: "6", y2: "18" },
  { kind: "line", x1: "6", y1: "6", x2: "18", y2: "18" },
];

/** The close glyph: clear / dismiss affordances (SearchField's clear control, #973). Rendered through the Icon base component. */
export function CloseIcon(props: IconComponentProps) {
  return <Icon elements={closeElements} {...props} />;
}
