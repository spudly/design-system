/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Card } from "../../widgets/layout/Card.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Text } from "../../widgets/data/Text.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { eciperayInstallBannerFixture } from "../shared/fixtures/eciperayInstallBannerFixture.js";
import { shellConsentBannerFixture } from "../shared/fixtures/shellConsentBannerFixture.js";

import { AppShellPage, type AppShellPageNavItem, type AppShellPageProps } from "./AppShellPage.js";

/**
 * Stories for AppShellPage (#437) — the routed app shell
 * Eciperay's hosts hand-rolled before the frame existed. The
 * brand, nav set, and list label are Eciperay's real shell
 * values (packages/web/src/components/AppShell.tsx: the 7-item
 * nav — Home, Recipes, Meals, Shared with me, Add, Tags,
 * Profile — each a semantic kind + label + route); the page
 * surface is a static stand-in composed from DS components, the
 * way the app slots a DS page into the frame. The frame is the
 * full fluid width (#854, Stephen's direction: the page itself
 * is centered — its content column caps at 1200px and centers
 * via PageContentColumn — with the footer full-width), so
 * Chromatic captures show the shell's true desktop layout
 * instead of a pinned 1024px left-aligned frame; theme pinned
 * to Warm Harvest, Eciperay's brand.
 */
const meta: Meta<typeof AppShellPage> = {
  title: "Pages/Eciperay/AppShellPage",
  component: AppShellPage,
  globals: { theme: "light_warmHarvest" },
  parameters: { dsViewport: "full" },
};

export default meta;
type Story = StoryObj<typeof AppShellPage>;

function RecipesContent() {
  return (
    <>
      <SectionCard title="My recipes">
        <Text variant="subheading">Weeknight chicken</Text>
        <Text variant="hint">Dinner · 35 minutes</Text>
      </SectionCard>
      <Card>
        <Text variant="subheading">Vegetable beef soup</Text>
        <Text variant="hint">Dinner · 1 hour</Text>
      </Card>
    </>
  );
}

const eciperayNav: AppShellPageNavItem[] = [
  { id: "home", label: "Home", href: "/", kind: "home" },
  { id: "recipes", label: "Recipes", href: "/recipes", kind: "recipes" },
  { id: "meals", label: "Meals", href: "/meals", kind: "meals" },
  { id: "shared", label: "Shared with me", href: "/shared", kind: "shared" },
  { id: "add", label: "Add", href: "/add", kind: "add" },
  { id: "tags", label: "Tags", href: "/tags", kind: "tags" },
  { id: "profile", label: "Profile", href: "/profile", kind: "profile", avatarName: "Stephen Sorensen" },
];

const labelOnlyNav: AppShellPageNavItem[] = eciperayNav.map(({ kind: _kind, ...item }) => item);

const signOutActions: NonNullable<AppShellPageProps["actions"]> = [
  {
    id: "sign-out",
    label: "Sign out",
    icon: "signOut" as const,
    onPress: () => {
      /* noop */
    },
  },
];

/**
 * Shared shell rendering for the stories (#979 tranche 2):
 * every story renders the same brand/nav/footer chrome; only
 * the story-specific props differ, passed as `extra`. A key
 * present with an explicit `undefined` value means "omit this
 * prop" (e.g. no actions, no footer) — under
 * exactOptionalPropertyTypes the key must be left off the
 * props object entirely rather than passed through as
 * `undefined`, so `renderShell` builds the optional props by
 * presence, not by spread.
 */
type ShellExtra = {
  [K in keyof AppShellPageProps]?: AppShellPageProps[K] | undefined;
};

function renderShell(extra: ShellExtra = {}, children?: import("react").ReactNode) {
  const has = (key: keyof ShellExtra) => Object.prototype.hasOwnProperty.call(extra, key);
  const props: AppShellPageProps = {
    brand: { label: "Eciperay", href: "/", mark: "eciperay" },
    navItems: extra.navItems ?? eciperayNav,
    navLabel: "Eciperay sections",
    activeItemId: extra.activeItemId ?? "recipes",
    children: children ?? <RecipesContent />,
  };
  const { actions, footer, search, notice, consentBanner, installBanner, tabBar, feedbackBubble, onReload } = extra;
  if (actions !== undefined) props.actions = actions;
  if (footer !== undefined) props.footer = footer;
  else if (!has("footer")) props.footer = eciperayFooterFixture;
  if (search !== undefined) props.search = search;
  if (notice !== undefined) props.notice = notice;
  if (consentBanner !== undefined) props.consentBanner = consentBanner;
  if (installBanner !== undefined) props.installBanner = installBanner;
  if (tabBar !== undefined) props.tabBar = tabBar;
  if (feedbackBubble !== undefined) props.feedbackBubble = feedbackBubble;
  if (onReload !== undefined) props.onReload = onReload;
  return (
    <>
      <AppShellPage {...props} />
    </>
  );
}

/** The Eciperay shell as the app renders it: icon nav centered in the header, Recipes current, Profile as an Avatar link at the bar's right (no sign-out in the header, #1066), footer. */
export const Default: Story = {
  render: () => renderShell(),
};

/** Header search supplied (#542): the shell keeps the host's header search as DS chrome. */
export const WithSearch: Story = {
  render: () =>
    renderShell({
      search: {
        label: "Search recipes",
        placeholder: "Search recipes",
        value: "soup",
        onValueChange: () => {
          /* noop */
        },
        onSubmit: () => {
          /* noop */
        },
      },
    }),
};

/** Nav items may omit the icon name — the label alone renders. */
export const NoIcons: Story = {
  render: () => renderShell({ navItems: labelOnlyNav, activeItemId: "home", actions: undefined }),
};

/** The signed-out shell: header actions are links (Sign in / Create account navigate). */
export const LinkActions: Story = {
  render: () =>
    renderShell({
      activeItemId: "home",
      actions: [
        { id: "sign-in", label: "Sign in", href: "/sign-in" },
        { id: "create-account", label: "Create account", href: "/sign-up" },
      ],
    }),
};

/** No footer data supplied: no footer band renders and none is reserved. */
export const NoFooter: Story = {
  render: () => renderShell({ activeItemId: "meals", footer: undefined }),
};

/** With a non-blocking notice (#765): message only, above the content. */
export const WithNotice: Story = {
  render: () => renderShell({ notice: { message: "Your profile could not be loaded." } }),
};

/** With a notice carrying a recovery action (#765): message plus a retry Button. */
export const WithNoticeAction: Story = {
  render: () =>
    renderShell({
      notice: {
        message: "Your profile could not be loaded.",
        action: {
          label: "Try again",
          onPress: () => {
            /* noop */
          },
        },
      },
    }),
};

/** Consent outstanding (#879): the shell renders the bottom-pinned consent banner itself. */
export const WithConsentBanner: Story = {
  render: () => renderShell({ consentBanner: shellConsentBannerFixture }),
};

/** Install prompt not yet dismissed (#879): the shell renders the top-pinned install banner itself. */
export const WithInstallBanner: Story = {
  render: () => renderShell({ installBanner: eciperayInstallBannerFixture }),
};

/** Both banners visible (#879): the install banner pins to the top, the consent banner to the bottom. */
export const WithBanners: Story = {
  render: () =>
    renderShell({
      consentBanner: shellConsentBannerFixture,
      installBanner: eciperayInstallBannerFixture,
    }),
};

/** Native tab bar (#933): the shell renders the bottom tab bar itself from the tabBar data. */
export const WithTabBar: Story = {
  render: () =>
    renderShell({
      actions: undefined,
      tabBar: {
        tabs: [
          { id: "home", type: "home", label: "Home" },
          { id: "recipes", type: "recipes", label: "Recipes" },
          { id: "meals", type: "meals", label: "Meals" },
          { id: "add", type: "add", label: "Add" },
          { id: "profile", type: "profile", label: "Profile" },
        ],
        activeTabId: "recipes",
        onTabSelect: () => {
          /* noop */
        },
        label: "Eciperay sections",
      },
    }),
};

/**
 * Immersive presentation (#1181): activeTabId null plus an
 * override surface — the tab bar is suppressed and the
 * immersive content (here a memorization drill) replaces
 * the regular content. No tab is selected; the surface
 * exits through its own host callback.
 */
export const ImmersiveTabBar: Story = {
  render: () =>
    renderShell(
      {
        actions: undefined,
        activeItemId: null,
        tabBar: {
          tabs: [
            { id: "verses", type: "verses", label: "My verses" },
            { id: "search", type: "find", label: "Search" },
            { id: "review", type: "review", label: "Review" },
            { id: "settings", type: "settings", label: "Settings" },
          ],
          activeTabId: null,
          onTabSelect: () => {
            /* noop */
          },
          label: "Emindray sections",
          presentation: "immersive",
          immersiveContent: (
            <SectionCard title="Drill">
              <Text variant="subheading">Alma 37:37</Text>
              <Text variant="verse">
                Counsel with the Lord in all thy doings, and he will direct thee for good.
              </Text>
            </SectionCard>
          ),
        },
      },
      <RecipesContent />,
    ),
};

/** A child that fails the way a rejected lazy chunk import does. */
function FailingContent(): never {
  throw new Error("Failed to fetch dynamically imported module");
}

/**
 * The current page's chunk failed to load: the internal
 * boundary's fallback (error alert + Reload the app) replaces
 * the surface; the shell stays usable around it.
 */
export const ChunkFailedContent: Story = {
  render: () =>
    renderShell(
      // A no-op reload in Storybook so the fallback stays on
      // screen for inspection instead of reloading the page.
      {
        actions: undefined,
        onReload: () => {
          /* noop */
        },
      },
      <FailingContent />,
    ),
};

/**
 * The contextual header (#974): the slim bar for detail routes —
 * back link + page title + share / favorite icon actions, no
 * brand, nav, search, or text buttons — over a recipe-detail-like
 * surface. The favorite state is host data: the demo holds it
 * locally the way a host wires its own favorite state through.
 */
function ContextualHeaderDemo() {
  const [isFavorite, setIsFavorite] = useState(false);
  return (
    <AppShellPage
      contextualHeader={{
        title: "Recipe",
        back: { href: "/recipes" },
        share: {
          onPress: () => {
            /* noop */
          },
        },
        favorite: {
          isFavorite,
          onPress: () => {
            setIsFavorite((value) => !value);
          },
        },
      }}
      footer={eciperayFooterFixture}
    >
      <RecipesContent />
    </AppShellPage>
  );
}

export const ContextualHeader: Story = { render: () => <ContextualHeaderDemo /> };

/**
 * The contextual header with the standard header data also
 * supplied (#1069): the host supplies both, unconditionally,
 * and the DS decides which header renders by viewport — at
 * desktop web width the standard brand/nav/actions header
 * renders and the slim bar does not.
 */
function ContextualHeaderWithStandardDemo() {
  const [isFavorite, setIsFavorite] = useState(false);
  return (
    <AppShellPage
      brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
      navItems={eciperayNav}
      navLabel="Eciperay sections"
      activeItemId="recipes"
      actions={signOutActions}
      contextualHeader={{
        title: "Recipe",
        back: { href: "/recipes" },
        share: {
          onPress: () => {
            /* noop */
          },
        },
        favorite: {
          isFavorite,
          onPress: () => {
            setIsFavorite((value) => !value);
          },
        },
      }}
      footer={eciperayFooterFixture}
    >
      <RecipesContent />
    </AppShellPage>
  );
}

/** Contextual + standard data at desktop web width (#1069): the standard header renders. */
export const ContextualHeaderDesktopWeb: Story = {
  parameters: { dsViewport: "desktop" },
  render: () => <ContextualHeaderWithStandardDemo />,
};

/** Contextual + standard data below the desktop breakpoint (#1069): the slim bar renders. */
export const ContextualHeaderMobileWeb: Story = {
  parameters: { dsViewport: "phone" },
  render: () => <ContextualHeaderWithStandardDemo />,
};

/** The contextual header with the favorite already on (host state in). */
export const ContextualHeaderFavorited: Story = {
  render: () => (
    <>
      <AppShellPage
        contextualHeader={{
          title: "Recipe",
          back: {
            onPress: () => {
              /* noop */
            },
          },
          share: {
            onPress: () => {
              /* noop */
            },
          },
          favorite: {
            isFavorite: true,
            onPress: () => {
              /* noop */
            },
          },
        }}
        footer={eciperayFooterFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** Stateful shell carrying the feedback bubble (#1046): the open state lives here the way it lives host-side in the app. */
function ShellWithFeedbackBubble({ initiallyOpen }: { initiallyOpen: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  return renderShell({
    feedbackBubble: {
      open,
      onToggle: () => {
        setOpen((current) => !current);
      },
      children: <Text>The host&apos;s feedback form renders here.</Text>,
    },
  });
}

/** Feedback bubble closed (#1046): the shell renders the floating bubble itself; the host supplies only the form slot and open state. */
export const WithFeedbackBubble: Story = {
  render: () => <ShellWithFeedbackBubble initiallyOpen={false} />,
};

/** Feedback bubble open (#1046): the panel renders the host's form inside the shell-owned chrome. */
export const WithFeedbackBubbleOpen: Story = {
  render: () => <ShellWithFeedbackBubble initiallyOpen={true} />,
};
