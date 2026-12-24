/* eslint-disable max-lines -- single cohesive form component (props, styles, render in one definition); splitting it would scatter one component across files (#902 T4) */
import { useState } from "react";
import { TextArea as TamaguiTextArea, styled } from "tamagui";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { Text } from "../data/Text.js";
import { useVoice } from "../../voice/Voice.js";

import { StarRatingInput } from "./StarRatingInput.js";

const NotesArea = styled(TamaguiTextArea, {
  name: "RatingFormNotesArea",

  borderRadius: "$radiusXl",
  paddingHorizontal: tokens.spacing[4],
  paddingVertical: tokens.spacing[3],
  fontSize: tokens.typography.fontSize.md,
});

type RatingFormValues = {
  rating: 1 | 2 | 3 | 4 | 5 | null;
  notes: string | null;
};

export type RatingFormProps = {
  /** Called with the form's view-model — the chosen rating (null when no stars were picked) and the trimmed notes (null when empty) — when Save is pressed. */
  onSubmit: (values: RatingFormValues) => void;
  /** Called when the secondary (skip) action is pressed; it stays live while a submit is pending. */
  onSkip: () => void;
  /** Marks a submit in flight: the Save action disables at half opacity while it is set. */
  isPending: boolean;
  /** `light` (the default) renders the form's standard chrome on light surfaces; `dark` re-tints its fills for a dark overlay surface. */
  variant?: "dark" | "light";
  /** Defaults to the voice object's ratingForm secondaryLabel (#539). */
  secondaryLabel?: string | undefined;
  /** Defaults to the voice object's ratingForm title (#539). */
  title?: string | undefined;
  /** Defaults to the voice object's ratingForm notesPlaceholder (#539). */
  notesPlaceholder?: string | undefined;
};

/**
 * The dark variant's 10%-surface tint layer, shared by the form
 * shell, the notes field, and the secondary action (#587 phase 2:
 * the overlay was copy-pasted at all three sites).
 */
function DarkTintOverlay() {
  return (
    <Col
      position="absolute"
      pointerEvents="none"
      // The edge insets ride the style channel: Col's subset
      // omits the position-inset props.
      style={{ top: 0, left: 0, right: 0, bottom: 0 }}
      borderRadius="$radiusXl"
      backgroundColor="$surface"
      opacity={0.1}
    />
  );
}

/**
 * RatingForm (#176 — generalized from the cook-log form that
 * shipped as CookLogForm under #126, B3c contract proposals,
 * option A): a generic star-rating plus free-text notes form.
 * Nothing about it is specific to any one app or domain: the
 * heading and the notes placeholder are props (whose defaults
 * come from the voice object, #539), and the submit view-model carries a plain
 * `rating`, so any "rate this and leave a note" surface can
 * use it — a cook log, a session review, a purchase rating.
 *
 * The rating and notes are internal view state (uncontrolled):
 * only the submit view-model crosses the boundary —
 * `onSubmit({ rating, notes })` with the notes trimmed and
 * empty notes crossing as null. The rating is optional:
 * submitting with no stars sends `rating: null`. Pressing
 * the current star clears the rating (toggle-off, owned by
 * the form that holds the state). `isPending` disables Save
 * (at half opacity); the secondary action stays live. The
 * stars render through the DS StarRatingInput as-is, in its
 * default colors.
 *
 * Variants: `light` (default chrome on light surfaces — the
 * gray ramp positionally: gray-50 -> step 1 card fill,
 * gray-200 -> step 3 borders, gray-300 -> step 4 field border,
 * gray-700 -> step 8 secondary label, gray-900 -> step 10
 * text; the notes field fills with the theme's surface) and
 * `dark`, which sits on a dark overlay surface: its
 * fills are the theme's $surface at 10% composed as layered
 * opacity (the MealCookingModePage precedent) instead of one
 * app theme's hex-alpha suffixes, so the form stays
 * theme-correct, and its text is the surface itself. The
 * dark placeholder uses the gray ramp's muted step — white
 * at 50% has no token. The notes field keeps variant-driven
 * chrome (the VersionPicker precedent), and the two action
 * halves are pressable stacks so they share identical chrome;
 * the save half is the semantic primary with its onPrimary
 * label.
 */
export function RatingForm({
  onSubmit,
  onSkip,
  isPending,
  variant = "dark",
  secondaryLabel: secondaryLabelProp,
  title: titleProp,
  notesPlaceholder: notesPlaceholderProp,
}: RatingFormProps) {
  const voice = useVoice();
  const secondaryLabel = secondaryLabelProp ?? voice.ratingForm.secondaryLabel;
  const title = titleProp ?? voice.ratingForm.title;
  const notesPlaceholder = notesPlaceholderProp ?? voice.ratingForm.notesPlaceholder;
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5 | null>(null);
  const [notes, setNotes] = useState("");
  const isLight = variant === "light";

  const handleRatingChange = (star: number) => {
    setRating((current) => (current === star ? null : (star as 1 | 2 | 3 | 4 | 5)));
  };

  const handleSubmit = () => {
    onSubmit({ rating, notes: notes.trim() || null });
  };

  return (
    <Col
      borderRadius="$radiusXl"
      width="100%"
      backgroundColor={isLight ? tokens.colors.gray.gray1 : undefined}
      borderWidth={isLight ? 1 : undefined}
      borderColor={isLight ? tokens.colors.gray.gray3 : undefined}
    >
      {isLight ? null : <DarkTintOverlay />}
      <Col p="xl" gap="l">
        <Text
          fontSize={tokens.typography.fontSize.xl}
          fontWeight={tokens.typography.fontWeight.semibold}
          color={isLight ? tokens.colors.gray.gray10 : "$surface"}
        >
          {title}
        </Text>
        <Col center>
          <StarRatingInput value={rating ?? 0} onChange={handleRatingChange} />
        </Col>
        <Col>
          {isLight ? null : <DarkTintOverlay />}
          <NotesArea
            multiline
            value={notes}
            onChangeText={setNotes}
            placeholder={notesPlaceholder}
            placeholderTextColor={tokens.colors.gray.gray5}
            backgroundColor={isLight ? "$surface" : "transparent"}
            borderWidth={isLight ? 1 : 0}
            borderColor={isLight ? tokens.colors.gray.gray4 : undefined}
            color={isLight ? tokens.colors.gray.gray10 : "$surface"}
          />
        </Col>
        <Row gap="m">
          <Col
            grow
            shrink
            center
            borderRadius="$radiusXl"
            py="m"
            backgroundColor={isLight ? "$surface" : undefined}
            borderWidth={isLight ? 1 : undefined}
            borderColor={isLight ? tokens.colors.gray.gray3 : undefined}
            {...platformAccessibilityProps({
              accessibilityRole: "button",
              accessibilityLabel: secondaryLabel,
            })}
            onPress={onSkip}
            cursor="pointer"
          >
            {isLight ? null : <DarkTintOverlay />}
            <Text
              fontSize={tokens.typography.fontSize.md}
              color={isLight ? tokens.colors.gray.gray8 : "$surface"}
            >
              {secondaryLabel}
            </Text>
          </Col>
          <Col
            grow
            shrink
            center
            borderRadius="$radiusXl"
            py="m"
            backgroundColor="$primary"
            opacity={isPending ? 0.5 : 1}
            {...platformAccessibilityProps({
              accessibilityRole: "button",
              accessibilityLabel: voice.ratingForm.saveLabel,
              accessibilityState: { disabled: isPending },
            })}
            onPress={isPending ? undefined : handleSubmit}
            cursor="pointer"
          >
            <Text
              fontSize={tokens.typography.fontSize.md}
              fontWeight={tokens.typography.fontWeight.semibold}
              color="$onPrimary"
            >
              {voice.ratingForm.saveLabel}
            </Text>
          </Col>
        </Row>
      </Col>
    </Col>
  );
}
