import { BigFooterShell, type BigFooterData, type BigFooterShellHeader } from "../../widgets/content/BigFooter.js";
import { Button } from "../../widgets/actions/Button.js";
import { Col } from "../../widgets/layout/Col.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Spinner } from "../../widgets/feedback/Spinner.js";
import { Text } from "../../widgets/data/Text.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { useVoice, type Voice } from "../../voice/index.js";

/**
 * PayPage (#438 Part 3): the checkout-completion page — the
 * card a payment provider integration lands on to open its
 * checkout window — as a page, so hosts no longer compose
 * ScreenContainer / SectionCard / Text / Button / Spinner for
 * it themselves (the eciperay audit's coverage disposition
 * for those specifiers).
 *
 * The provider session stays with the host: it opens the
 * checkout window from the transaction it was handed and
 * reports the outcome as the `status` union. The page owns
 * the states' presentation and the generic copy, read from
 * the voice object (#539 — the copy names no brand, so both
 * apps share the page); the way out of the terminal
 * states crosses as intents (`onRetryPress`), and
 * home is an href (`homeHref`) because it navigates, with
 * the home button's label supplied by the host because it
 * names the host's home.
 */
export type PayPageStatus = "unconfigured" | "needs-transaction" | "opening" | "closed" | "error";

export type PayPageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  /** The page header data (#857): when supplied, the shell renders the full AppTopBar above the content. */
  header?: BigFooterShellHeader;
  /** Where the payment flow currently stands — unconfigured, needs-transaction, opening, closed, or error; the page renders the state matching it. */
  status: PayPageStatus;
  /** Reopen the checkout window (the closed and error states). */
  onRetryPress?: () => void;
  /** Leave for the host's home (the needs-transaction state): an href, because it navigates. */
  homeHref?: string;
  /** The home button's label; it names the host's home, so it defaults to the voice slot and the host may override it. */
  homeLabel?: string;
};

type PayPageCopy = { title: string; body: string | undefined };

function payPageCopy(status: PayPageStatus, payPage: Voice["payPage"]): PayPageCopy {
  if (status === "needs-transaction") {
    return { title: payPage.needsTransactionTitle, body: payPage.needsTransactionBody };
  }
  if (status === "unconfigured") {
    return { title: payPage.title, body: payPage.unconfiguredBody };
  }
  if (status === "closed") {
    return { title: payPage.title, body: payPage.closedBody };
  }
  if (status === "error") {
    return { title: payPage.title, body: payPage.errorBody };
  }
  return { title: payPage.title, body: undefined };
}

export function PayPage({
  status,
  onRetryPress,
  homeHref,
  homeLabel: homeLabelProp,
  footer,
  header,
}: PayPageProps) {
  const voice = useVoice();
  const copy = payPageCopy(status, voice.payPage);
  const homeLabel = homeLabelProp ?? voice.payPage.homeLabel;
  return (
    <BigFooterShell footer={footer} header={header}>
      <ScreenContainer variant="padded">
        <SectionCard title={copy.title} variant="elevated">
          <Col gap="xxl">
            {status === "opening" ? (
              <>
                <Spinner label={voice.payPage.openingLabel} />
                <Text variant="body">{voice.payPage.openingMessage}</Text>
              </>
            ) : (
              <>
                {status === "error" && copy.body ? (
                  <Alert severity="error" message={copy.body} />
                ) : copy.body ? (
                  <Text variant="body">{copy.body}</Text>
                ) : null}
                {(status === "needs-transaction" || status === "unconfigured") && homeHref ? (
                  <Button variant="primary" href={homeHref}>
                    {homeLabel}
                  </Button>
                ) : null}
                {(status === "closed" || status === "error") && onRetryPress ? (
                  <Button variant="primary" onPress={onRetryPress}>
                    {status === "closed" ? voice.payPage.reopenLabel : voice.payPage.retryLabel}
                  </Button>
                ) : null}
              </>
            )}
          </Col>
        </SectionCard>
      </ScreenContainer>
    </BigFooterShell>
  );
}
