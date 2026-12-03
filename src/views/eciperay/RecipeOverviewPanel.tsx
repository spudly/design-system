/* eslint-disable max-lines -- single cohesive view component (overview header blocks and their loading skeletons share one layout definition); splitting it would scatter the panel definition (#902 T4) */
import { Col } from "../../widgets/layout/Col.js";
import { Spacer } from "../../widgets/layout/Spacer.js";
import { tokens } from "../../tokens/index.js";
import type { TagColorName } from "../../themes/tagColors.js";
import { LoadingScope, useLoadingScope } from "../../contexts/LoadingScope.js";
import { platformAccessibilityProps } from "../../widgets/accessibility.js";
import { Badge, type BadgeProps } from "../../widgets/data/Badge.js";
import { MetadataBadge } from "../../widgets/data/MetadataBadge.js";
import { BoxSkeleton } from "../../widgets/feedback/BoxSkeleton.js";
import { SkeletonBone } from "../../widgets/feedback/SkeletonClock.js";
import { TagList } from "../../widgets/data/TagList.js";
import { Text } from "../../widgets/data/Text.js";
import { TextLink } from "../../widgets/actions/TextLink.js";
import { TextSkeleton } from "../../widgets/feedback/TextSkeleton.js";
import { Thumbnail } from "../../widgets/data/Thumbnail.js";
import { useVoice } from "../../voice/index.js";

/**
 * A recipe's overview panel: the header block of the merged
 * recipe page's two forms (owner and guest, #757) — hero image,
 * the servings/prep/cook metadata badge, title, status badge,
 * description, and the tag row, in the visual direction's
 * composition order (#974: the hero first, then ONE quiet meta
 * pill, then the title and description, so the first screen is
 * dominated by the food photo with title + meta visible). The
 * page carried this panel inline before it moved here (#119);
 * the view-model shape is declared
 * here structurally so either form's overview object composes
 * it without a second shape to drift. The panel carries no
 * outer padding or spacing — the page shell's column insets it,
 * and separation from the sections around it is the parent
 * stack's; the panel's own blocks separate with padding
 * wrappers, the recipe page's settled form.
 *
 * The title carries Text's `heading` treatment (#364): level-1
 * heading semantics on web, so a page composing this panel
 * exposes its recipe title as its level-1 heading (the panel's
 * section headings sit at level 2, #317). Since #974 the title
 * takes the variant's own treatment with no instance overrides:
 * the registered `display` family (the serif display face under
 * Warm Harvest — the design brief's cookbook title treatment),
 * the display weight scale, and the theme's text ink, matching
 * the owner form's `display`-variant title. (Before #974,
 * explicit fontSize/fontWeight/color props pinned a smaller,
 * raw-gray, numeric-bold rendering that fought the brief.)
 * On native the title gains the `header` role every
 * heading-variant title carries (#256 — VoiceOver/TalkBack
 * heading navigation), while the level itself is web-only.
 * Verified
 * for #364 and re-verified for #757: the guest branch (the
 * panel's composing branch) renders no other level-1 heading,
 * and the owner form does not compose this panel — its inline
 * overview title already
 * carries level-1 semantics through the `display` variant —
 * so no recipe surface gains a second level-1 heading.
 *
 * The pieces are the shared ones (#119 dedupe): the status
 * badge is the Badge component, the tag row is the
 * TagList, the stats compose the MetadataBadge, and the hero is
 * Thumbnail's frame. The status itself arrives as a tone and a
 * label the caller resolved from its own status vocabulary —
 * the design system owns no status map (Stephen's ruling on
 * the #119 dedupe: status words are the app's data, the same
 * principle that kept filter option sets out of the
 * catalog filter bar); the page's guest branch carries the pair
 * in its overview view-model and passes it in.
 */

type RecipeOverviewPanelTag = {
  id: string;
  name: string;
  /** The tag's color: a DS tag color token name, strictly typed
   * (a raw hex is a compile error), resolved through the active
   * theme for the pill tint and label (#207). */
  color: TagColorName;
};

type RecipeOverviewPanelAttribution = {
  /** The host-composed attribution label (the recipe's source). */
  label: string;
  /** The source's URL: when present, the label renders as a
   * link to it; without it, the label renders as plain text. */
  href?: string;
};

export type RecipeOverviewPanelProps = {
  imageUrl?: string | null;
  title: string;
  description?: string | null;
  /** Source attribution (#945), host-composed from its
   * provenance data: a small line under the description — a
   * link when `href` is present, plain muted text otherwise.
   * Optional: omit (or pass null) and no line renders. */
  attribution?: RecipeOverviewPanelAttribution | null;
  /** The status badge's tone, resolved by the caller from its
   * status vocabulary. Optional (#735): callers with no status
   * vocabulary omit the pair and no badge renders. */
  statusTone?: NonNullable<BadgeProps["tone"]>;
  /** The status badge's label, resolved by the caller. The badge
   * renders only when a label is supplied. */
  statusLabel?: string;
  /** Metadata badge values, app-formatted ("4", "15m", "30m"). */
  servingsLabel: string;
  prepTimeLabel?: string;
  cookTimeLabel?: string;
  tags: RecipeOverviewPanelTag[];
  /** Loading state (#278): the panel renders skeletons mirroring
   * its layout block by block — a box skeleton at the hero
   * frame's geometry when an image is present, title and
   * description bones at their own sizes, a pill bone for the
   * status badge, a pill bone for the metadata badge, and
   * the tag list in its loading state — with no real title,
   * values, or tag names. Blocks the loaded panel omits (no
   * image, no description, no tags) stay omitted. An enclosing
   * composite's LoadingScope can also put the panel into this
   * state without prop-drilling. */
  loading?: boolean;
};

export function RecipeOverviewPanel(props: RecipeOverviewPanelProps) {
  const {
    imageUrl,
    title,
    description,
    attribution,
    statusTone,
    statusLabel,
    servingsLabel,
    prepTimeLabel,
    cookTimeLabel,
    tags,
    loading = false,
  } = props;
  const voice = useVoice();
  const showSkeleton = useLoadingScope(loading);
  // The stats as metadata-badge parts (#743): each part is the
  // voice label composed with its app-formatted value — the
  // badge joins the present parts with " • ". Prep and cook
  // parts exist only when their values do.
  const metadataParts = [
    `${voice.recipeOverviewPanel.servingsLabel} ${servingsLabel}`,
    prepTimeLabel ? `${voice.recipeOverviewPanel.prepLabel} ${prepTimeLabel}` : undefined,
    cookTimeLabel ? `${voice.recipeOverviewPanel.cookLabel} ${cookTimeLabel}` : undefined,
  ];

  if (showSkeleton) {
    // Loading (#278): the same block stack, skeletonized block
    // by block in its own padding wrappers — the hero a box at
    // Thumbnail's hero fallback aspect (4:3, #721), a pill bone
    // for the metadata badge (width estimated from its composed
    // text, the TagList estimate) directly under the hero
    // (#974's order), the title a bone at the 2xl size, the
    // status badge a pill bone at the badge's geometry (width
    // estimated from its label, the same estimate), the
    // description two bones at the body size, and the tag row
    // in its own loading state. The region is marked busy; no
    // real content shows.
    return (
      <LoadingScope active>
        <Col {...platformAccessibilityProps({ accessibilityState: { busy: true } })}>
          {imageUrl ? (
            <>
              <BoxSkeleton aspectRatio={4 / 3} />
              <Spacer y="l" />
            </>
          ) : null}
          <>
            <Col alignSelf="flex-start">
              <SkeletonBone
                width={
                  Math.round(
                    metadataParts.filter((part): part is string => part !== undefined).join(" • ")
                      .length *
                      tokens.typography.fontSize.xs *
                      0.62,
                  ) +
                  tokens.spacing[2] * 2 +
                  2
                }
                height={14 + tokens.spacing[1] * 2 + 2}
                borderRadius={tokens.radii.full}
              />
            </Col>
            <Spacer y="l" />
          </>
          <TextSkeleton size="2xl" lines={1} />
          <Spacer y="s" />
          {statusLabel ? (
            <Col alignSelf="flex-start">
              <SkeletonBone
                width={
                  Math.round(statusLabel.length * tokens.typography.fontSize.xs * 0.62) +
                  tokens.spacing[2] * 2 +
                  2
                }
                height={14 + tokens.spacing[1] * 2 + 2}
                borderRadius={tokens.radii.full}
              />
              <Spacer y="l" />
            </Col>
          ) : null}
          {description ? (
            <>
              <TextSkeleton size="md" lines={2} />
              <Spacer y="l" />
            </>
          ) : null}
          {tags.length > 0 ? <TagList tags={tags} loading /> : null}
        </Col>
      </LoadingScope>
    );
  }

  return (
    <Col>
      {imageUrl ? (
        <>
          <Thumbnail src={imageUrl} />
          <Spacer y="l" />
        </>
      ) : null}
      <>
        <Col alignSelf="flex-start">
          <MetadataBadge parts={metadataParts} />
        </Col>
        <Spacer y="l" />
      </>
      <>
        <Text variant="heading">{title}</Text>
        <Spacer y="s" />
      </>
      {statusLabel ? (
        <Col alignSelf="flex-start">
          <Badge tone={statusTone ?? "neutral"}>{statusLabel}</Badge>
          <Spacer y="l" />
        </Col>
      ) : null}
      {description ? (
        <>
          <Text>{description}</Text>
          <Spacer y="l" />
        </>
      ) : null}
      {attribution ? (
        attribution.href ? (
          <>
            <TextLink href={attribution.href} fontSize={tokens.typography.fontSize.sm}>
              {attribution.label}
            </TextLink>
            <Spacer y="l" />
          </>
        ) : (
          <>
            <Text fontSize={tokens.typography.fontSize.sm} color={tokens.colors.gray.gray7}>
              {attribution.label}
            </Text>
            <Spacer y="l" />
          </>
        )
      ) : null}
      {tags.length > 0 ? <TagList tags={tags} /> : null}
    </Col>
  );
}
