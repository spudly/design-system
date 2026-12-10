/**
 * Framework-free visual-state helpers for PressAndHoldButton
 * (#1183): which visual state a hold is in, and the status-line
 * copy for it. Split from the component file so each module
 * stays under the file-length cap and the helpers are
 * unit-tested directly, like the hold tracker
 * (pressAndHoldTracker.ts).
 */

/** How long the completed state (full bar + "Activated" status) stays visible before the widget resets. */
export const PRESS_AND_HOLD_COMPLETED_DWELL_MS = 1600;

/** The widget's visual state: at rest, a hold in flight, or the completed signal during its dwell. */
export type PressAndHoldVisualState = "resting" | "holding" | "completed";

/** The visual state for a progress fraction and completed flag. */
export function pressAndHoldVisualState(
  progress: number,
  completed: boolean,
): PressAndHoldVisualState {
  if (completed) return "completed";
  return progress > 0 ? "holding" : "resting";
}

/** The status-line copy for a visual state; the holding copy carries the rounded percent so the remaining hold reads at a glance. */
export function pressAndHoldStatusText(state: PressAndHoldVisualState, progress = 0): string {
  if (state === "completed") return "Activated";
  if (state === "holding") return `Keep holding — ${Math.round(progress * 100)}%`;
  return "Press and hold to activate";
}
