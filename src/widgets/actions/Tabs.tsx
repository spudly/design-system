/* eslint-disable max-lines -- single cohesive tabs component (props, styles, render in one definition); splitting it would scatter one component across files (#902 T4) */
import { Anchor, Tabs as TamaguiTabs, View, isWeb, styled, useTheme } from "tamagui";

import { Row } from "../layout/Row.js";
import type { RowProps } from "../layout/Row.js";
import { Badge } from "../data/Badge.js";
import { iconsByName, type IconName } from "../../icons/iconRegistry.js";
import { tokens } from "../../tokens/tokens.js";
import { navigationRoleProps, platformAccessibilityProps } from "../accessibility.js";
import { Text } from "../data/Text.js";

const listFrameStyles = {
  gap: tokens.spacing[1],
  borderBottomWidth: 1,
  borderBottomColor: "$borderColor",
} as const;

const StyledList = styled(TamaguiTabs.List, {
  name: "TabsList",
  ...listFrameStyles,
  // The list owns the full width of its container (#1182): without
  // an explicit width the row sizes to its tabs' natural content
  // width and overflows a fixed-width bar (e.g. TabBarView's
  // 430px StoryFrame / phone-width surface).
  width: "100%",
  maxWidth: "100%",
});

/**
 * The link variant's list frame (#746, Option B): a Row
 * carrying the shared list frame styles (see listFrameStyles,
 * which the Tabs.List form keeps in its styled config).
 */
function LinkList(props: RowProps) {
  return (
    <Row
      gap="xs"
      borderBottomWidth={1}
      borderBottomColor="$borderColor"
      width="100%"
      maxWidth="100%"
      {...props}
    />
  );
}

/**
 * The tab frame's styling: ONE base shared by the two tab frames
 * Tabs renders, so the variants cannot drift:
 *
 * - `StyledTab` (the button variant): a Tamagui Tabs tab — tablist
 *   semantics from the primitive; activation switches in-page
 *   content through `onValueChange`.
 * - `StyledLinkTab` (the link variant, #248): a Tamagui Anchor with
 *   the same frame — a real `<a href>` on web; on native a press
 *   opens the href through the platform link path (Tamagui's Anchor
 *   calls Linking.openURL internally, so no DS component imports
 *   react-native).
 */
const tabFrameStyles = {
  // Horizontal padding is spacing[1], not [3] (#1182): at [3] a
  // five-tab bar's natural width (tab padding + icon + label)
  // exceeds a phone-width container, so the last tab overflowed
  // the bar's surface. The tighter padding, the tighter
  // icon–label gap on StyledTab, and the shrink rule below let
  // the shipped tab sets fit at full label width.
  paddingHorizontal: tokens.spacing[1],
  paddingVertical: tokens.spacing[2],
  minHeight: 44,
  justifyContent: "center",
  borderBottomWidth: 2,
  borderBottomColor: "transparent",
  // A tab may shrink below its natural content width (#1182):
  // flexShrink 1 + minWidth 0 lets a tab (and, below, its label)
  // compress when the row still exceeds its container, so a
  // row of tabs can never push past the container — the label
  // truncates as the last resort instead of the tab hanging
  // outside the bar. No flexGrow: when the row fits, tabs keep
  // their natural width, exactly as before.
  flexShrink: 1,
  minWidth: 0,
} as const;

const StyledTab = styled(TamaguiTabs.Tab, {
  name: "TabsTab",
  ...tabFrameStyles,

  // The positioning context for a tab's badge (#1310), which
  // overlays the tab's icon corner instead of taking layout
  // width (see ButtonTab).
  position: "relative",

  // Row layout so a tab's optional icon glyph (button variant,
  // #438 Part 5) sits left of its label with the shared item gap;
  // inert for a label-only tab (a single child lays out the same).
  flexDirection: "row",
  alignItems: "center",
  // Tightened from spacing[2] for the #1182 fit (see tabFrameStyles).
  gap: tokens.spacing[1],

  variants: {
    active: {
      true: {
        borderBottomColor: "$primary",
      },
    },
  } as const,
});

const StyledLinkTab = styled(Anchor, {
  name: "TabsLinkTab",
  ...tabFrameStyles,

  // The link tab's label is the anchor's own text (the button
  // variant sets these on its nested Text instead): the DS Text
  // body's size, with the active state carrying the same $link +
  // semibold treatment the button variant's selected label uses.
  fontSize: tokens.typography.fontSize.md,
  // A web anchor carries the UA link underline; the button
  // variant's tab labels have none, and the variants are
  // contracted to look identical (manual Storybook QA finding on
  // PR #283).
  textDecorationLine: "none",

  variants: {
    active: {
      true: {
        borderBottomColor: "$primary",
        color: "$link",
        fontWeight: tokens.typography.fontWeight.semibold,
      },
      false: {
        color: "$textMuted",
        fontWeight: tokens.typography.fontWeight.regular,
      },
    },
  } as const,
});

type TabItem = {
  value: string;
  label: string;
  /**
   * The tab's icon, as a NAME from the design system's semantic
   * icon set (#438 Part 4's registry) — data, never a component:
   * Tabs resolves the name and renders the glyph left of the
   * label, inked to match the label (the active tab's $link,
   * otherwise $textMuted). The glyph is decorative; the label is
   * the tab's accessible name. Button-variant only, mirroring
   * Button's contract: the href (link) form takes no icon (its
   * props omit the slot the way ButtonLinkProps does).
   */
  icon?: IconName;
  /**
   * The tab's accessible name when it must differ from the
   * visible label (#933); omit it and the label names the tab.
   * Button-variant only, like the icon slot.
   */
  accessibilityLabel?: string;
  /**
   * The tab's badge (#1310): a short host-formatted count
   * (e.g. "3", "99+") rendered as the DS Badge pill overlaid
   * on the tab glyph's top-right corner (in flow after the
   * label on a label-only tab), so a section can carry a
   * pending count in the tab bar. The host formats the value — the DS renders the
   * string verbatim and owns no count logic. Omit it and no
   * badge renders. Button-variant only, like the icon slot:
   * the link variant's frame is the anchor's own text.
   */
  badge?: string;
};

type LinkTabItem = {
  value: string;
  label: string;
  /**
   * The tab's destination — a link tab navigates (#248). Native
   * contract (shared by every DS href form): the href is forwarded
   * verbatim to the platform link path (`Linking.openURL`), which
   * requires a scheme-bearing URL an installed app can open — so
   * on native the host passes absolute URLs (the app's deep-link
   * scheme or https URLs); root-relative paths are web-form
   * destinations. The design system has no base URL or router to
   * resolve a relative path against, so composing the
   * per-platform destinations is the host's part of the contract.
   */
  href: string;
};

export type TabsProps =
  | {
      /**
       * Button variant (the default): the tabs switch in-page
       * content — buttons with a callback, per the navigation rule.
       */
      variant?: "button";
      tabs: TabItem[];
      value: string;
      onValueChange: (value: string) => void;
      /** The tab list's accessible name (e.g. "Memorize sections"). */
      label?: string;
    }
  | {
      /**
       * Link variant: the tabs navigate to other pages — links with
       * hrefs, per the navigation rule. `value` names the current
       * page's tab (the host derives it from the route); there is
       * no change callback, because navigation itself is the
       * activation.
       */
      variant: "link";
      tabs: LinkTabItem[];
      value: string;
      onValueChange?: never;
      /** The tab list's accessible name (e.g. "Memorize sections"). */
      label?: string;
    };

/**
 * The concrete ink for a tab glyph: the label's theme color
 * resolved through the active theme (the glyph renders in SVG,
 * where theme token strings do not resolve), with the same
 * fallbacks Button's glyph ink uses. Active tabs take $link,
 * inactive $textMuted — the label's own colors.
 */
function useTabGlyphInks(): { active: string; inactive: string } {
  const theme = useTheme();
  const roleValue = (key: string): string | undefined => {
    const variable = theme[key];
    return typeof variable?.val === "string" ? variable.val : undefined;
  };
  return {
    active: roleValue("link") ?? tokens.colors.primary.primary8,
    inactive: roleValue("textMuted") ?? tokens.colors.gray.gray10,
  };
}

/**
 * Tab navigation in two variants (#248's navigation rule, and
 * Stephen's tabs ruling on it: a tab that navigates to another page
 * is a link; a tab that stays on the same page is a button — like
 * Button and TextLink, the component ships both forms):
 *
 * - Button variant (default): accessible in-page tabs built on
 *   Tamagui Tabs (tablist semantics, arrow-key navigation, and
 *   `aria-selected` come from the primitive). Render panels
 *   conditionally on `value`:
 *
 *     const [tab, setTab] = useState("overview");
 *     <Tabs tabs={[...]} value={tab} onValueChange={setTab} />
 *     {tab === "overview" && <OverviewPanel />}
 *
 * - Link variant (`variant="link"`): each tab is a real anchor
 *   carrying its item's `href` (the platform link path on native),
 *   styled with the same frame and active treatment; the current
 *   page's tab (`value`) is marked `aria-current="page"` on web and
 *   selected on native. Use it for section navigation (the app
 *   sections a tab bar switches between when each is its own page).
 *
 * A button-variant tab may carry an icon NAME (#438 Part 4's
 * registry — see TabItem.icon); the link variant takes no icon,
 * mirroring Button (its href form omits the icon slot). Both
 * variants accept `label`, the tab list's accessible name — the
 * button list exposes it through its tablist role; the link list
 * through the web navigation landmark (navigationRoleProps).
 */
function ButtonTab({
  tab,
  active,
  glyphInks,
}: {
  tab: TabItem;
  active: boolean;
  glyphInks: { active: string; inactive: string };
}) {
  const Glyph = tab.icon === undefined ? undefined : iconsByName[tab.icon];
  return (
    <StyledTab
      value={tab.value}
      active={active}
      // #454: Tamagui's headless useTab puts a generated
      // panel id in every tab's aria-controls, but this
      // widget renders triggers only — no tabpanel ever
      // exists for a consumer to pair with (the id is a
      // per-instance useId value, so a host cannot render
      // a matching panel either). Suppress the dangling
      // reference at the widget level; caller props spread
      // after the primitive's a11y props in Tamagui's Tab,
      // so an explicit undefined wins. Consumers render
      // their panels conditionally on `value` (see the
      // Tabs doc comment) without a controls pairing.
      {...{ "aria-controls": undefined }}
      {...platformAccessibilityProps({
        accessibilityLabel: tab.accessibilityLabel,
      })}
    >
      {Glyph ? (
        // The badge's positioning context (#1310): the pill
        // anchors to the glyph's box, not the tab's, so its
        // overlay lands on the glyph's top-right corner.
        <View position="relative">
          <Glyph size={20} color={active ? glyphInks.active : glyphInks.inactive} />
          {tab.badge === undefined ? null : (
            // The positioning wrapper is a plain View, not the
            // Badge itself: Badge's props are Row's, whose
            // `top`/`right` are boolean alignment flags, not
            // offsets — the offsets live on this wrapper.
            <View position="absolute" top={-8} right={-10}>
              <Badge tone="accent">{tab.badge}</Badge>
            </View>
          )}
        </View>
      ) : null}
      {/* Selected label uses $link, not $primaryEmphasis:
        $primaryEmphasis has no dark variant and drops to
        ~2.3:1 on dark backgrounds, while the dark-aware $link
        holds ≥5:1 in every brand and mode. */}
      <Text
        variant="body"
        numberOfLines={1}
        ellipsizeMode="tail"
        style={{
          flexShrink: 1,
          minWidth: 0,
          fontWeight: active
            ? tokens.typography.fontWeight.semibold
            : tokens.typography.fontWeight.regular,
          color: active ? "$link" : "$textMuted",
        }}
      >
        {tab.label}
      </Text>
      {/* A label-only tab's badge (#1310): with no glyph to
        anchor to, the pill follows the label in flow — a
        label-only tab set is not the width-tight tab-bar
        case, so the in-flow width is affordable here. */}
      {Glyph === undefined && tab.badge !== undefined ? (
        <Badge tone="accent" alignSelf="center">
          {tab.badge}
        </Badge>
      ) : null}
    </StyledTab>
  );
}

export function Tabs(props: TabsProps) {
  const glyphInks = useTabGlyphInks();
  if (props.variant === "link") {
    const { tabs, value, label } = props;
    return (
      <LinkList
        {...navigationRoleProps}
        {...platformAccessibilityProps({ accessibilityLabel: label })}
      >
        {tabs.map((tab) => {
          const active = tab.value === value;
          return (
            <StyledLinkTab
              key={tab.value}
              href={tab.href}
              active={active}
              numberOfLines={1}
              {...(isWeb
                ? { "aria-current": active ? ("page" as const) : undefined }
                : { accessibilityState: { selected: active } })}
            >
              {tab.label}
            </StyledLinkTab>
          );
        })}
      </LinkList>
    );
  }
  const { tabs, value, onValueChange, label } = props;
  return (
    <TamaguiTabs
      value={value}
      onValueChange={onValueChange}
      orientation="horizontal"
      width="100%"
      maxWidth="100%"
    >
      <StyledList {...platformAccessibilityProps({ accessibilityLabel: label })}>
        {tabs.map((tab) => (
          <ButtonTab key={tab.value} tab={tab} active={tab.value === value} glyphInks={glyphInks} />
        ))}
      </StyledList>
    </TamaguiTabs>
  );
}
