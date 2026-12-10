import { useEffect, useRef, useState } from "react";
import { View } from "tamagui";

import { platformAccessibilityProps } from "../accessibility.js";
import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";

import { Button } from "./Button.js";
import type { ButtonProps } from "./Button.js";
import {
  createPressAndHoldTracker,
  PRESS_AND_HOLD_DEFAULT_DURATION_MS,
  type PressAndHoldTracker,
} from "./pressAndHoldTracker.js";
import {
  pressAndHoldStatusText,
  pressAndHoldVisualState,
  PRESS_AND_HOLD_COMPLETED_DWELL_MS,
} from "./pressAndHoldVisualState.js";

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
 * Feedback (#1183 design pass; in-button fill per the
 * review of PR #1184): the button ITSELF is the
 * progress bar — a slight dark overlay behind the label fills
 * the button from the left with the elapsed fraction while
 * holding, so the fill and the control are one surface and the
 * layout never shifts when a hold starts. The fill carries
 * progressbar semantics (aria-valuenow via the shared
 * translator). At rest the fill sits at zero width; the status
 * line under the button carries the copy transitions — "Press
 * and hold to activate" at rest, "Keep holding — N%" while
 * holding, "Activated" on completion in the success treatment —
 * as a polite live region, so the state changes are announced
 * without the button's own label (and accessible name) ever
 * changing mid-hold. On completion the fill stays full and the
 * completed status stays visible for a short dwell
 * (PRESS_AND_HOLD_COMPLETED_DWELL_MS) before resetting, so the
 * completion signal can actually be seen; releasing early
 * cancels and resets immediately. The button carries an
 * accessibility hint naming the hold requirement. The completed
 * hold calls `onHoldComplete` exactly once (a fired-guard ref
 * makes repeat ticks, key repeats, and extra release events
 * inert).
 */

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
  /** The in-button progress fill's accessible name while holding. Defaults to "<label> hold progress". */
  progressAccessibilityLabel?: string;
  /** Story/test capture seed: the hold progress (0–1) the widget first renders with. Interactive use leaves it unset. */
  initialProgress?: number;
  /** Story/test capture seed: render the completed state (full fill, "Activated" status) first. Interactive use leaves it unset. */
  initialCompleted?: boolean;
};

const HOLD_TICK_MS = 50;

const isActivationKey = (key: string): boolean => key === " " || key === "Enter";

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

  const tracker = () => (trackerRef.current ??= createPressAndHoldTracker(holdDurationMs));

  const stopTimer = () => {
    if (timerRef.current !== null) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const stopDwell = () => {
    if (dwellRef.current !== null) clearTimeout(dwellRef.current);
    dwellRef.current = null;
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
      if (next >= 1) completeHold();
    }, HOLD_TICK_MS);
  };

  // A hold cannot outlive the component or survive the button
  // becoming disabled mid-hold.
  useEffect(() => {
    if (disabled) cancelHold();
    return () => {
      if (timerRef.current !== null) clearInterval(timerRef.current);
      if (dwellRef.current !== null) clearTimeout(dwellRef.current);
    };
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
        position="relative"
        overflow="hidden"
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
        {/* The fill is a child of the button frame so it clips to
            the frame's rounded corners (overflow hidden above) and
            sits behind the label, which Button renders after it. A
            fixed dark shade at low opacity darkens whatever variant
            fill it covers, so the filled fraction reads on every
            variant the way the reference shows — the covered
            portion darker than the remainder. */}
        <View
          position="absolute"
          top={0}
          left={0}
          bottom={0}
          width={`${Math.round(progress * 100)}%`}
          backgroundColor="rgba(0, 0, 0, 0.22)"
          pointerEvents="none"
          {...platformAccessibilityProps({
            accessibilityLabel: progressAccessibilityLabel ?? `${children} hold progress`,
            accessibilityRole: "progressbar",
            accessibilityValue: { min: 0, max: 100, now: Math.round(progress * 100) },
          })}
        />
        {children}
      </Button>
      {/* Completed ink is the theme's $successText role, not the
          Text success variant's fixed success8 step: success8 is
          ~2.2:1 on the dark background (barely legible in the
          dark Completed capture), while $successText is the
          dark-aware role — success8 on light, the lightened
          success4 step in dark themes (~8.8:1) — following the
          $errorText / $link precedent. Scoped to this status
          line; the shared success variant is unchanged. */}
      <Text
        variant={visualState === "completed" ? "success" : "hint"}
        {...(visualState === "completed" ? { color: "$successText" } : {})}
        accessibilityLiveRegion="polite"
      >
        {pressAndHoldStatusText(visualState, progress)}
      </Text>
    </Col>
  );
}
