import { BigFooterShell, type BigFooterData } from "../../widgets/content/BigFooter.js";
import { Button } from "../../widgets/actions/Button.js";
import { Col } from "../../widgets/layout/Col.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { Text } from "../../widgets/data/Text.js";
import { TextLink } from "../../widgets/actions/TextLink.js";
import { useVoice } from "../../voice/index.js";

/**
 * RouteErrorPage (#438 Part 3): the router's fallback page —
 * the not-found and unexpected-error states a route boundary
 * renders — as a page, so hosts no longer compose
 * ScreenContainer / Text / TextLink for it themselves (the
 * eciperay audit's coverage disposition for those specifiers).
 *
 * The copy is the page's own generic wording per variant,
 * read from the voice object (#539) and overridable by the
 * host; the way home crosses as an href, not a press
 * callback — it navigates (#248).
 */
export type RouteErrorPageVariant = "notFound" | "error";

export type RouteErrorPageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  /** Which error the route hit — notFound or error; it selects the page's default copy and treatment. */
  variant: RouteErrorPageVariant;
  /** Optional override for the error heading; absent, the variant's voice wording renders. */
  title?: string;
  /** Optional override for the error body text; absent, the variant's voice wording renders. */
  message?: string;
  /** The home destination (#248: navigation crosses as an href). */
  homeHref?: string;
  /** Label for the home link that points at `homeHref`; absent, the page's default home wording renders. */
  homeLabel?: string;
  /**
   * An optional recovery action (#765), as data: the host
   * supplies the label (its own retry wording) and a press
   * callback — a retry acts in place, so it takes the callback
   * form (#248), never an href. When present, a DS Button
   * renders alongside the home link; when absent, rendering is
   * unchanged.
   */
  action?: { label: string; onPress: () => void };
};

export function RouteErrorPage({
  variant,
  title: titleProp,
  message: messageProp,
  homeHref = "/",
  homeLabel: homeLabelProp,
  footer,
  action,
}: RouteErrorPageProps) {
  const voice = useVoice();
  const defaultTitle =
    variant === "notFound" ? voice.routeErrorPage.notFoundTitle : voice.routeErrorPage.errorTitle;
  const defaultMessage =
    variant === "notFound"
      ? voice.routeErrorPage.notFoundMessage
      : voice.routeErrorPage.errorMessage;
  const title = titleProp ?? defaultTitle;
  const message = messageProp ?? defaultMessage;
  const homeLabel = homeLabelProp ?? voice.routeErrorPage.homeLabel;
  return (
    <BigFooterShell footer={footer}>
      <ScreenContainer variant="padded">
        <Col gap="xxl">
          <Text variant="heading">{title}</Text>
          <Text variant="body">{message}</Text>
          {action ? <Button onPress={action.onPress}>{action.label}</Button> : null}
          <TextLink href={homeHref}>{homeLabel}</TextLink>
        </Col>
      </ScreenContainer>
    </BigFooterShell>
  );
}
