/* eslint-disable test-colocation/exact-base-name -- this file is the alphabetically first source in src/widgets/feedback, so the test-colocation rule's companion scan reports the FeedbackComposite aggregate story against it; that story is a deliberate multi-module showcase carrying its own reasoned disable in FeedbackComposite.stories.tsx */
/* eslint-disable max-lines -- single cohesive alert component (props, styles, render in one definition); splitting it would scatter one component across files (#902 T4) */
import type { ReactNode } from "react";
import { isWeb, useTheme } from "tamagui";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import type { ColProps } from "../layout/Col.js";
import { tokens } from "../../tokens/index.js";
import { platformAccessibilityProps, politeLiveRegionProps } from "../accessibility.js";
import { Button, ButtonInternal } from "../actions/Button.js";
import { Text } from "../data/Text.js";
import { useVoice } from "../../voice/index.js";
import { ErrorIcon } from "../../icons/ErrorIcon.js";
import { InfoIcon } from "../../icons/InfoIcon.js";
import { SuccessIcon } from "../../icons/SuccessIcon.js";
import { WarningIcon } from "../../icons/WarningIcon.js";

const severityIcons = {
  info: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  error: ErrorIcon,
} as const;

const severityStyles = {
  info: {
    background: "$primarySubtle",
    border: "$primary",
    text: "$primaryEmphasis",
  },
  success: {
    background: tokens.colors.success.success1,
    border: tokens.colors.success.success4,
    text: tokens.colors.success.success8,
  },
  warning: {
    background: tokens.colors.warning.warning1,
    border: tokens.colors.warning.warning4,
    text: tokens.colors.warning.warning8,
  },
  error: {
    background: tokens.colors.danger.danger1,
    border: tokens.colors.danger.danger4,
    text: tokens.colors.danger.danger8,
  },
} as const;

type AlertSeverity = keyof typeof severityStyles;

type AlertAction = {
  label: string;
  onPress: () => void;
};

export type AlertProps = Omit<ColProps, "children"> & {
  /** The alert's severity treatment, which sets its icon and its fill, border, and text colors. */
  severity?: AlertSeverity;
  /** Plain-text message. Use `children` instead for rich content; children win when both are given. */
  message?: string;
  /** Optional action buttons rendered under the message (e.g. Retry or Undo); each carries its own label and press handler. */
  actions?: AlertAction[];
  /** Renders the dismiss (×) button; requires `onDismiss`. */
  dismissible?: boolean;
  /** Called when the dismiss (×) button is pressed; pair with `dismissible`, which renders the button. */
  onDismiss?: () => void;
  /** Rich alert content, rendered instead of the plain-text `message` when both are given. */
  children?: ReactNode;
};

/**
 * The single inline message component (consolidates the former InlineAlert
 * and DismissibleBanner — design-system #208). Severity styling covers
 * info / success / warning / error. `error` and `warning` announce via
 * `accessibilityRole="alert"` (valid on web and native alike); `info` and
 * `success` announce politely — `role="status"` on web,
 * `accessibilityLiveRegion="polite"` on native, via `politeLiveRegionProps`
 * (`status` is not a valid React Native `accessibilityRole` and crashes
 * Android — spudly/eciperay#156). Message meaning is carried by text,
 * never color alone; since #856 a severity icon (info / check-circle
 * success / alert-triangle warning / alert-circle error, official
 * Feather data) renders before the message in the severity's text
 * ink, so the severity is not carried by the pale tint alone. The optional dismiss button is labeled with the
 * voice object's alert dismiss label (#539) and
 * meets the 44px minimum touch target; its glyph renders at 2xl in the
 * alert's own text color, pulled toward the top-right corner (the
 * treatment carried over from DismissibleBanner, #179/#193).
 */
export function Alert({
  severity = "info",
  message,
  actions,
  dismissible = false,
  onDismiss,
  children,
  accessible,
  accessibilityElementsHidden,
  accessibilityHint,
  accessibilityLabel,
  accessibilityLabelledBy,
  accessibilityLiveRegion,
  accessibilityRole,
  accessibilityState,
  accessibilityValue,
  role,
  "aria-live": ariaLive,
  ...rest
}: AlertProps) {
  const voice = useVoice();
  const theme = useTheme();
  const styles = severityStyles[severity];
  const SeverityIcon = severityIcons[severity];
  // The severity icon is decorative (aria-hidden via the Icon base):
  // meaning is carried by the message text, never color or glyph
  // alone (#856). Its ink is the severity's step-8 text token; the
  // info ramp's text is a theme token ($primaryEmphasis), which SVG
  // cannot resolve, so it is read from the active theme (the
  // SectionHeading glyph-ink pattern).
  const primaryEmphasisVariable = theme.primaryEmphasis;
  const iconInk =
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- Tamagui theme values are possibly undefined under the standalone strict tsc check (TagsPage compat tests); the chain is load-bearing there.
    severity === "info" && typeof primaryEmphasisVariable?.val === "string"
      ? primaryEmphasisVariable.val
      : styles.text;
  const isAlert = severity === "error" || severity === "warning";
  const showDismiss = dismissible && onDismiss !== undefined;
  const content = children ?? message;
  // Caller-supplied RN accessibility props are destructured out of
  // `rest` and translated like every other wrapper (#237): left in
  // `rest` they would reach the Tamagui element untranslated and leak
  // as raw HTML attributes on web. The severity default is applied
  // first, so a caller's own role/live-region wins where given. A
  // direct web `role`/`aria-live` is destructured and translated too:
  // left in `rest` it would override the translated role after the
  // polite fallback below was computed from that role, so a direct
  // role="alert" could inherit an explicit aria-live="polite" and
  // lose its assertive announcement.
  const callerA11yProps = platformAccessibilityProps({
    accessible,
    accessibilityElementsHidden,
    accessibilityHint,
    accessibilityLabel,
    accessibilityLabelledBy,
    accessibilityLiveRegion,
    accessibilityRole,
    accessibilityState,
    accessibilityValue,
    role,
    "aria-live": ariaLive,
  });
  const a11yProps = {
    ...(isAlert
      ? platformAccessibilityProps({ accessibilityRole: "alert" })
      : politeLiveRegionProps),
    ...callerA11yProps,
    // On web the polite default above is carried by role="status"
    // itself, so a caller role override (e.g. "header" -> "heading")
    // would silently drop the live region native keeps via
    // accessibilityLiveRegion="polite". Restore it as an explicit
    // aria-live unless the caller supplied their own live value.
    // Roles "status" and "alert" are excluded: they carry their own
    // live semantics (polite / assertive), and an explicit polite
    // value would downgrade an "alert" announcement.
    ...(isWeb &&
    !isAlert &&
    callerA11yProps.role !== undefined &&
    callerA11yProps.role !== "status" &&
    callerA11yProps.role !== "alert" &&
    callerA11yProps["aria-live"] === undefined
      ? { "aria-live": "polite" as const }
      : {}),
  };
  return (
    <Col
      borderWidth={1}
      borderRadius="$radiusMd"
      p="m"
      gap="s"
      backgroundColor={styles.background}
      borderColor={styles.border}
      {...a11yProps}
      {...rest}
    >
      <Row between top gap="s">
        <SeverityIcon size={20} color={iconInk} />
        <Text style={{ color: styles.text, flex: 1 }}>{content}</Text>
        {showDismiss ? (
          <ButtonInternal
            ghost
            // Shift the 44px target into the corner with relative
            // positioning: the alert's own padding (spacing[3]) plus
            // the glyph centering inside the target otherwise leaves
            // the × floating ~34px from the top-right corner. The
            // offsets are spacing tokens, not raw pixels: up by
            // spacing[6] and right by spacing[5] puts the glyph
            // center ~10px from the corner. Offsets, not margins —
            // spacing belongs to the parent layout; the layout box
            // and the target size are unchanged. (The treatment
            // settled on DismissibleBanner in #193, carried over
            // verbatim so the consolidation keeps it.)
            position="relative"
            top={-tokens.spacing[6]}
            right={-tokens.spacing[5]}
            fontSize={tokens.typography.fontSize["2xl"]}
            // The alert background stays pale in dark mode ($primarySubtle /
            // status step-1 ramps in both modes), so the ghost variant's
            // default $link label — which lightens in dark themes for dark
            // page backgrounds — drops below the 3:1 minimum for control
            // icons against it. The alert's own text color is the
            // contrasting foreground for this background in both modes.
            internalInk={styles.text}
            onPress={onDismiss}
            accessibilityLabel={voice.alert.dismissLabel}
            minWidth={44}
            minHeight={44}
          >
            ×
          </ButtonInternal>
        ) : null}
      </Row>
      {actions && actions.length > 0 ? (
        <Row right gap="s">
          {actions.map((action) => (
            <Button key={action.label} variant="secondary" onPress={action.onPress}>
              {action.label}
            </Button>
          ))}
        </Row>
      ) : null}
    </Col>
  );
}
