import { useEffect, useRef, useState } from "react";

import { Text } from "../data/Text.js";
import { ProgressBar } from "../feedback/ProgressBar.js";
import { Col } from "../layout/Col.js";

import { Button } from "./Button.js";
import type { ButtonProps } from "./Button.js";

/**
 * PressAndHoldButton (#1177 speedbump, Stephen 2026-12-10): a
 * Button augmentation for dangerous actions. An ordinary press
 * or click NEVER activates it — activation requires a sustained
 * press for `holdDurationMs` (default 1800ms). Releasing early
 * cancels and resets the progress to zero.
 *
 * Input coverage: mouse and touch go through Tamagui's press
 * responder (`onPressIn` / `onPressOut`, which React Native Web
 * also drives for keyboard focus activation); explicit
 * `onKeyDown` / `onKeyUp` handlers cover holding Space or Enter
 * on web, swallowing the key's default so the native click a
 * key release would otherwise fire can never activate the
 * button — `onPress` is deliberately a no-op here.
 *
 * Feedback (#1183 design pass): the ProgressBar under the button
 * is ALWAYS rendered — its empty track at rest is the affordance
 * that this button fills by holding rather than activating on a
 * click, and keeping it mounted means the layout never shifts
 * when a hold starts. While holding, the bar fills with the
 * elapsed fraction and exposes progressbar semantics
 * (aria-valuenow via ProgressBar). A status line under the bar
 * carries the copy transitions — "Press and hold to activate" at
 * rest, "Keep holding — N%" while holding, "Activated" on
 * completion in the success treatment — as a polite live region,
 * so the state changes are announced without the button's own
 * label (and accessible name) ever changing mid-hold. On
 * completion the bar stays full and the completed status stays
 * visible for a short dwell (PRESS_AND_HOLD_COMPLETED_DWELL_MS)
 * before resetting, so the completion signal can actually be
 * seen; releasing early cancels and resets immediately. The
 * button carries an accessibility hint naming the hold
 * requirement. The completed hold calls `onHoldComplete` exactly
 * once (a fired-guard ref makes repeat ticks, key repeats, and
 * extra release events inert).
 */

export const PRESS_AND_HOLD_DEFAULT_DURATION_MS = 1800;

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

type ButtonFormProps = Extract<ButtonProps, { href?: undefined }>;

export type PressAndHoldButtonProps = {
  /** The button's label text; also its accessible name unless `accessibilityLabel` is given. */
  children: string;
  /** Called exactly once when a hold completes. An ordinary press never calls it. */
  onHoldComplete: () => void;
  /** How long the press must be sustained, in milliseconds. Defaults to 1800. */
  holdDurationMs?: number;
  /** Disabled buttons cannot start a hold (e.g. until a confirmation gate is satisfied). */
  disabled?: boolean;
  /** The wrapped Button's variant. Defaults to "primary"; destructive confirmations pass "danger". */
  variant?: ButtonFormProps["variant"];
  /** The wrapped Button's size. */
  size?: ButtonFormProps["size"];
  /** Overrides the button's accessible name. */
  accessibilityLabel?: string;
  /** The progress bar's accessible name while holding. Defaults to "<label> hold progress". */
  progressAccessibilityLabel?: string;
  /** Story/test capture seed: the hold progress (0–1) the widget first renders with. Interactive use leaves it unset. */
  initialProgress?: number;
  /** Story/test capture seed: render the completed state (full bar, "Activated" status) first. Interactive use leaves it unset. */
  initialCompleted?: boolean;
};

const HOLD_TICK_MS = 50;

function isActivationKey(key: string): boolean {
  return key === " " || key === "Enter";
}

export function PressAndHoldButton({
  children,
  onHoldComplete,
  holdDurationMs = PRESS_AND_HOLD_DEFAULT_DURATION_MS,
  disabled = false,
  variant = "primary",
  size,
  accessibilityLabel,
  progressAccessibilityLabel,
  initialProgress,
  initialCompleted = false,
}: PressAndHoldButtonProps) {
  const [progress, setProgress] = useState(initialCompleted ? 1 : (initialProgress ?? 0));
  const [completed, setCompleted] = useState(initialCompleted);
  const trackerRef = useRef<PressAndHoldTracker | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dwellRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firedRef = useRef(false);
  const completeRef = useRef(onHoldComplete);
  completeRef.current = onHoldComplete;

  const tracker = () => {
    trackerRef.current ??= createPressAndHoldTracker(holdDurationMs);
    return trackerRef.current;
  };

  const stopTimer = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const stopDwell = () => {
    if (dwellRef.current !== null) {
      clearTimeout(dwellRef.current);
      dwellRef.current = null;
    }
  };

  const cancelHold = () => {
    stopTimer();
    stopDwell();
    tracker().cancel();
    setProgress(0);
    setCompleted(false);
    // The release that ends a completed hold re-arms the button
    // for a future hold; the fired guard only spans one hold.
    firedRef.current = false;
  };

  const completeHold = () => {
    if (firedRef.current) return;
    firedRef.current = true;
    stopTimer();
    tracker().cancel();
    // The completed signal dwells at full progress so it can be
    // seen; the fired guard stays set until the release (or the
    // dwell's reset followed by a release) re-arms the button.
    setProgress(1);
    setCompleted(true);
    completeRef.current();
    stopDwell();
    dwellRef.current = setTimeout(() => {
      dwellRef.current = null;
      setProgress(0);
      setCompleted(false);
    }, PRESS_AND_HOLD_COMPLETED_DWELL_MS);
  };

  const startHold = () => {
    if (disabled || firedRef.current || tracker().isHolding()) return;
    tracker().start(Date.now());
    stopTimer();
    timerRef.current = setInterval(() => {
      const next = tracker().progressAt(Date.now());
      setProgress(next);
      if (next >= 1) {
        completeHold();
      }
    }, HOLD_TICK_MS);
  };

  // A hold cannot outlive the component or survive the button
  // becoming disabled mid-hold.
  useEffect(
    () => () => {
      if (timerRef.current !== null) clearInterval(timerRef.current);
      if (dwellRef.current !== null) clearTimeout(dwellRef.current);
    },
    [],
  );
  useEffect(() => {
    if (disabled) cancelHold();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cancelHold is stable in effect; only the disabled transition matters.
  }, [disabled]);

  const visualState = pressAndHoldVisualState(progress, completed);

  return (
    <Col gap="s">
      <Button
        variant={variant}
        {...(size ? { size } : {})}
        disabled={disabled}
        {...(accessibilityLabel ? { accessibilityLabel } : {})}
        accessibilityHint="Press and hold until the progress completes to activate."
        onPress={() => {
          /* An ordinary press/click never activates a hold button. */
        }}
        onPressIn={startHold}
        onPressOut={cancelHold}
        onKeyDown={(event) => {
          if (!isActivationKey(event.key)) return;
          event.preventDefault();
          if (!event.repeat) startHold();
        }}
        onKeyUp={(event) => {
          if (!isActivationKey(event.key)) return;
          event.preventDefault();
          cancelHold();
        }}
      >
        {children}
      </Button>
      <ProgressBar
        value={Math.round(progress * 100)}
        accessibilityLabel={progressAccessibilityLabel ?? `${children} hold progress`}
      />
      <Text
        variant={visualState === "completed" ? "success" : "hint"}
        accessibilityLiveRegion="polite"
      >
        {pressAndHoldStatusText(visualState, progress)}
      </Text>
    </Col>
  );
}
