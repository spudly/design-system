/* eslint-disable max-lines -- single cohesive view component (props, styles, render in one definition); splitting it would scatter one component across files (#902 T4) */
import { LoadingScope, useLoadingScope } from "../../contexts/LoadingScope.js";
import { Row } from "../../widgets/layout/Row.js";
import { Col } from "../../widgets/layout/Col.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { BoxSkeleton } from "../../widgets/feedback/BoxSkeleton.js";
import { Button } from "../../widgets/actions/Button.js";
import { Center } from "../../widgets/layout/Center.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Text } from "../../widgets/data/Text.js";
import { TextLink } from "../../widgets/actions/TextLink.js";
import { SIZABLE_TEXT_LINE_BOX, TextSkeleton } from "../../widgets/feedback/TextSkeleton.js";
import { CheckboxField } from "../../widgets/form/CheckboxField.js";
import { useVoice } from "../../voice/index.js";

export type FeedbackPreferenceViewProps = {
  /** Section heading. Defaults to the voice object's feedbackPreferenceView title (#539). */
  title?: string;
  /** Label for the feedback-shortcut checkbox. Defaults to the voice object's feedbackPreferenceView shortcut label. */
  shortcutLabel?: string;
  /** Description under the shortcut checkbox, explaining what the shortcut does. Defaults to the voice object's feedbackPreferenceView shortcut description. */
  shortcutDescription?: string;
  /** Whether the feedback shortcut is currently enabled (controlled checkbox state). */
  shortcutEnabled: boolean;
  /** Called with the next checked state when the shortcut checkbox is toggled. */
  onShortcutEnabledChange: (enabled: boolean) => void;
  /** The shortcut is unavailable (analytics not configured): the checkbox disables. */
  shortcutUnavailable?: boolean;
  /** Hint shown when the shortcut is unavailable (e.g. analytics not configured); null/absent shows no hint. */
  unavailableHint?: string | null;
  /** The current consent state; null = not set. Display state — the host owns the consent record.
   * Optional (#890): when no consent props are supplied at all, no consent UI
   * renders — a host with no analytics-consent state (the app) passes none. */
  consent?: boolean | null;
  /** Display-ready status line ("Analytics consent: Accepted"). */
  consentStatusText?: string | null;
  /** The in-section consent prompt is open (a feature asked for consent). */
  consentPromptOpen?: boolean;
  /** The in-section consent prompt's text, shown while the prompt is open. Defaults to the voice object's feedbackPreferenceView consent prompt text. */
  consentPromptText?: string;
  /** Called when the user accepts analytics consent, from the prompt or the standing consent actions; omit it (with the other consent props) to render no consent UI. */
  onAcceptConsent?: () => void;
  /** Called when the user declines analytics consent; omit it (with the other consent props) to render no consent UI. */
  onDeclineConsent?: () => void;
  /** Withdraw renders only when provided (the host passes it while a choice is recorded). */
  onWithdrawConsent?: () => void;
  /** Short text for the consent prompt's accept action. Defaults to the voice object's feedbackPreferenceView accept label. */
  acceptLabel?: string;
  /** Short text for the consent prompt's decline action. Defaults to the voice object's feedbackPreferenceView decline label. */
  declineLabel?: string;
  /** Long labels for the out-of-prompt consent actions (#890), distinct from
   * the prompt's short acceptLabel/declineLabel pair. Each falls back to its
   * short label when not supplied, so existing consumers render unchanged. */
  acceptLongLabel?: string;
  /** Long text for the out-of-prompt decline action, for contexts where the short `declineLabel` is ambiguous; falls back to `declineLabel` when not supplied. */
  declineLongLabel?: string;
  /** Text for the withdraw-consent action, rendered while a consent choice is recorded. Defaults to the voice object's feedbackPreferenceView withdraw label. */
  withdrawLabel?: string;
  /** The privacy-choices sentence: text before the link, then the link itself. */
  choicesHintBefore?: string;
  /** Text of the privacy-choices link at the end of the choices sentence. Defaults to the voice object's feedbackPreferenceView choices link label. */
  choicesLinkLabel?: string;
  /** The privacy-choices destination (#248: an href, not a callback). */
  choicesHref?: string;
  /** A preference/consent failure message, rendered as an error alert in the section; null/absent shows no alert. */
  error?: string | null;
  /** Loading state (#278): the section title skeletonizes
   * through the SectionCard, and the body renders a skeleton
   * branch mirroring the layout — a checkbox row (a 24x24 box
   * bone centered in the field's 44px touch-target slot, with
   * label and description text skeletons), one consent-status
   * text skeleton, and the non-prompt action row with the
   * Accept/Decline ghost Buttons kept inside the loading
   * scope so they render as text bones. No real consent text
   * or values show, and the error is hidden. An enclosing
   * composite's LoadingScope can also put the view into this
   * state without prop-drilling. */
  loading?: boolean;
};

/**
 * FeedbackPreferenceView (#438 Part 3): the profile feedback /
 * analytics-consent preference section as a view — the
 * feedback-shortcut checkbox with the consent status, the
 * in-section consent prompt, and the consent actions nested
 * in its children slot, on a SectionCard — composed from the
 * shared widgets and views so hosts no longer import
 * SectionCard / Text / TextLink / Button to build the section
 * themselves (the eciperay audit's coverage disposition for
 * those specifiers).
 *
 * The consent state machine stays with the host (eciperay
 * #256's forced re-consent rule included): the view receives
 * the recorded choice and the prompt's open flag as data and
 * derives only presentation from them — Accept shows while
 * consent is not granted, Decline while it is not declined,
 * Withdraw while a choice is recorded. Every change reports
 * through the callbacks.
 */
export function FeedbackPreferenceView({
  title: titleProp,
  shortcutLabel: shortcutLabelProp,
  shortcutDescription: shortcutDescriptionProp,
  shortcutEnabled,
  onShortcutEnabledChange,
  shortcutUnavailable = false,
  unavailableHint,
  consent,
  consentStatusText,
  consentPromptOpen = false,
  consentPromptText: consentPromptTextProp,
  onAcceptConsent,
  onDeclineConsent,
  onWithdrawConsent,
  acceptLabel: acceptLabelProp,
  declineLabel: declineLabelProp,
  acceptLongLabel: acceptLongLabelProp,
  declineLongLabel: declineLongLabelProp,
  withdrawLabel: withdrawLabelProp,
  choicesHintBefore: choicesHintBeforeProp,
  choicesLinkLabel: choicesLinkLabelProp,
  choicesHref,
  error,
  loading = false,
}: FeedbackPreferenceViewProps) {
  const voice = useVoice();
  const title = titleProp ?? voice.feedbackPreferenceView.title;
  const shortcutLabel = shortcutLabelProp ?? voice.feedbackPreferenceView.shortcutLabel;
  const shortcutDescription =
    shortcutDescriptionProp ?? voice.feedbackPreferenceView.shortcutDescription;
  const consentPromptText = consentPromptTextProp ?? voice.feedbackPreferenceView.consentPromptText;
  const acceptLabel = acceptLabelProp ?? voice.feedbackPreferenceView.acceptLabel;
  const declineLabel = declineLabelProp ?? voice.feedbackPreferenceView.declineLabel;
  const withdrawLabel = withdrawLabelProp ?? voice.feedbackPreferenceView.withdrawLabel;
  const choicesHintBefore = choicesHintBeforeProp ?? voice.feedbackPreferenceView.choicesHintBefore;
  const choicesLinkLabel = choicesLinkLabelProp ?? voice.feedbackPreferenceView.choicesLinkLabel;
  const acceptLongLabel = acceptLongLabelProp ?? acceptLabel;
  const declineLongLabel = declineLongLabelProp ?? declineLabel;
  // #890: the consent block exists only when the host supplies consent state.
  const hasConsent = consent !== undefined;
  const showSkeleton = useLoadingScope(loading);
  if (showSkeleton) {
    // Loading (#278): a skeleton branch mirroring the loaded
    // layout in the CheckboxField's own geometry — the 24px
    // visual box centered in its 44px touch target, the label
    // and description lines at their own sizes, one status
    // line, and the non-prompt action row's Accept/Decline
    // ghost buttons kept inside the loading scope (ghost
    // buttons render as text bones). No real label, consent
    // text, or error shows.
    return (
      <SectionCard title={title} variant="elevated" loading={showSkeleton}>
        <Col gap="xs">
          <Row middle gap="m" minHeight={44}>
            <Center width={44} height={44}>
              <BoxSkeleton width={24} height={24} />
            </Center>
            <Col grow shrink>
              <Col gap="xs">
                {/* The label bone sits centered in the
                  CheckboxField Label's own line box
                  (SIZABLE_TEXT_LINE_BOX, 27), and the
                  description bone takes the two lines the
                  description copy wraps to — the loaded
                  label column is 27 + gap + two lines, and
                  a shorter column slid everything below the
                  row up (Stephen on #579). */}
                <Center height={SIZABLE_TEXT_LINE_BOX} horizontal={false}>
                  <TextSkeleton size="md" lines={1} />
                </Center>
                <TextSkeleton size="sm" lines={2} />
              </Col>
            </Col>
          </Row>
          {hasConsent ? (
            <Col gap="s">
              <TextSkeleton size="md" lines={1} />
              <LoadingScope active>
                <Row middle wrap gap="s">
                  <Button ghost size="sm" onPress={onAcceptConsent}>
                    {acceptLongLabel}
                  </Button>
                  <Button ghost size="sm" onPress={onDeclineConsent}>
                    {declineLongLabel}
                  </Button>
                </Row>
              </LoadingScope>
            </Col>
          ) : null}
        </Col>
      </SectionCard>
    );
  }
  return (
    <SectionCard title={title} variant="elevated">
      <CheckboxField
        label={shortcutLabel}
        description={shortcutDescription}
        checked={shortcutEnabled}
        onCheckedChange={onShortcutEnabledChange}
        disabled={shortcutUnavailable}
      >
        <Col gap="s">
          {shortcutUnavailable && unavailableHint ? (
            <Text variant="hint">{unavailableHint}</Text>
          ) : null}
          {hasConsent && consentStatusText ? <Text variant="body">{consentStatusText}</Text> : null}
          {hasConsent && consentPromptOpen ? (
            <Col gap="s">
              <Text variant="body">{consentPromptText}</Text>
              <Row middle wrap gap="s">
                <Button variant="secondary" size="sm" onPress={onDeclineConsent}>
                  {declineLabel}
                </Button>
                <Button variant="primary" size="sm" onPress={onAcceptConsent}>
                  {acceptLabel}
                </Button>
              </Row>
            </Col>
          ) : hasConsent ? (
            <Row middle wrap gap="s">
              {consent === true ? null : (
                <Button ghost size="sm" onPress={onAcceptConsent}>
                  {acceptLongLabel}
                </Button>
              )}
              {consent === false ? null : (
                <Button ghost size="sm" onPress={onDeclineConsent}>
                  {declineLongLabel}
                </Button>
              )}
              {consent !== null && onWithdrawConsent ? (
                <Button ghost size="sm" onPress={onWithdrawConsent}>
                  {withdrawLabel}
                </Button>
              ) : null}
            </Row>
          ) : null}
          {choicesHref ? (
            <Text variant="hint">
              {choicesHintBefore}
              <TextLink href={choicesHref}>{choicesLinkLabel}</TextLink>.
            </Text>
          ) : null}
          {error ? <Alert severity="error" message={error} /> : null}
        </Col>
      </CheckboxField>
    </SectionCard>
  );
}
