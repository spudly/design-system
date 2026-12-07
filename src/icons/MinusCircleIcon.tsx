import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather minus-circle element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const minusCircleElements: IconElement[] = [
  { kind: "circle", cx: "12", cy: "12", r: "10" },
  { kind: "line", x1: "8", y1: "12", x2: "16", y2: "12" },
];

/** The minus-in-circle glyph: the decrease half of the circled stepper treatment (NumberStepper's circled form, #1067 review round). Rendered through the Icon base component. */
export function MinusCircleIcon(props: IconComponentProps) {
  return <Icon elements={minusCircleElements} {...props} />;
}
