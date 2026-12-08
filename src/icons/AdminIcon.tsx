import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather shield element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const adminElements: IconElement[] = [
  { kind: "path", d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
];

/** The shield glyph: admin and administration. Rendered through the Icon base component. */
export function AdminIcon(props: IconComponentProps) {
  return <Icon elements={adminElements} {...props} />;
}
