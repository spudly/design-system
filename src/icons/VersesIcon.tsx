import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather book element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 * (Book-open is already RecipesIcon's glyph, so verses takes the
 * closed book.)
 */
const versesElements: IconElement[] = [
  { kind: "path", d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20" },
  { kind: "path", d: "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" },
];

/** The closed-book glyph: verses and scripture sections (#1181). Rendered through the Icon base component. */
export function VersesIcon(props: IconComponentProps) {
  return <Icon elements={versesElements} {...props} />;
}
