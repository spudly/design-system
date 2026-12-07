import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather log-out element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const signOutElements: IconElement[] = [
  { kind: "path", d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" },
  { kind: "polyline", points: "16 17 21 12 16 7" },
  { kind: "line", x1: "21", y1: "12", x2: "3", y2: "12" },
];

/** The log-out glyph: sign-out actions (the AppTopBar header action, #1066 review round). Rendered through the Icon base component. */
export function SignOutIcon(props: IconComponentProps) {
  return <Icon elements={signOutElements} {...props} />;
}
