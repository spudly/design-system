/**
 * Framework-free hold clock for PressAndHoldButton: elapsed
 * fraction, completion check, and the tracker the component
 * drives. Split from the component file so each module stays
 * under the file-length cap and the clock is unit-tested
 * directly.
 */

export const PRESS_AND_HOLD_DEFAULT_DURATION_MS = 1800;

/** Elapsed fraction of a hold, clamped to 0–1. */
export function holdProgressForElapsed(elapsedMs: number, durationMs: number): number {
  if (durationMs <= 0) return 1;
  return Math.min(1, Math.max(0, elapsedMs / durationMs));
}

/** Whether an elapsed hold has reached its duration. */
export function isHoldComplete(elapsedMs: number, durationMs: number): boolean {
  return holdProgressForElapsed(elapsedMs, durationMs) >= 1;
}

export type PressAndHoldTracker = {
  /** Starts a hold at `now`; a start while already holding is ignored (key repeats, double press-in). */
  start: (now: number) => void;
  /** Cancels the hold and resets its progress to zero. */
  cancel: () => void;
  /** The hold's progress at `now` (0 while not holding). */
  progressAt: (now: number) => number;
  /** Whether a hold is currently in flight. */
  isHolding: () => boolean;
};

/** The framework-free hold clock the component drives, unit-tested directly. */
export function createPressAndHoldTracker(durationMs: number): PressAndHoldTracker {
  let startedAt: number | null = null;
  return {
    start: (now) => {
      startedAt ??= now;
    },
    cancel: () => {
      startedAt = null;
    },
    progressAt: (now) =>
      startedAt === null ? 0 : holdProgressForElapsed(now - startedAt, durationMs),
    isHolding: () => startedAt !== null,
  };
}
