import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather heart element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const favoriteElements: IconElement[] = [
  {
    kind: "path",
    d: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
  },
];

/** The heart glyph: favorite actions (the AppShellPage contextual header, #974). Rendered through the Icon base component. */
export function FavoriteIcon(props: IconComponentProps) {
  return <Icon elements={favoriteElements} {...props} />;
}
