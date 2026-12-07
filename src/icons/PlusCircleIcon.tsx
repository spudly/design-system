import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather plus-circle element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const plusCircleElements: IconElement[] = [
  { kind: "circle", cx: "12", cy: "12", r: "10" },
  { kind: "line", x1: "12", y1: "8", x2: "12", y2: "16" },
  { kind: "line", x1: "8", y1: "12", x2: "16", y2: "12" },
];

/** The plus-in-circle glyph: the increase half of the circled stepper treatment (NumberStepper's circled form, #1067 review round). Rendered through the Icon base component. */
export function PlusCircleIcon(props: IconComponentProps) {
  return <Icon elements={plusCircleElements} {...props} />;
}
