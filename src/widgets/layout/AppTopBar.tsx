/* eslint-disable max-lines -- single cohesive layout component (brand, search, and actions in one definition); splitting it would scatter one component across files (#902 T4) */
import { useEffect, useRef, useState } from "react";
import { Anchor, isWeb, styled, useTheme } from "tamagui";
import type { TamaguiElement } from "tamagui";

import { BrandMark, type BrandMarkName } from "../../icons/BrandMark.js";
import { iconsByName, type IconName } from "../../icons/iconRegistry.js";
import {
  navItemIconsByType,
  type NavItemType,
} from "../../views/shared/tabIconsById.js";
import { tokens } from "../../tokens/tokens.js";
import { navigationRoleProps, platformAccessibilityProps } from "../accessibility.js";
import { BackLink } from "../actions/BackLink.js";
import { BrandLink } from "../actions/BrandLink.js";
import { Button } from "../actions/Button.js";
import { LinkOverlay } from "../linkOverlay.js";
import { Avatar } from "../data/Avatar.js";
import { Text } from "../data/Text.js";
import { SearchField } from "../form/SearchField.js";
import type { SearchHelpContent } from "../overlays/SearchHelpPopover.js";

import { PageContentColumn } from "./PageContentColumn.js";
import { Row } from "./Row.js";
import { Col } from "./Col.js";

/**
 * AppTopBar (#437): the shared top-bar composition both DS frame
 * pages render — the routed shell (AppShellPage) and the tabbed
 * shell (TabbedShellPage, whose title-only header is this bar
 * with no nav and no actions) — so the two shells are one chrome,
 * not two. The bar owns its design; the brand, nav, and actions
 * are caller DATA (the app owns content, per the ownership
 * model). A view (#438 Part 2's category): internal to this
 * package, NOT exported from the package root; pages compose it.
 *
 * Composition: the brand on the left (a BrandLink home when the
 * brand carries an href — the wordmark always navigates home, a
 * canonical destination, so the link form always applies there;
 * a plain brand treatment when it does not, the TabbedShellPage
 * title case), the nav as a row of real links under a navigation
 * landmark, and the header actions on the right.
 *
 * Nav items navigate to other pages, so every item is a LINK
 * with an href (#248's navigation rule) — there is no callback
 * form. An item may carry a semantic KIND (#880 — the section
 * the item leads to, never an icon name or component); the bar
 * owns icon selection, mapping the kind to a glyph from its own
 * icon set (`navItemIconsByKind` below) and rendering it with
 * the label (left of it on native's row frame, centered over
 * it in the web column stack, #627), decorative (the label is
 * the item's accessible name). An item with no kind renders
 * label-only, as before. The active item — the host derives it from its route
 * and passes `activeItemId` — carries the primary-filled
 * treatment Eciperay's host shell uses today (a primary fill
 * with on-primary ink) and is marked current: `aria-current`
 * on web, the selected accessibility state on native.
 *
 * A nav item is a multi-child link surface (glyph + label), so
 * it renders the established split (see LinkOverlay): on web a
 * real Anchor wraps the row; on native a row frame lays the
 * content out and a childless LinkOverlay stretched over it
 * carries the href and the item's one accessibility stop, with
 * the visible label marked decorative.
 *
 * Header actions follow the same href-vs-callback split as
 * every DS control (#248): an action with an `href` navigates
 * and renders the Button link form; an action with `onPress`
 * acts in place and renders the Button callback form. Both take
 * the ghost treatment — header actions are chrome, not page
 * calls to action.
 *
 * Header search (#542) is caller DATA too, not a render slot:
 * the host supplies the field's accessible name, placeholder,
 * and controlled value plus change/submit callbacks, and the
 * bar renders the DS SearchField between the nav and the
 * actions inside a search landmark (web `role="search"`).
 * Submit is a callback under #248's dynamic-destination
 * exemption — the destination is built from the typed term.
 *
 * Mobile layout (#1066): the bar measures its own laid-out
 * width (the Dropdown onLayout precedent — the DS Tamagui
 * config defines no width breakpoints, and a widget may not
 * read the window through react-native) and below
 * APP_TOP_BAR_MOBILE_BREAKPOINT switches to its mobile form:
 * the whole bar is ONE row that never wraps, the brand drops
 * its wordmark (the graphic mark stays; a brand with no mark
 * keeps its wordmark), nav items render icon-only (their
 * labels stay their accessible names), and the search
 * collapses to a search-icon trigger. Tapping the trigger
 * expands the field as an overlay across the full bar —
 * covering the brand, nav, and actions — focused on open;
 * on blur it collapses back to the icon. The expansion state
 * is the bar's own; the host's search data contract is
 * unchanged. Desktop rendering is exactly as before.
 *
 * Review round (#1066, Stephen 2026-12-05): a second, wider
 * COMPACT tier (at or below 920px) now sits above the mobile
 * tier: nav items render icon-only there too (their labels
 * never wrap mid-word at tablet widths) and header actions
 * that carry an icon render icon-only, so a labeled action
 * can never overlap the nav at 745px or ~400px. The collapsed
 * search trigger moved into the right-hand actions group —
 * right-aligned with the actions — and the expanded search
 * now ANIMATES: the overlay grows from zero width to the
 * full bar width on a slight-overshoot (bounce) CSS width
 * transition, and the field inside renders outline-free (the
 * embedded form — the overlay owns the surface).
 *
 * Review round 2 (#1066, Stephen 2026-12-06): three fixes.
 * (1) ONE VERTICAL AXIS: every element in the bar — brand,
 * nav items, search trigger, header actions, and the profile
 * avatar link — now carries the SAME 48px box height (the
 * Button md frame height) and the bar row centers them, so
 * the logo and the right-hand icons line up with the nav
 * icons instead of sitting on their own axis (the brand and
 * nav frames previously carried 44px against the buttons'
 * 48px). (2) CENTERED NAV: the nav list is centered in the
 * space between the brand and the right-hand group at every
 * width (desktop and mobile alike) — the list grows to fill
 * that space and centers its items in it, replacing the
 * earlier left-margin share of the leftover space. (3) NO
 * SIGN-OUT IN THE HEADER, PROFILE AS AN AVATAR: sign-out
 * leaves the header entirely (it moves to the bottom of the
 * profile page, host-side), and the nav item of kind
 * `profile` no longer renders in the nav list — it renders
 * in the right-hand group, where sign-out used to sit, as a
 * link carrying the DS Avatar (the item's `avatarName` /
 * `avatarSrc` when the host supplies them, its label
 * otherwise) instead of an icon with text. Its label stays
 * its accessible name, and the active treatment is the
 * subtle fill behind the avatar.
 */

type AppTopBarBrand = {
  /** The brand's wordmark text — the caller's app/site name, as content. */
  label: string;
  /**
   * The brand's home destination. When supplied the wordmark is
   * a BrandLink (a real link home); when omitted it renders in
   * the brand treatment as plain text (the frame-title case:
   * TabbedShellPage's app title, which navigates nowhere).
   */
  href?: string;
  /**
   * The brand's graphic mark, named as data (#726): when the
   * brand has a DS-owned mark, the host names it here and the
   * DS renders its own artwork before the wordmark (inside the
   * BrandLink when the brand carries an href; beside the plain
   * brand treatment when it does not). Brand identity is data
   * only — never a caller-supplied element (Stephen's
   * 2026-11-19 logos ruling). Omit it for a brand with no mark
   * (Memorize, today): the brand renders exactly as before,
   * with no placeholder or empty slot.
   */
  mark?: BrandMarkName;
};

/**
 * The semantic kinds of nav item the top bar offers (#880):
 * the section an item leads to, named as data — the shared
 * nav-item type enum (#1079), the same type the bottom tab
 * bar's tabs carry as `type`. The bar — not the host —
 * selects the glyph each kind renders with (see
 * `navItemIconsByKind` below); hosts never pass an icon name
 * or component.
 */
export type AppTopBarNavItemKind = NavItemType;

/**
 * The glyph each nav item kind renders with — the bar's own
 * icon selection (#880), now the ONE shared nav-item map
 * (#1079: `navItemIconsByType`, also consumed by the bottom
 * tab bar and TabbedShellPage), so the web nav and the bottom
 * nav cannot drift on which glyph a type gets. Exported
 * inside the package only (not from the package root) so
 * NavIconView (#1093) renders a react-navigation host's
 * per-tab icons through this same map: the web top bar and
 * the native tab bar cannot drift on which glyph a kind gets.
 */
export const navItemIconsByKind = navItemIconsByType;

export type AppTopBarNavItem = {
  /** The item's identity — the value `activeItemId` names. */
  id: string;
  /** The item's visible label — also its accessible name. */
  label: string;
  /**
   * The item's destination — a nav item navigates, so it is a
   * link with an href (#248). Native contract (shared by every
   * DS href form): the href is forwarded verbatim to the
   * platform link path, which requires a scheme-bearing URL an
   * installed app can open; root-relative paths are web-form
   * destinations.
   */
  href: string;
  /**
   * The item's semantic kind (#880): the section it leads to.
   * The bar maps the kind to its own glyph and renders it with
   * the label; omit it for a label-only item. The `profile`
   * kind is special (#1066 review round 2): the item renders
   * in the bar's right-hand group as an Avatar link, not in
   * the centered nav list.
   */
  kind?: AppTopBarNavItemKind;
  /**
   * The profile item's avatar name (#1066 review round 2):
   * the signed-in user's full name, rendered by the Avatar as
   * its initials fallback (and its accessible name alongside
   * the item label). Only meaningful on the `profile` kind;
   * omit it and the Avatar falls back to the item's label.
   */
  avatarName?: string;
  /**
   * The profile item's avatar image URL (#1066 review round
   * 2): when supplied, the Avatar renders the image instead of
   * the initials fallback. Only meaningful on the `profile`
   * kind.
   */
  avatarSrc?: string;
};

export type AppTopBarAction =
  | {
      /** The action's identity (its list key). */
      id: string;
      /** The action's visible label — also its accessible name. */
      label: string;
      /** The action navigates (#248): it renders the link form. */
      href: string;
      onPress?: never;
    }
  | {
      /** The action's identity (its list key). */
      id: string;
      /** The action's visible label — also its accessible name. */
      label: string;
      /** The action acts in place (#248): it renders the button form. */
      onPress: () => void;
      href?: never;
      /**
       * The action's glyph (#1066 review round), named as data
       * from the DS icon registry (the Button icon slot's
       * contract): when supplied, the glyph renders left of the
       * label at desktop widths and ALONE at compact widths
       * (the label stays the button's accessible name), so a
       * labeled action can never crowd or overlap the nav.
       * Callback form only — a link-form action's content is
       * its label text (the Button link form's rule).
       */
      icon?: IconName;
    };

export type AppTopBarSearch = {
  /** The search input's accessible name — host content (e.g. "Search recipes"). */
  label: string;
  /** The input's placeholder copy. */
  placeholder?: string;
  /**
   * The current term, controlled: the host seeds and reflects
   * it from its route state (Eciperay's host shell reflects the
   * Recipes browse's `q` param), exactly as the host shell
   * does today.
   */
  value: string;
  /** Controlled change out — the SearchField contract. */
  onValueChange: (value: string) => void;
  /**
   * Optional search-syntax help (#973): when supplied, the
   * header search renders SearchField's in-field help trigger
   * opening the SearchHelpPopover with this content — the
   * header search is the one search field, so its syntax help
   * lives where the user types. Host-supplied data, like the
   * placeholder; when absent, no trigger renders.
   */
  searchHelp?: SearchHelpContent;
  /**
   * Submit (Enter in the field). A callback, not an href: the
   * destination is built from the term typed at runtime, so no
   * static href exists to link to (#248's dynamic-destination
   * exemption, the same reason create-a-draft is a callback on
   * RecipeDetailPage). The host reads its current value and
   * navigates.
   */
  onSubmit: () => void;
};

/**
 * The contextual header (#974): the slim bar the approved
 * visual direction prescribes for immersive / detail routes —
 * a back link, the page's title, and icon-only share /
 * favorite actions; no brand wordmark, no nav, no search, no
 * text buttons, so the content (on recipe detail, the food
 * photo) leads the first screen and the chrome recedes. It is
 * a general AppTopBar mode any detail route can adopt
 * (recipe detail adopts it now; cooking mode is the expected
 * second adopter), not a recipe-specific bar: the title and
 * labels are caller content, and no domain concept is baked
 * in. The back control follows #248: an `href` when the back
 * destination is canonical (the link form), an `onPress` when
 * the host's back navigation is callback-driven. Share and
 * favorite act in place, so both are callbacks; the favorite's
 * state is host-owned data (`isFavorite` in, the toggle intent
 * out) — the bar renders the heart selected when the host says
 * the item is favorited, and never holds the state itself.
 */
export type AppTopBarContextualHeader = {
  /** The page's title, beside the back link (e.g. "Recipe"). */
  title: string;
  /** The back control: href (link form) or onPress (callback form), #248. Its label defaults to the voice object's backLink label. */
  back:
    | { label?: string; href: string; onPress?: never }
    | { label?: string; onPress: () => void; href?: never };
  /** The share action (icon-only): acts in place, so a callback. Omit for no share action. */
  share?: { onPress: () => void; accessibilityLabel?: string };
  /**
   * The favorite action (icon-only): the host's favorite state
   * as data plus the toggle intent. Omit for no favorite action.
   */
  favorite?: { isFavorite: boolean; onPress: () => void; accessibilityLabel?: string };
};

/**
 * The width at or below which web counts as below desktop for
 * the contextual-header switch (#1069): the DS's standard
 * mobile/desktop dividing line — the same named 640px
 * breakpoint as the BigFooter stack breakpoint (#410) and the
 * AppTopBar mobile form (#1066). Above it web is desktop width;
 * at or below it web takes the slim bar, as native always does.
 */
const CONTEXTUAL_HEADER_DESKTOP_BREAKPOINT = 640;

/**
 * The slim contextual bar (#974), viewport-conditional since
 * #1069: back link + page title + optional icon-only share /
 * favorite actions, inside the same 1200px content column as
 * the standard bar. Rendered by AppShellPage when the host
 * supplies `contextualHeader` data.
 *
 * Which header renders is the DS's decision, never the host's
 * (#1069): the host supplies the contextual header once,
 * alongside its standard brand/nav/search/actions data (the
 * `standard` prop — the AppTopBar props the shell forwards),
 * and this bar renders the STANDARD header on web at desktop
 * width and the slim bar below the desktop breakpoint and on
 * native. The width is measured from the bar's own laid-out
 * width through onLayout (the #1066 precedent — the DS Tamagui
 * config defines no width breakpoints, and a widget may not
 * read the window through react-native); an unmeasured bar
 * (first render, SSR) takes the desktop form on web, and the
 * first layout corrects a narrow viewport to the slim bar. A
 * host that supplies no standard data has no standard header
 * to show, so the slim bar renders at every width, exactly as
 * before #1069. Pages that supply no `contextualHeader` never
 * reach this component and are unchanged.
 */
export function ContextualTopBar({
  header,
  standard,
}: {
  /** The contextual header data — page title, back control, and any share/favorite actions — that this bar renders. */
  header: AppTopBarContextualHeader;
  /** The standard header's props, forwarded to AppTopBar when this bar renders the standard header instead of the slim contextual one (web at desktop width); unset or null leaves the slim bar at every width. */
  standard?: AppTopBarProps | null;
}) {
  const [barWidth, setBarWidth] = useState(0);
  const { title, back, share, favorite } = header;
  const showStandard =
    isWeb &&
    standard !== undefined &&
    standard !== null &&
    !(barWidth > 0 && barWidth <= CONTEXTUAL_HEADER_DESKTOP_BREAKPOINT);
  return (
    <Col
      onLayout={(event) => {
        setBarWidth(event.nativeEvent.layout.width);
      }}
    >
      {showStandard ? (
        <AppTopBar {...standard} />
      ) : (
    <PageContentColumn>
      <Row middle gap="m">
        {/* The back link is centered in the bar row through this
            wrapper (#974, Stephen's 2026-12-10 change request on
            PR #1187: "Vertical alignment is off"): BackLink pins
            itself to the cross-axis start (alignSelf flex-start,
            44px tall), while the share/favorite ghost buttons are
            56px icon boxes — so in a 56px row the unwrapped link
            sat 6px above the title and icons, which the row
            centers. The wrapper is a centered flex item whose
            height is the link's own 44px, so the link's content
            centers on the bar's midline like everything else. */}
        <Row middle>
          {back.href === undefined ? (
            <BackLink
              onPress={back.onPress}
              {...(back.label === undefined ? null : { label: back.label })}
            />
          ) : (
            <BackLink
              href={back.href}
              {...(back.label === undefined ? null : { label: back.label })}
            />
          )}
        </Row>
        {/* The direction's bar title (#974, Stephen's 2026-12-10
            production confirmation): a modest UI-sans label, not a
            page heading — the `heading` variant's 3xl serif display
            treatment is the font-size/family mismatch Stephen
            flagged against the direction image, whose "Recipe"
            title is a semibold sans at body scale. */}
        <Text
          fontSize={tokens.typography.fontSize.lg}
          fontWeight={tokens.typography.fontWeight.semibold}
        >
          {title}
        </Text>
        {share !== undefined || favorite !== undefined ? (
          // eslint-disable-next-line design-system/no-margin-spacing -- the auto left margin pushes the icon actions to the bar's end — alignment within a row, not space between items (the standard bar's actions-row pattern).
          <Row middle gap="s" marginLeft="auto">
            {share ? (
              <Button
                ghost
                icon="share"
                accessibilityLabel={share.accessibilityLabel ?? "Share"}
                onPress={share.onPress}
              />
            ) : null}
            {favorite ? (
              <Button
                ghost
                icon="favorite"
                selected={favorite.isFavorite}
                accessibilityLabel={
                  favorite.accessibilityLabel ??
                  (favorite.isFavorite ? "Remove from favorites" : "Add to favorites")
                }
                onPress={favorite.onPress}
              />
            ) : null}
          </Row>
        ) : null}
      </Row>
    </PageContentColumn>
      )}
    </Col>
  );
}

export type AppTopBarProps = {
  /** The brand at the bar's left. */
  brand: AppTopBarBrand;
  /** The nav items, in display order. Omit for a brand-only bar. */
  navItems?: AppTopBarNavItem[];
  /** The nav list's accessible name (e.g. "Eciperay sections"). */
  navLabel?: string;
  /** The active nav item's id, or null when no item is current. */
  activeItemId?: string | null;
  /**
   * The header search, as data (#542): when supplied, the bar
   * renders the DS SearchField between the nav and the actions
   * inside a search landmark. Omit or pass null for no search —
   * the bar renders exactly as before.
   */
  search?: AppTopBarSearch | null;
  /** The header actions at the bar's right, in display order. */
  actions?: AppTopBarAction[];
};

/**
 * The one header height (#1066 review round 2): every box in
 * the bar — nav items, the brand, the header buttons, the
 * profile avatar link — is 48px tall (the Button md frame
 * height), and the bar row centers them all, so every glyph
 * in the header shares one vertical axis.
 */
const APP_TOP_BAR_HEIGHT = 48;

const navItemFrameStyles = {
  // The anchor must be a real flex box for its centering to
  // apply (#1066 review round 2: without `display: "flex"`
  // the Tamagui Anchor lays its content out as text, so the
  // glyph sat at the frame's top — the nav icons read as
  // vertically mis-aligned against the brand and the
  // right-hand icons, whose frames are flex).
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  gap: tokens.spacing[2],
  paddingHorizontal: tokens.spacing[3],
  paddingVertical: tokens.spacing[2],
  minHeight: APP_TOP_BAR_HEIGHT,
  justifyContent: "center",
  borderRadius: "$radiusMd",
} as const;

/**
 * The profile avatar link's web frame (#1066 review round 2):
 * a 48px circular link box centering the Avatar, so the
 * avatar shares the header's one vertical axis; the active
 * item takes the subtle fill behind the avatar.
 */
const StyledProfileLink = styled(Anchor, {
  name: "AppTopBarProfileLink",
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  minHeight: APP_TOP_BAR_HEIGHT,
  minWidth: APP_TOP_BAR_HEIGHT,
  paddingHorizontal: tokens.spacing[1],
  borderRadius: tokens.radii.full,
  textDecorationLine: "none",

  variants: {
    active: {
      true: {
        backgroundColor: "$primarySubtle",
      },
    },
  } as const,
});

const StyledNavLink = styled(Anchor, {
  name: "AppTopBarNavLink",
  ...navItemFrameStyles,
  fontSize: tokens.typography.fontSize.md,
  // A web anchor carries the UA link underline; nav labels have
  // none (the Tabs link-tab pin).
  textDecorationLine: "none",

  variants: {
    active: {
      true: {
        backgroundColor: "$primary",
        color: "$onPrimary",
        fontWeight: tokens.typography.fontWeight.semibold,
      },
      false: {
        color: "$textMuted",
        fontWeight: tokens.typography.fontWeight.regular,
      },
    },
    // Icon-only (#1066): the mobile item keeps its 48px touch
    // height but narrows its horizontal padding, so the whole
    // icon row fits a phone-width bar without overflowing into
    // the search trigger and actions beside it.
    iconOnly: {
      true: {
        paddingHorizontal: tokens.spacing[1],
      },
    },
  } as const,
});

/**
 * The web nav item's inner layout (#627): a centered column
 * stack — glyph over label — inside the anchor. The glyph and
 * the raw label string must NOT be direct children of the
 * anchor: a raw text child is laid out inline, not as a flex
 * item, so the glyph landed left of the label's center by an
 * amount that varied with label width. Inside this stack both
 * are real flex items sharing one centered axis. #746 (Option
 * B): the stack is a Col rendered inline at the use site —
 * `center middle gap="xs"` — no styled root.
 */

/**
 * The concrete glyph inks for nav items: the label's theme
 * colors resolved through the active theme (the glyph renders
 * in SVG, where theme token strings do not resolve), with the
 * same fallbacks Tabs' glyph ink uses. Active items take the
 * on-primary role (their label sits on the primary fill);
 * inactive items take $textMuted, their label's color.
 */
function useNavGlyphInks(): { active: string; inactive: string } {
  const theme = useTheme();
  const roleValue = (key: string): string | undefined => {
    const variable = theme[key];
    return typeof variable?.val === "string" ? variable.val : undefined;
  };
  return {
    active: roleValue("onPrimary") ?? "#ffffff",
    inactive: roleValue("textMuted") ?? tokens.colors.gray.gray10,
  };
}

function NavItem({
  item,
  active,
  glyphInks,
  iconOnly,
}: {
  item: AppTopBarNavItem;
  active: boolean;
  glyphInks: { active: string; inactive: string };
  iconOnly: boolean;
}) {
  const Glyph = item.kind === undefined ? undefined : iconsByName[navItemIconsByKind[item.kind]];
  const glyph = Glyph ? (
    <Glyph size={20} color={active ? glyphInks.active : glyphInks.inactive} />
  ) : null;
  // Icon-only (#1066) hides the visible label; the label stays
  // the item's accessible name on both platforms. An item with
  // no glyph keeps its label — icon-only must never leave a
  // link with nothing visible.
  const showLabel = !iconOnly || glyph === null;
  if (isWeb) {
    return (
      <StyledNavLink
        href={item.href}
        active={active}
        iconOnly={iconOnly}
        cursor="web:pointer"
        {...platformAccessibilityProps({
          accessibilityRole: "link",
          accessibilityLabel: item.label,
        })}
        {...{ "aria-current": active ? ("page" as const) : undefined }}
      >
        <Col center middle gap="xs">
          {glyph}
          {showLabel ? (
            <Text
              style={{
                color: active ? "$onPrimary" : "$textMuted",
                fontWeight: active
                  ? tokens.typography.fontWeight.semibold
                  : tokens.typography.fontWeight.regular,
                // A nav label never wraps (#1066 review round:
                // at 869px the two-word labels wrapped mid-item
                // and read as broken); below the compact
                // breakpoint the item is icon-only instead.
                whiteSpace: "nowrap",
              }}
            >
              {item.label}
            </Text>
          ) : null}
        </Col>
      </StyledNavLink>
    );
  }
  return (
    // The native item frame (#746, Option B): the nav item
    // frame geometry as Row props — centered row, 8px gap,
    // 12px/8px padding, the 48px minimum height, the medium
    // radius, positioned for the LinkOverlay stretched over it;
    // the active item takes the primary fill. No styled root.
    <Row
      middle
      center
      gap="s"
      px={iconOnly ? "xs" : "m"}
      py="s"
      minHeight={APP_TOP_BAR_HEIGHT}
      borderRadius="$radiusMd"
      position="relative"
      {...(active ? { backgroundColor: "$primary" } : null)}
    >
      {glyph}
      {showLabel ? (
        <Text
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{
            color: active ? "$onPrimary" : "$textMuted",
            fontWeight: active
              ? tokens.typography.fontWeight.semibold
              : tokens.typography.fontWeight.regular,
          }}
        >
          {item.label}
        </Text>
      ) : null}
      <LinkOverlay
        href={item.href}
        accessibilityRole="link"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: active }}
      />
    </Row>
  );
}

/**
 * The profile nav item as an Avatar link (#1066 review round
 * 2): the item leaves the centered nav list and renders in
 * the right-hand group where sign-out used to sit, as a real
 * link (#248) carrying the DS Avatar — the host's avatar
 * name/image when supplied, the item label otherwise — in
 * the bar's one 48px box, so the avatar shares the header's
 * vertical axis. The item's label is the link's accessible
 * name; the active item takes the subtle fill.
 */
function ProfileAvatarLink({ item, active }: { item: AppTopBarNavItem; active: boolean }) {
  const avatar = (
    <Avatar
      name={item.avatarName ?? item.label}
      size={32}
      {...(item.avatarSrc === undefined ? null : { src: item.avatarSrc })}
    />
  );
  if (isWeb) {
    return (
      <StyledProfileLink
        href={item.href}
        active={active}
        cursor="web:pointer"
        {...platformAccessibilityProps({
          accessibilityRole: "link",
          accessibilityLabel: item.label,
        })}
        {...{ "aria-current": active ? ("page" as const) : undefined }}
      >
        {avatar}
      </StyledProfileLink>
    );
  }
  return (
    <Row
      middle
      center
      minHeight={APP_TOP_BAR_HEIGHT}
      px="xs"
      borderRadius={tokens.radii.full}
      position="relative"
      {...(active ? { backgroundColor: "$primarySubtle" } : null)}
    >
      {avatar}
      <LinkOverlay
        href={item.href}
        accessibilityRole="link"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: active }}
      />
    </Row>
  );
}

/**
 * The bar width at or below which the mobile layout (#1066)
 * engages — the BigFooter named mobile breakpoint (#410): at
 * 640px and below the labeled desktop composition cannot fit
 * one row, so the bar switches form instead of wrapping.
 */
const APP_TOP_BAR_MOBILE_BREAKPOINT = 640;

/**
 * The bar width at or below which the COMPACT form (#1066
 * review round) engages: nav items render icon-only and
 * icon-carrying header actions render icon-only. At 869px the
 * labeled nav items started wrapping and at 745px a labeled
 * Sign out overlapped the nav — the labeled composition stops
 * fitting well above the mobile breakpoint, so the compact
 * tier covers tablet widths too. The mobile tier's own
 * switches (wordmark hiding, collapsing search) still engage
 * only at the mobile breakpoint.
 */
const APP_TOP_BAR_COMPACT_BREAKPOINT = 920;

/**
 * One header action in the right-hand group (#1066 review
 * round): the link form for an href action (its content is
 * its label text — the Button link form's rule); for a
 * callback action, icon + label at desktop widths, icon-only
 * at compact widths when the action carries an icon (the
 * label stays the accessible name), and the plain labeled
 * button when it does not.
 */
function HeaderAction({ action, compact }: { action: AppTopBarAction; compact: boolean }) {
  if (action.href !== undefined) {
    return (
      <Button ghost href={action.href}>
        {action.label}
      </Button>
    );
  }
  if (action.icon !== undefined && compact) {
    return (
      <Button ghost icon={action.icon} accessibilityLabel={action.label} onPress={action.onPress} />
    );
  }
  if (action.icon !== undefined) {
    return (
      <Button ghost icon={action.icon} onPress={action.onPress}>
        {action.label}
      </Button>
    );
  }
  return (
    <Button ghost onPress={action.onPress}>
      {action.label}
    </Button>
  );
}

/** The shared top bar: brand, nav links, optional header search, and header actions. */
export function AppTopBar({
  brand,
  navItems,
  navLabel,
  activeItemId,
  search,
  actions,
}: AppTopBarProps) {
  const glyphInks = useNavGlyphInks();
  const [barWidth, setBarWidth] = useState(0);
  const [searchExpanded, setSearchExpanded] = useState(false);
  // The expanded search's animated width (#1066 review round):
  // 0 while closed, "100%" once open — the overlay's CSS width
  // transition animates between the two, growing the field
  // from zero width to full width (and, on blur, shrinking it
  // back before unmount). The field row inside keeps the bar's
  // measured pixel width, so the transition reveals the field
  // instead of reflowing it.
  const [searchOverlayWidth, setSearchOverlayWidth] = useState<number | string>(0);
  const searchCollapseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<TamaguiElement>(null);
  const isMobile = barWidth > 0 && barWidth <= APP_TOP_BAR_MOBILE_BREAKPOINT;
  const isCompact = barWidth > 0 && barWidth <= APP_TOP_BAR_COMPACT_BREAKPOINT;
  const hasSearch = search !== undefined && search !== null;
  const searchCollapsed = isMobile && hasSearch && !searchExpanded;
  const hideWordmark = isMobile && brand.mark !== undefined;
  // The profile item (#1066 review round 2) leaves the nav
  // list for the right-hand group, where it renders as an
  // Avatar link; every other item stays in the centered list.
  const profileItem = navItems?.find((item) => item.kind === "profile");
  const centeredNavItems = navItems?.filter((item) => item.kind !== "profile");
  const showRightGroup =
    searchCollapsed || (actions !== undefined && actions.length > 0) || profileItem !== undefined;

  useEffect(() => {
    if (isMobile && searchExpanded) {
      const input = searchInputRef.current as { focus?: () => void } | null;
      input?.focus?.();
      // Open on the next frame at full width: the overlay
      // mounts at zero width, so this flip is the expansion
      // animation's start-to-end (#1066 review round).
      const frame = setTimeout(() => {
        setSearchOverlayWidth("100%");
      }, 30);
      return () => {
        clearTimeout(frame);
      };
    }
    setSearchOverlayWidth(0);
  }, [isMobile, searchExpanded]);

  useEffect(
    () => () => {
      if (searchCollapseTimer.current !== null) {
        clearTimeout(searchCollapseTimer.current);
      }
    },
    [],
  );

  const openSearch = () => {
    if (searchCollapseTimer.current !== null) {
      clearTimeout(searchCollapseTimer.current);
      searchCollapseTimer.current = null;
    }
    setSearchExpanded(true);
  };

  const closeSearch = () => {
    // Shrink first, unmount when the spring has settled: the
    // collapse animates back to the icon instead of snapping.
    setSearchOverlayWidth(0);
    searchCollapseTimer.current = setTimeout(() => {
      setSearchExpanded(false);
    }, 340);
  };

  const searchFieldProps = {
    grow: true,
    value: search?.value ?? "",
    onChangeText: search?.onValueChange ?? (() => { /* no search supplied */ }),
    onSubmitEditing: search?.onSubmit ?? (() => { /* no search supplied */ }),
    ...(search?.searchHelp === undefined ? null : { searchHelp: search.searchHelp }),
    ...(search?.placeholder === undefined ? null : { placeholder: search.placeholder }),
    ...platformAccessibilityProps({ accessibilityLabel: search?.label ?? "" }),
  } as const;

  // Desktop content column (#628): the bar's content — brand,
  // nav, search, actions — constrains to the same centered
  // 1200px column as the page body (PageContentColumn), so the
  // header aligns with the content below it. The bar has no
  // background/frame of its own, so wrapping its row is the
  // whole constraint; on native the column is a pass-through.
  return (
    <PageContentColumn>
      <Row
        middle
        gap={isMobile ? "s" : "m"}
        position="relative"
        minHeight={APP_TOP_BAR_HEIGHT}
        onLayout={(event) => {
          setBarWidth(event.nativeEvent.layout.width);
        }}
      >
        {brand.href === undefined ? brand.mark === undefined ? (
          <Row middle minHeight={APP_TOP_BAR_HEIGHT}>
            <Text variant="heading">{brand.label}</Text>
          </Row>
        ) : (
          <Row middle gap="s" minHeight={APP_TOP_BAR_HEIGHT}>
            <BrandMark mark={brand.mark} size={28} />
            {hideWordmark ? null : <Text variant="heading">{brand.label}</Text>}
          </Row>
        ) : (
          <BrandLink
            label={brand.label}
            href={brand.href}
            hideLabel={hideWordmark}
            {...(brand.mark === undefined ? null : { mark: brand.mark })}
          />
        )}
        {centeredNavItems !== undefined && centeredNavItems.length > 0 ? (
          // The nav list (#564, #1066): ONE row that never
          // wraps — the list shrinks (flexShrink + minWidth 0)
          // so its items stay inside the bar instead of
          // pushing the actions off it, and below the mobile
          // breakpoint the items render icon-only so the row
          // fits. #746 (Option B): the geometry is Row props
          // at the use site — no styled root. Review round 2:
          // the list is CENTERED in the space between the
          // brand and the right-hand group — it grows to fill
          // that space and centers its items in it, at every
          // width, so the leftover space splits evenly on both
          // sides of the nav instead of sitting right of it.
          <Row
            shrink
            grow
            center
            middle
            gap="xs"
            minWidth={0}
            {...navigationRoleProps}
            {...platformAccessibilityProps({ accessibilityLabel: navLabel })}
          >
            {centeredNavItems.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                active={item.id === activeItemId}
                glyphInks={glyphInks}
                iconOnly={isCompact}
              />
            ))}
          </Row>
        ) : null}
        {hasSearch && !isMobile ? (
          // The desktop search field (#542, #1066 review
          // round 2): part of the right-hand side, at a
          // bounded width — it no longer grows into the
          // leftover space, so the nav can center in the space
          // between the brand and this search/actions group.
          // It still shrinks (minWidth 0) at tight widths.
          <Row
            shrink
            minWidth={0}
            style={{ width: 224 }}
            {...platformAccessibilityProps({ accessibilityRole: "search" })}
          >
            <SearchField {...searchFieldProps} />
          </Row>
        ) : null}
        {showRightGroup ? (
          // The right-hand group (#1066 review rounds): the
          // collapsed search trigger sits WITH the header
          // actions, right-aligned at the bar's end, in the
          // same 48px Button geometry — so the search glyph
          // shares the other icons' vertical axis and box
          // instead of floating on its own beside the nav.
          // Review round 2: the profile Avatar link closes
          // the group, where sign-out used to sit.
          // eslint-disable-next-line design-system/no-margin-spacing -- #209 exemption pattern: the auto left margin pushes the right-hand group to the end of the top-bar row — alignment within a row, not space between items.
          <Row middle gap="s" marginLeft="auto">
            {searchCollapsed ? (
              <Row {...platformAccessibilityProps({ accessibilityRole: "search" })}>
                <Button
                  ghost
                  icon="search"
                  accessibilityLabel={search.label}
                  onPress={openSearch}
                />
              </Row>
            ) : null}
            {actions?.map((action) => (
              <HeaderAction key={action.id} action={action} compact={isCompact} />
            ))}
            {profileItem === undefined ? null : (
              <ProfileAvatarLink item={profileItem} active={profileItem.id === activeItemId} />
            )}
          </Row>
        ) : null}
        {isMobile && searchExpanded && hasSearch ? (
          // The expanded search (#1066, review round): an
          // overlay that ANIMATES from zero width to the full
          // bar width on the medium spring (its width state
          // flips a frame after mount, and back to zero before
          // unmount on blur), covering the brand, nav, and
          // actions while open. The field inside renders in its
          // embedded form — no border, background, or focus
          // outline of its own; the overlay owns the surface.
          <Col
            middle
            position="absolute"
            zIndex={2}
            backgroundColor="$background"
            overflow="hidden"
            style={{
              top: 0,
              left: 0,
              bottom: 0,
              width: searchOverlayWidth,
              // The expansion animation (#1066 review round):
              // the width state flips 0 -> 100% a frame after
              // mount (and back before unmount), and this
              // transition — a slight-overshoot ease, the
              // bounce Stephen asked for — is what animates
              // between them on web. (Col forwards no width
              // prop of its own — #746's subset has none — so
              // the animated width rides the style channel,
              // like this overlay's position offsets already
              // did.) On native the width flips without the
              // transition; the overlay still covers the bar.
              transition: "width 320ms cubic-bezier(0.34, 1.3, 0.64, 1)",
            }}
          >
            <Row
              grow
              shrink
              px="s"
              style={{ width: barWidth }}
              {...platformAccessibilityProps({ accessibilityRole: "search" })}
            >
              <SearchField
                ref={searchInputRef}
                embedded
                {...searchFieldProps}
                onBlur={closeSearch}
              />
            </Row>
          </Col>
        ) : null}
      </Row>
    </PageContentColumn>
  );
}

/**
 * One tab-root header toggle (#1311): a header action that
 * acts in place — the deck toggle is the first adopter — so it
 * is a callback (#248), never an href. The glyph is named as
 * data from the DS icon registry (the header action contract);
 * `selected` is the host's toggle state as data — the bar
 * renders the toggle treatment and never holds the state.
 */
export type AppTopBarRootHeaderToggle = {
  /** The toggle's identity (its list key). */
  id: string;
  /** The toggle's visible label — also its accessible name. */
  label: string;
  /** The toggle acts in place (#248): it renders the button form. */
  onPress: () => void;
  /** The toggle's glyph, named as data from the DS icon registry; omit for a label-only toggle. */
  icon?: IconName;
  /** The host's toggle state as data: true renders the selected (pressed) treatment. Omit for a plain action. */
  selected?: boolean;
};

/**
 * The root-surface header (#1311): the native shell's slot for
 * a TAB ROOT's header actions. A tab root (Eciperay's
 * RecipesList is the first) has no standard top bar on native —
 * the shell renders the bottom tab bar instead — so its header
 * actions had nowhere native to live: the host kept the
 * react-navigation library header on that one root, carrying
 * its expanding search and its deck toggle, and the #1057
 * boundary rule (no navigation library's default bar) failed
 * there. This bar is that slot, DS-rendered from data exactly
 * like the standard and contextual bars: the host supplies the
 * root's title, its header search (the same `AppTopBarSearch`
 * data the standard bar takes — one search state per page,
 * #973), and its toggles as data; the bar owns the rendering.
 * The host's AppShellPage composes it on tab roots, so the
 * library header can retire there.
 *
 * The search follows the standard bar's mobile pattern
 * (#1066): collapsed, it is a search-icon trigger in the
 * right-hand group (after the toggles, the host header's
 * order); tapped, the field replaces the bar's row, focused
 * on open; on blur it collapses back to the trigger. The
 * expansion state is the bar's own; the host's search data
 * contract is unchanged. A root with no search renders its
 * title and toggles alone.
 */
export type AppTopBarRootHeader = {
  /** The tab root's title (e.g. "Recipes"), at the bar's left. */
  title: string;
  /**
   * The root's header search, as data (the standard bar's
   * `AppTopBarSearch` contract): when supplied, the bar renders
   * the expanding search described above. Omit or pass null
   * for no search.
   */
  search?: AppTopBarSearch | null;
  /** The root's header toggles, in display order (e.g. the discovery deck toggle). Omit for none. */
  toggles?: AppTopBarRootHeaderToggle[];
};

/** One root-header toggle: a ghost Button — icon + label when it carries a glyph, label alone when it does not, with the toggle treatment when the host passes `selected`. */
function RootHeaderToggle({ toggle }: { toggle: AppTopBarRootHeaderToggle }) {
  if (toggle.icon !== undefined) {
    return (
      <Button
        ghost
        icon={toggle.icon}
        onPress={toggle.onPress}
        {...(toggle.selected === undefined ? null : { selected: toggle.selected })}
      >
        {toggle.label}
      </Button>
    );
  }
  return (
    <Button
      ghost
      onPress={toggle.onPress}
      {...(toggle.selected === undefined ? null : { selected: toggle.selected })}
    >
      {toggle.label}
    </Button>
  );
}

/**
 * The tab root's native header bar (#1311): title at the left,
 * the root's toggles and the collapsed search trigger in the
 * right-hand group on the bar's one 48px axis, and the
 * expanded search field in the row's place while it is open.
 * Rendered by the host's AppShellPage when it supplies
 * root-header data for a tab root.
 */
export function RootHeaderBar({ header }: { header: AppTopBarRootHeader }) {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const searchInputRef = useRef<TamaguiElement>(null);
  const { title, search, toggles } = header;
  const searchData = search === undefined || search === null ? null : search;

  useEffect(() => {
    if (searchExpanded) {
      const input = searchInputRef.current as { focus?: () => void } | null;
      input?.focus?.();
    }
  }, [searchExpanded]);

  if (searchExpanded && searchData !== null) {
    return (
      <PageContentColumn>
        <Row middle minHeight={APP_TOP_BAR_HEIGHT} {...platformAccessibilityProps({ accessibilityRole: "search" })}>
          <SearchField
            ref={searchInputRef}
            grow
            value={searchData.value}
            onChangeText={searchData.onValueChange}
            onSubmitEditing={searchData.onSubmit}
            onBlur={() => {
              setSearchExpanded(false);
            }}
            {...(searchData.searchHelp === undefined ? null : { searchHelp: searchData.searchHelp })}
            {...(searchData.placeholder === undefined ? null : { placeholder: searchData.placeholder })}
            {...platformAccessibilityProps({ accessibilityLabel: searchData.label })}
          />
        </Row>
      </PageContentColumn>
    );
  }

  return (
    <PageContentColumn>
      <Row middle gap="m" minHeight={APP_TOP_BAR_HEIGHT}>
        <Text
          fontSize={tokens.typography.fontSize.lg}
          fontWeight={tokens.typography.fontWeight.semibold}
        >
          {title}
        </Text>
        {toggles !== undefined && toggles.length > 0 ? (
          // eslint-disable-next-line design-system/no-margin-spacing -- the auto left margin pushes the right-hand group to the bar's end — alignment within a row, not space between items (the standard bar's actions-row pattern).
          <Row middle gap="s" marginLeft="auto">
            {toggles.map((toggle) => (
              <RootHeaderToggle key={toggle.id} toggle={toggle} />
            ))}
            {searchData !== null ? (
              <Button
                ghost
                icon="search"
                accessibilityLabel={searchData.label}
                onPress={() => {
                  setSearchExpanded(true);
                }}
              />
            ) : null}
          </Row>
        ) : searchData !== null ? (
          // eslint-disable-next-line design-system/no-margin-spacing -- the auto left margin pushes the search trigger to the bar's end — alignment within a row, not space between items (the standard bar's actions-row pattern).
          <Row middle marginLeft="auto">
            <Button
              ghost
              icon="search"
              accessibilityLabel={searchData.label}
              onPress={() => {
                setSearchExpanded(true);
              }}
            />
          </Row>
        ) : null}
      </Row>
    </PageContentColumn>
  );
}
