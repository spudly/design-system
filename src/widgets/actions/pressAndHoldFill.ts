import { platformAccessibilityProps } from "../accessibility.js";

/**
 * Props for PressAndHoldButton's in-button progress fill
 * (#1184 fix round 2): the button itself is the progress bar,
 * so the fill is an absolutely positioned shade behind the
 * label, covering the elapsed fraction of the button's width
 * from the left and clipped by the frame's rounded corners
 * (the button renders overflow hidden). A fixed dark shade at
 * low opacity darkens whatever variant fill it covers, so the
 * filled fraction reads on every variant — the covered portion
 * darker than the remainder. The fill carries the progressbar
 * semantics (shared translator, so web gets ARIA and native
 * the RN props). Split from the component file so each module
 * stays under the file-length cap and the props are
 * unit-tested directly, like the hold tracker and visual-state
 * helpers.
 */
export function pressAndHoldFillProps(progress: number, accessibilityLabel: string) {
  const percent = Math.round(progress * 100);
  return {
    position: "absolute" as const,
    top: 0,
    left: 0,
    bottom: 0,
    width: `${percent}%`,
    backgroundColor: "rgba(0, 0, 0, 0.22)",
    pointerEvents: "none" as const,
    ...platformAccessibilityProps({
      accessibilityLabel,
      accessibilityRole: "progressbar",
      accessibilityValue: { min: 0, max: 100, now: percent },
    }),
  };
}
