import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather trash-2 element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const trashElements: IconElement[] = [
  { kind: "polyline", points: "3 6 5 6 21 6" },
  {
    kind: "path",
    d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  },
  { kind: "line", x1: "10", y1: "11", x2: "10", y2: "17" },
  { kind: "line", x1: "14", y1: "11", x2: "14", y2: "17" },
];

/** The trash glyph: hide / remove actions (DiscoveryCard's hide tile action, #1205 review round). Rendered through the Icon base component. */
export function TrashIcon(props: IconComponentProps) {
  return <Icon elements={trashElements} {...props} />;
}
