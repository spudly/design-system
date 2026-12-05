/* eslint-disable test-colocation/exact-base-name -- this file is the alphabetically first source in src/icons, so the test-colocation rule's companion scan reports the icons aggregate gallery story and the icons.test.ts whole-set contract test against it; the story is a deliberate multi-module showcase carrying its own reasoned disable in Icons.stories.tsx, and the test is a deliberate whole-set test carrying its own reasoned disable in its header */
import { Icon, type IconComponentProps, type IconElement } from "./Icon.js";

/**
 * The official Feather plus element data (feathericons/feather,
 * MIT licensed) — copied from the Feather SVG source, not redrawn.
 */
const addElements: IconElement[] = [
  { kind: "line", x1: "12", y1: "5", x2: "12", y2: "19" },
  { kind: "line", x1: "5", y1: "12", x2: "19", y2: "12" },
];

/** The plus glyph: add and create actions. Rendered through the Icon base component. */
export function AddIcon(props: IconComponentProps) {
  return <Icon elements={addElements} {...props} />;
}
