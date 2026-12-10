import { useEffect, useRef, useState } from "react";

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
 * Feedback: while holding, a ProgressBar under the button fills
 * with the elapsed fraction and exposes progressbar semantics
 * (aria-valuenow via ProgressBar); the button carries an
 * accessibility hint naming the hold requirement. The completed
 * hold calls `onHoldComplete` exactly once (a fired-guard ref
 * makes repeat ticks, key repeats, and extra release events
 * inert).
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
}: PressAndHoldButtonProps) {
  const [progress, setProgress] = useState(0);
  const trackerRef = useRef<PressAndHoldTracker | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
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

  const cancelHold = () => {
    stopTimer();
    tracker().cancel();
    setProgress(0);
    // The release that ends a completed hold re-arms the button
    // for a future hold; the fired guard only spans one hold.
    firedRef.current = false;
  };

  const completeHold = () => {
    if (firedRef.current) return;
    firedRef.current = true;
    stopTimer();
    tracker().cancel();
    setProgress(0);
    completeRef.current();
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
  useEffect(() => stopTimer, []);
  useEffect(() => {
    if (disabled) cancelHold();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cancelHold is stable in effect; only the disabled transition matters.
  }, [disabled]);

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
      {progress > 0 ? (
        <ProgressBar
          value={Math.round(progress * 100)}
          accessibilityLabel={progressAccessibilityLabel ?? `${children} hold progress`}
        />
      ) : null}
    </Col>
  );
}
