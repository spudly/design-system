import { useRef, type FC } from "react";

import { Button } from "../../widgets/actions/Button.js";
import { DiscoveryCard } from "../../widgets/content/DiscoveryCard.js";
import { Text } from "../../widgets/data/Text.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { Col } from "../../widgets/layout/Col.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";

export { DiscoveryDeckToggle } from "./DiscoveryDeckToggle.js";
export type { DiscoveryDeckToggleProps } from "./DiscoveryDeckToggle.js";

/**
 * DiscoveryDeckPage (#1312, the R-DS tranche for eciperay#794):
 * the discovery swipe deck's page — one full-screen card at a
 * time, presentation only. The card crosses as data, every
 * action as a callback, all copy as host-supplied labels; the
 * host keeps the feed, queue, dwell timing, and signal rules.
 * A swipe up past the card reports onSkip, as the Skip button
 * does; every action is also a real Button naming its recipe.
 */

/** Upward travel (dp) past which a touch reads as a swipe-up skip. */
const DECK_SWIPE_UP_THRESHOLD = 50;

/** One deck card's view-model, composed by the host screen. */
export type DiscoveryDeckItem = {
  id: string;
  title: string;
  /** The host's discovery meta line (author byline + rating/satiety).
   * Carried for the host's model parity: the DS DiscoveryCard is
   * photo + title only (#1205), so the deck does not render it. */
  subtitle?: string;
  imageUrl?: string | null;
  /** The recipe's permalink, built by the host (the DS card's href). */
  href: string;
};

/**
 * The deck's copy, supplied by the host (which owns localization):
 * plain strings for the static text, and builders for the
 * per-card accessible names, which name the card's recipe.
 */
export type DiscoveryDeckLabels = {
  /** The deck entry affordance's label (the toggle's text and name). */
  toggle: string;
  /** The close action's text and accessible name. */
  close: string;
  /** The loading state's text. */
  loading: string;
  /** The error state's retry action text and name. */
  retry: string;
  /** The empty (deck-exhausted) state's heading. */
  emptyTitle: string;
  /** The empty state's body: how more recipes surface. */
  emptyBody: string;
  /** The View action's visible text (its name is `viewLabel`). */
  view: string;
  /** The Save action's visible text (its name is `saveLabel`). */
  save: string;
  /** The Not interested action's visible text (its name is `hideLabel`). */
  notInterested: string;
  /** The Skip action's visible text (its name is `skipLabel`). */
  skip: string;
  /** Accessible name for View on a card: names the recipe. */
  viewLabel: (title: string) => string;
  /** Accessible name for Save on a card: names the recipe. */
  saveLabel: (title: string) => string;
  /** Accessible name for Not interested on a card: names the recipe. */
  hideLabel: (title: string) => string;
  /** Accessible name for Skip on a card: names the recipe. */
  skipLabel: (title: string) => string;
};

export type DiscoveryDeckPageProps = {
  /** The card on top of the deck, or null when the deck is empty. */
  item: DiscoveryDeckItem | null;
  /** The first feed page is still loading. */
  loading: boolean;
  /** The first feed page failed (with no card to show). */
  errorMessage: string | null;
  /** The deck's copy, supplied by the host. */
  labels: DiscoveryDeckLabels;
  /** Retry the failed first page. */
  onRetry: () => void;
  /** Save the current card and advance (an explicit action). */
  onLike: () => void;
  /** Hard-hide the current card and advance (an explicit action). */
  onDislike: () => void;
  /** Skip the current card (swipe up or the Skip button); the host
   * decides what a skip means from how long the card was shown. */
  onSkip: () => void;
  /** Open the current card's recipe detail. */
  onOpenDetail: () => void;
  /** Leave the deck. */
  onClose: () => void;
};

export const DiscoveryDeckPage: FC<DiscoveryDeckPageProps> = ({
  item,
  loading,
  errorMessage,
  labels,
  onRetry,
  onLike,
  onDislike,
  onSkip,
  onOpenDetail,
  onClose,
}) => {
  const touchStartY = useRef<number | null>(null);

  const closeButton = (
    <Button variant="secondary" accessibilityLabel={labels.close} onPress={onClose}>
      {labels.close}
    </Button>
  );

  if (loading) {
    return (
      <ScreenContainer variant="padded">
        <Col gap="m">
          <Text>{labels.loading}</Text>
          {closeButton}
        </Col>
      </ScreenContainer>
    );
  }

  if (errorMessage) {
    return (
      <ScreenContainer variant="padded">
        <Col gap="m">
          <Alert
            severity="error"
            message={errorMessage}
            actions={[{ label: labels.retry, onPress: onRetry }]}
          />
          {closeButton}
        </Col>
      </ScreenContainer>
    );
  }

  if (!item) {
    // The deck is exhausted: the empty state names saving and
    // following as how more recipes surface (the #794 plan's deck
    // empty state) — the ranked feed grows from those two actions;
    // the host supplies that copy through `labels`.
    return (
      <ScreenContainer variant="padded">
        <Col gap="m">
          <Text variant="title">{labels.emptyTitle}</Text>
          <Text variant="muted">{labels.emptyBody}</Text>
          {closeButton}
        </Col>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer variant="padded">
      <Col
        gap="m"
        testID="discovery-deck"
        onTouchStart={(event) => {
          touchStartY.current = event.nativeEvent.pageY;
        }}
        onTouchEnd={(event) => {
          const startY = touchStartY.current;
          touchStartY.current = null;
          if (startY === null) {
            return;
          }
          // Swipe up = skip. Downward and short touches are not
          // skips; button taps bubble a touch end here too, but
          // their travel is ~0, so they never cross the threshold.
          if (startY - event.nativeEvent.pageY > DECK_SWIPE_UP_THRESHOLD) {
            onSkip();
          }
        }}
      >
        {/* The card itself is the DS DiscoveryCard (its thumbnail
            geometry and accessible name are DS-owned); on native
            the card carries link semantics but cannot navigate,
            so the detail opens through the explicit View button
            below. The item's subtitle is not passed:
            DiscoveryCard is photo + title only (#1205). */}
        <DiscoveryCard title={item.title} imageUrl={item.imageUrl} href={item.href} />
        <Button
          variant="secondary"
          accessibilityLabel={labels.viewLabel(item.title)}
          onPress={onOpenDetail}
        >
          {labels.view}
        </Button>
        <Button accessibilityLabel={labels.saveLabel(item.title)} onPress={onLike}>
          {labels.save}
        </Button>
        <Button
          variant="danger"
          accessibilityLabel={labels.hideLabel(item.title)}
          onPress={onDislike}
        >
          {labels.notInterested}
        </Button>
        <Button
          variant="secondary"
          accessibilityLabel={labels.skipLabel(item.title)}
          onPress={onSkip}
        >
          {labels.skip}
        </Button>
        {closeButton}
      </Col>
    </ScreenContainer>
  );
};
