/* eslint-disable max-lines -- single cohesive carousel (rotation, pause, swipe, and navigation in one definition); splitting it would scatter one widget across files (#902 T4) */
import { useEffect, useRef, useState } from "react";
import type { FC } from "react";

import { tokens } from "../../tokens/tokens.js";
import { groupRoleProps, platformAccessibilityProps } from "../../widgets/accessibility.js";
import { Button } from "../../widgets/actions/Button.js";
import { Text } from "../../widgets/data/Text.js";
import { Card } from "../../widgets/layout/Card.js";
import { Col } from "../../widgets/layout/Col.js";
import { Row } from "../../widgets/layout/Row.js";

import type { UnifiedLandingPageFeatureExample } from "./UnifiedLandingPageTypes.js";

export type UnifiedLandingPageExamplesCarouselProps = {
  /** The carousel's accessible name: it labels the carousel
   * region and composes the previous/next controls' names
   * ("Previous example: <label>"). The showcase passes its
   * examples title, or the feature title when it has none. */
  label: string;
  /** The examples to show, one slide per example in array
   * order; the carousel auto-rotates through them and the
   * first is the initially shown slide. */
  examples: UnifiedLandingPageFeatureExample[];
};

const AUTO_ADVANCE_MS = 6000;
const SWIPE_THRESHOLD_PX = 40;

function webPrefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(webPrefersReducedMotion);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      setReduced(query.matches);
    };
    onChange();
    query.addEventListener("change", onChange);
    return () => {
      query.removeEventListener("change", onChange);
    };
  }, []);
  return reduced;
}

/**
 * The example carousel inside one UnifiedLandingPage showcase:
 * one slide per example, auto-rotating on a steady interval
 * unless the user prefers reduced motion. Rotation pauses
 * while the user is interacting (hover, focus within, pointer
 * down / drag) and resumes when the interaction ends. Manual
 * navigation: swipe/drag on the slide, the Previous/Next
 * buttons, and the dots (StepDots' disc treatment, pressable).
 * Internal to the pages layer — never exported from the
 * package root.
 */
export const UnifiedLandingPageExamplesCarousel: FC<UnifiedLandingPageExamplesCarouselProps> = ({
  label,
  examples,
}) => {
  const [index, setIndex] = useState(0);
  const [interacting, setInteracting] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const dragStartX = useRef<number | null>(null);
  const count = examples.length;
  const active = examples[Math.min(index, Math.max(count - 1, 0))] ?? examples[0];

  useEffect(() => {
    if (count < 2 || interacting || reducedMotion) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => {
      clearInterval(timer);
    };
  }, [count, interacting, reducedMotion, index]);

  if (!active || count === 0) return null;
  const activeIndex = examples.indexOf(active);
  const goTo = (next: number) => {
    setIndex(((next % count) + count) % count);
  };
  const settleDrag = (endX: number | null) => {
    const startX = dragStartX.current;
    dragStartX.current = null;
    setInteracting(false);
    if (startX === null || endX === null) return;
    const delta = endX - startX;
    if (delta <= -SWIPE_THRESHOLD_PX) goTo(activeIndex + 1);
    else if (delta >= SWIPE_THRESHOLD_PX) goTo(activeIndex - 1);
  };
  const pause = () => {
    setInteracting(true);
  };
  const resume = () => {
    setInteracting(false);
  };

  return (
    <Col
      gap="m"
      {...groupRoleProps}
      {...platformAccessibilityProps({ accessibilityLabel: label })}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
    >
      <Col
        onResponderGrant={(event: { nativeEvent?: { pageX?: number } }) => {
          pause();
          const pageX = event.nativeEvent?.pageX;
          dragStartX.current = typeof pageX === "number" ? pageX : null;
        }}
        onResponderRelease={(event: { nativeEvent?: { pageX?: number } }) => {
          const pageX = event.nativeEvent?.pageX;
          settleDrag(typeof pageX === "number" ? pageX : null);
        }}
      >
        <Card variant="muted">
          <Text variant="label">{active.label}</Text>
          <Text>{active.prompt}</Text>
          {active.result ? <Text color="$textMuted">{active.result}</Text> : null}
        </Card>
      </Col>
      {count > 1 ? (
        <Row middle between gap="m">
          <Button
            ghost
            onPress={() => {
              goTo(activeIndex - 1);
            }}
            accessibilityLabel={`Previous example: ${label}`}
          >
            Previous
          </Button>
          <Row gap="s" middle>
            {examples.map((example, dotIndex) => (
              <Row
                key={example.label}
                width={tokens.spacing[2]}
                height={tokens.spacing[2]}
                borderRadius={tokens.radii.full}
                backgroundColor={dotIndex === activeIndex ? "$primary" : tokens.colors.gray.gray4}
                onPress={() => {
                  goTo(dotIndex);
                }}
                tabIndex={0}
                onKeyDown={(event: { key: string; preventDefault: () => void }) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    goTo(dotIndex);
                  }
                }}
                {...platformAccessibilityProps({
                  accessibilityRole: "button",
                  accessibilityLabel: `Show example ${dotIndex + 1} of ${count}: ${example.label}`,
                  accessibilityState: { selected: dotIndex === activeIndex },
                })}
              />
            ))}
          </Row>
          <Button
            ghost
            onPress={() => {
              goTo(activeIndex + 1);
            }}
            accessibilityLabel={`Next example: ${label}`}
          >
            Next
          </Button>
        </Row>
      ) : null}
      <Text color="$textMuted">{`Example ${activeIndex + 1} of ${count}`}</Text>
    </Col>
  );
};
