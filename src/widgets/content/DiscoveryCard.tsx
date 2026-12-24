/* eslint-disable max-lines -- single cohesive card component (props, styles, render in one definition); splitting it would scatter one component across files (#902 T4) */
import { Anchor, View, isWeb } from "tamagui";

import type { IconName } from "../../icons/iconRegistry.js";
import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { BoxSkeleton } from "../feedback/BoxSkeleton.js";
import { Button } from "../actions/Button.js";
import { Card } from "../layout/Card.js";
import { useLoadingScope } from "../../contexts/LoadingScope.js";
import { Row } from "../layout/Row.js";
import { Text } from "../data/Text.js";
import { TextSkeleton } from "../feedback/TextSkeleton.js";
import { Thumbnail } from "../data/Thumbnail.js";

/**
 * DiscoveryCard (#168, redesigned #1205): one public-catalog
 * recipe as a photo-forward masonry tile — the recipe's photo
 * on top at the card's full width, its title below the photo,
 * and nothing else as text. Stephen's tile spec (2026-12-12):
 * no author line and no nutrition/satiety line on the tile;
 * the host no longer composes those segments for this surface,
 * so the card carries no subtitle prop at all.
 *
 * Navigation is a real link, per the navigation rule (Stephen,
 * 2026-10-28: a control that navigates to another page is a link
 * with an href; anything else is a button with a callback). The
 * host builds the permalink (`/recipe/{id}/{slug}`) and passes it
 * in as `href` — the slug never enters this component's props,
 * and there is deliberately no press callback: on web the card
 * renders a real anchor, so crawlers can follow it and readers
 * keep open-in-new-tab / copy-link. Per-card actions (#791) are
 * the one exception, and they are not a press callback on the
 * card: the host passes them as data (`actions`) and the card
 * renders them as overlay toggle buttons, siblings of the link —
 * never nested inside it — so choosing an action cannot trigger
 * the card's navigation.
 *
 * Platform shape: on web the whole card is Tamagui's Anchor (a
 * real `<a href>` element) wrapping the card surface. On native
 * an href has no router to resolve against — the public catalog
 * is a web-only surface and no native screen consumes this
 * widget today — so the same card surface renders inside a plain
 * view carrying link semantics (role + the title as its
 * accessible name), for storybook and visual-regression parity.
 * The widget cannot open the URL itself on native: components
 * may not import react-native (the root entry must stay
 * importable in plain Node), so Linking is out of reach here by
 * design.
 */
/**
 * One per-card toggle action the host offers on a discovery
 * tile (spudly/design-system#791, contract extended in #1205):
 * plain data — a stable `id`, the caller-supplied `label` (the
 * button's accessible name), the DS semantic icon NAME the
 * button renders (`icon`, resolved through the DS icon registry
 * like every DS icon slot — data, never a component), the
 * host-supplied toggle state (`pressed`: saved / hidden /
 * show-less-active, as the host's own model defines it), and
 * the callback fired when the button is pressed. The DS owns
 * the buttons' design and behavior; no app domain concepts (no
 * "save" / "not interested" / "show less" literals) live in
 * this type — labels, icon choices, toggle states, and behavior
 * are the host's data, per the DS extraction rule.
 */
export type DiscoveryCardAction = {
  id: string;
  label: string;
  icon: IconName;
  pressed: boolean;
  onSelect: () => void;
};

export type DiscoveryCardProps = {
  /** The recipe's title — the tile's only text line and its
   * accessible name. */
  title: string;
  /** Photo URL, or null/absent for the placeholder block. */
  imageUrl?: string | null | undefined;
  /** The recipe's permalink, built by the host (e.g.
   * `/recipe/{id}/{slug}`). The card is an anchor to this URL on
   * web — see the header note. */
  href: string;
  /** Loading state (#278): the card renders a box skeleton at
   * the photo's exact geometry and a text skeleton in place of
   * its title, with no link. An enclosing composite's
   * LoadingScope can also put the card into this state without
   * prop-drilling. */
  loading?: boolean;
  /** Per-card toggle actions (#791, #1205): when present and
   * non-empty, the card renders one toggleable icon button per
   * action — the DS Button's ghost treatment (no border or
   * background of its own) on a shared translucent chip that
   * backs the whole row (#1257, so the glyphs stay legible on
   * any photo) — overlaid in the bottom-right corner of the
   * photo. Each button is named by its action's `label` and
   * announces its toggle state (`aria-pressed` on web,
   * `accessibilityState.selected` on native, through Button's
   * `selected` form). The buttons are siblings of the card's
   * link — never nested inside it — so activating one cannot
   * trigger the card's navigation. Absent or empty renders the
   * tile exactly as before. */
  actions?: DiscoveryCardAction[];
};

/** The tile photo's height: the shared Thumbnail's banner
 * geometry (a full-width 192dp cover image). The placeholder
 * block and the loading skeleton hold exactly this height so
 * every tile state shares one photo box. */
const PHOTO_HEIGHT = 192;

/** The overlay toggle buttons' box: the DS Button's `sm`
 * icon-only box (44dp). The overlay's top inset is derived from
 * it below so the buttons sit inside the photo's bottom edge. */
const ACTION_BUTTON_BOX = 44;

// The tile's photo slot: the shared Thumbnail's banner variant
// when the recipe has an image, a same-geometry placeholder
// block when it does not. The image is decorative — the tile's
// accessible name is its title — and it renders through the
// shared component rather than a local Image so it carries that
// component's platform-split decorative treatment: `alt=""` on
// web, no `alt` on native, where React Native's Image turns any
// non-null alt into an accessible element carrying that (empty)
// label. A local `alt=""` Image was verified against the Android
// accessibility tree in #349 to surface as its own focusable,
// unnamed element inside the card — the card's native link
// grouping does not mask it.
function CardPhoto({ imageUrl }: { imageUrl?: string | null | undefined }) {
  return imageUrl ? (
    <Thumbnail src={imageUrl} variant="banner" />
  ) : (
    <View
      width="100%"
      height={PHOTO_HEIGHT}
      backgroundColor={tokens.colors.gray.gray2}
    />
  );
}

/** The overlay chip's fill (#1257): a near-opaque white at
 * 92% — light enough that the row's dark glyphs keep AA
 * contrast on it, translucent enough that the photo still
 * reads through it at the edges. The fill is a literal for
 * the same reason pressAndHoldFill's scrim is: no token step
 * carries an alpha channel, and this backing exists only for
 * this overlay. */
const ACTION_CHIP_FILL = "rgba(255, 255, 255, 0.92)";

/** The chip's total height: the 44dp button box plus the
 * vertical rim (spacing[1], 4dp) above and below it. The
 * overlay's top inset is derived from this below so the chip
 * sits inside the photo's bottom edge. */
const ACTION_CHIP_HEIGHT = ACTION_BUTTON_BOX + 2 * tokens.spacing[1];

/** The tile's overlay toggle buttons (#1205, backing #1257):
 * one ghost icon-only Button per action, in the host's order,
 * on a shared pill chip. Button's toggle form (`selected`)
 * carries the pressed semantics — `aria-pressed` on web,
 * `accessibilityState.selected` on native — and a pressed
 * button takes Button's selected fill, the DS toggle pattern
 * (the AppTopBar favorite action's treatment).
 *
 * The chip is the #1257 fix: the buttons used to sit directly
 * on the photo as borderless brand-colored glyphs, so their
 * contrast was whatever the photo happened to be behind them
 * — near-invisible on dark or busy photos, washed out on
 * light ones. The chip gives the row an image-independent
 * backing: a light translucent pill (ACTION_CHIP_FILL) with
 * the md shadow token's soft shadow, and the resting buttons
 * take the `secondary` ghost ink (gray10, the darkest neutral)
 * instead of the primary brand ink, so dark glyphs on the
 * light chip stay legible over any photo. A pressed button's
 * selected primary fill and on-primary ink are unchanged and
 * read the same on the chip. The chip carries a rim around
 * the row — 4dp above and below the buttons, 8dp at the ends —
 * sized so a pressed button sits fully inside the pill: the
 * button's 44dp box filled the chip's full height when the
 * chip had no vertical rim, and its radiusMd corners crossed
 * the pill's curved ends past the old 4dp end rim, so the
 * selected fill overflowed the chip (Stephen's review on
 * PR #1259). With the rim, the pressed fill follows the pill's
 * inner curve instead. */
function DiscoveryCardActionButtons({ actions }: { actions: DiscoveryCardAction[] }) {
  return (
    <View
      borderRadius={tokens.radii.full}
      paddingVertical={tokens.spacing[1]}
      paddingHorizontal={tokens.spacing[2]}
      backgroundColor={ACTION_CHIP_FILL}
      shadowColor={tokens.shadows.md.shadowColor}
      shadowOffset={tokens.shadows.md.shadowOffset}
      shadowOpacity={tokens.shadows.md.shadowOpacity}
      shadowRadius={tokens.shadows.md.shadowRadius}
      style={{ elevation: tokens.shadows.md.elevation }}
    >
      <Row gap="s">
        {actions.map((action) => (
          <Button
            key={action.id}
            ghost
            variant="secondary"
            size="sm"
            icon={action.icon}
            selected={action.pressed}
            accessibilityLabel={action.label}
            onPress={action.onSelect}
          />
        ))}
      </Row>
    </View>
  );
}

export function DiscoveryCard({ title, imageUrl, href, loading = false, actions }: DiscoveryCardProps) {
  const showSkeleton = useLoadingScope(loading);
  if (showSkeleton) {
    // Loading (#278): the same tile geometry — a box where the
    // photo sits at its full width and height, and a text
    // skeleton at the title's size below it — with no link and
    // the region marked busy.
    return (
      <Card
        variant="elevated"
        style={{ padding: 0 }}
        overflow="hidden"
        {...platformAccessibilityProps({ accessibilityState: { busy: true } })}
      >
        <BoxSkeleton width="100%" height={PHOTO_HEIGHT} />
        <Col p="m">
          <TextSkeleton size="md" lines={1} />
        </Col>
      </Card>
    );
  }
  const hasActions = actions !== undefined && actions.length > 0;
  const card = (
    <Card variant="elevated" style={{ padding: 0 }} overflow="hidden">
      <CardPhoto imageUrl={imageUrl} />
      <Col p="m">
        <Text fontWeight={tokens.typography.fontWeight.semibold}>{title}</Text>
      </Col>
    </Card>
  );
  const linked = isWeb ? (
    // The anchor is the card's link: no underline (this is a card,
    // not prose) and no color of its own — the card's text carries
    // its own ink. The browser gives the anchor its accessible
    // name from the card's text content (the title alone).
    <Anchor href={href} textDecorationLine="none">
      {card}
    </Anchor>
  ) : (
    <View
      {...platformAccessibilityProps({
        accessibilityRole: "link",
        accessibilityLabel: title,
      })}
    >
      {card}
    </View>
  );
  if (!hasActions) {
    return linked;
  }
  // With actions (#791, #1205): the toggle buttons are SIBLINGS
  // of the link, overlaid on the photo's bottom-right corner —
  // an interactive control nested inside the card's anchor would
  // be invalid markup and would navigate on activation. The
  // overlay's top inset places the chip one spacing step above
  // the photo's bottom edge (the photo is the tile's first
  // PHOTO_HEIGHT dp; the title block sits below it). The
  // wrapper carries no styling of its own beyond positioning
  // the overlay.
  return (
    <View position="relative">
      {linked}
      <View
        position="absolute"
        top={PHOTO_HEIGHT - ACTION_CHIP_HEIGHT - tokens.spacing[2]}
        right={tokens.spacing[2]}
      >
        <DiscoveryCardActionButtons actions={actions} />
      </View>
    </View>
  );
}
