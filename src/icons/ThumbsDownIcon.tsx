import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather thumbs-down element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const thumbsDownElements: IconElement[] = [
  {
    kind: "path",
    d: "M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17",
  },
];

/** The thumbs-down glyph: not-interested actions (DiscoveryCard's Not interested tile action, #1205 review round). Rendered through the Icon base component. */
export function ThumbsDownIcon(props: IconComponentProps) {
  return <Icon elements={thumbsDownElements} {...props} />;
}
