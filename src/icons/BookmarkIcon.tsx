import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather bookmark element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const bookmarkElements: IconElement[] = [
  {
    kind: "path",
    d: "M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z",
  },
];

/** The bookmark glyph: save-for-later actions (DiscoveryCard's Save tile action, #1205 review round). Rendered through the Icon base component. */
export function BookmarkIcon(props: IconComponentProps) {
  return <Icon elements={bookmarkElements} {...props} />;
}
