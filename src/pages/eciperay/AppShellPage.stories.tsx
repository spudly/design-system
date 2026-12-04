/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Card } from "../../widgets/layout/Card.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Text } from "../../widgets/data/Text.js";
import { eciperayFooterFixture } from "../shared/fixtures.js";

import { AppShellPage, type AppShellPageNavItem } from "./AppShellPage.js";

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
  { id: "profile", label: "Profile", href: "/profile", kind: "profile" },
];

const labelOnlyNav: AppShellPageNavItem[] = eciperayNav.map(({ kind: _kind, ...item }) => item);

/** Consent banner data (#879): Eciperay's analytics-consent copy as the host passes it. */
const consentBannerFixture = {
  messageBeforeLink: "We use cookies and analytics as described in our",
  linkLabel: "privacy policy",
  linkHref: "/privacy",
  messageAfterLink: ".",
  onAccept: () => { /* noop */ },
  onDecline: () => { /* noop */ },
};

/** Install banner data (#879): the mobile-app prompt as the host passes it. */
const installBannerFixture = {
  message: "Get the Eciperay app for the best cooking experience.",
  links: [
    { label: "Download on the App Store", href: "/get-the-app" },
    { label: "Get it on Google Play", href: "/get-the-app" },
  ],
  onDismiss: () => { /* noop */ },
};

/** The Eciperay shell as the app renders it: icon nav, Recipes current, account action, footer. */
export const Default: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        actions={[{ id: "sign-out", label: "Sign out", onPress: () => { /* noop */ } }]}
        footer={eciperayFooterFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** Header search supplied (#542): the shell keeps the host's header search as DS chrome. */
export const WithSearch: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        search={{
          label: "Search recipes",
          placeholder: "Search recipes",
          value: "soup",
          onValueChange: () => { /* noop */ },
          onSubmit: () => { /* noop */ },
        }}
        actions={[{ id: "sign-out", label: "Sign out", onPress: () => { /* noop */ } }]}
        footer={eciperayFooterFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** Nav items may omit the icon name — the label alone renders. */
export const NoIcons: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={labelOnlyNav}
        navLabel="Eciperay sections"
        activeItemId="home"
        footer={eciperayFooterFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** The signed-out shell: header actions are links (Sign in / Create account navigate). */
export const LinkActions: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="home"
        actions={[
          { id: "sign-in", label: "Sign in", href: "/sign-in" },
          { id: "create-account", label: "Create account", href: "/sign-up" },
        ]}
        footer={eciperayFooterFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** No footer data supplied: no footer band renders and none is reserved. */
export const NoFooter: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="meals"
        actions={[{ id: "sign-out", label: "Sign out", onPress: () => { /* noop */ } }]}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** With a non-blocking notice (#765): message only, above the content. */
export const WithNotice: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        actions={[{ id: "sign-out", label: "Sign out", onPress: () => { /* noop */ } }]}
        footer={eciperayFooterFixture}
        notice={{ message: "Your profile could not be loaded." }}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** With a notice carrying a recovery action (#765): message plus a retry Button. */
export const WithNoticeAction: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        actions={[{ id: "sign-out", label: "Sign out", onPress: () => { /* noop */ } }]}
        footer={eciperayFooterFixture}
        notice={{
          message: "Your profile could not be loaded.",
          action: { label: "Try again", onPress: () => { /* noop */ } },
        }}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** Consent outstanding (#879): the shell renders the bottom-pinned consent banner itself. */
export const WithConsentBanner: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        actions={[{ id: "sign-out", label: "Sign out", onPress: () => { /* noop */ } }]}
        footer={eciperayFooterFixture}
        consentBanner={consentBannerFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** Install prompt not yet dismissed (#879): the shell renders the top-pinned install banner itself. */
export const WithInstallBanner: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        actions={[{ id: "sign-out", label: "Sign out", onPress: () => { /* noop */ } }]}
        footer={eciperayFooterFixture}
        installBanner={installBannerFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** Both banners visible (#879): the install banner pins to the top, the consent banner to the bottom. */
export const WithBanners: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        actions={[{ id: "sign-out", label: "Sign out", onPress: () => { /* noop */ } }]}
        footer={eciperayFooterFixture}
        consentBanner={consentBannerFixture}
        installBanner={installBannerFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};

/** Native tab bar (#933): the shell renders the bottom tab bar itself from the tabBar data. */
export const WithTabBar: Story = {
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        footer={eciperayFooterFixture}
        tabBar={{
          tabs: [
            { id: "home", label: "Home" },
            { id: "recipes", label: "Recipes" },
            { id: "meals", label: "Meals" },
            { id: "add", label: "Add" },
            { id: "profile", label: "Profile" },
          ],
          activeTabId: "recipes",
          onTabSelect: () => { /* noop */ },
          label: "Eciperay sections",
        }}
      >
        <RecipesContent />
      </AppShellPage>
    </>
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
  render: () => (
    <>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/", mark: "eciperay" }}
        navItems={eciperayNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        footer={eciperayFooterFixture}
        // A no-op reload in Storybook so the fallback stays on
        // screen for inspection instead of reloading the page.
        onReload={() => { /* noop */ }}
      >
        <FailingContent />
      </AppShellPage>
    </>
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
        share: { onPress: () => { /* noop */ } },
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

export const ContextualHeader: Story = {
  render: () => <ContextualHeaderDemo />,
};

/** The contextual header with the favorite already on (host state in). */
export const ContextualHeaderFavorited: Story = {
  render: () => (
    <>
      <AppShellPage
        contextualHeader={{
          title: "Recipe",
          back: { onPress: () => { /* noop */ } },
          share: { onPress: () => { /* noop */ } },
          favorite: { isFavorite: true, onPress: () => { /* noop */ } },
        }}
        footer={eciperayFooterFixture}
      >
        <RecipesContent />
      </AppShellPage>
    </>
  ),
};
