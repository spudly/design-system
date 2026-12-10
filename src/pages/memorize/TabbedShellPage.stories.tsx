/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
/* eslint-disable @typescript-eslint/no-deprecated -- TabbedShellPage is deprecated for hosts (#1181); its own stories still document and exercise the legacy page for hosts that have not migrated yet */
import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Card } from "../../widgets/layout/Card.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Text } from "../../widgets/data/Text.js";
import { memorizeInstallBannerFixture } from "../shared/fixtures/memorizeInstallBannerFixture.js";
import { shellConsentBannerFixture } from "../shared/fixtures/shellConsentBannerFixture.js";

import { TabbedShellPage, type TabbedShellPageTab } from "./TabbedShellPage.js";

/**
 * Deprecated: TabbedShellPage is deprecated since #1181 —
 * AppShellPage is the one shell (its tabBar contract carries
 * the immersive presentation). These stories remain only to
 * document the legacy page for hosts that have not migrated
 * yet; do not model new work on them.
 *
 * Stories for TabbedShellPage (#438 Part 5) — the tabbed app
 * shell Memorize's hosts hand-rolled before the frame existed.
 * The tab set, labels, and list label are Memorize's real shell
 * values (packages/web/src/App.tsx); the tab surfaces are static
 * stand-ins composed from DS components, the way the app's tab
 * hosts slot DS pages into the frame. The frame matches the
 * other page stories: a phone viewport (430×844) by default, so
 * Chromatic screenshots are deterministic, theme pinned to
 * Quiet Dawn, Memorize's brand.
 */
const meta: Meta<typeof TabbedShellPage> = {
  title: "Pages/Memorize/TabbedShellPage",
  component: TabbedShellPage,
  globals: { theme: "light_quietDawn" },
};

export default meta;
type Story = StoryObj<typeof TabbedShellPage>;

function VersesContent() {
  return (
    <>
      <SectionCard title="Continue">
        <Text variant="subheading">Alma 37:37</Text>
        <Text variant="verse">
          Counsel with the Lord in all thy doings, and he will direct thee for good.
        </Text>
      </SectionCard>
      <Card>
        <Text variant="subheading">Mosiah 2:17</Text>
        <Text variant="hint">In the service of your fellow beings</Text>
      </Card>
      <Card>
        <Text variant="subheading">Ether 12:27</Text>
        <Text variant="hint">Weakness become strong</Text>
      </Card>
    </>
  );
}

function SearchContent() {
  return (
    <SectionCard title="Search">
      <Text>Search the standard works by reference or text.</Text>
    </SectionCard>
  );
}

function ReviewContent() {
  return (
    <SectionCard title="Review">
      <Text>Verses due for review appear here.</Text>
    </SectionCard>
  );
}

function SettingsContent() {
  return (
    <SectionCard title="Settings">
      <Text>Memorization preferences and account settings.</Text>
    </SectionCard>
  );
}

const memorizeTabs: TabbedShellPageTab[] = [
  { id: "verses", type: "verses", label: "My verses", content: <VersesContent /> },
  { id: "search", type: "find", label: "Search", content: <SearchContent /> },
  { id: "review", type: "review", label: "Review", content: <ReviewContent /> },
  { id: "settings", type: "settings", label: "Settings", content: <SettingsContent /> },
];

/** The Memorize shell as the app renders it: typed tabs (#1181) with DS glyphs, tab state host-held. */
function TabbedShellDemo() {
  const [activeTabId, setActiveTabId] = useState<string | null>("verses");
  return (
    <TabbedShellPage
      title="Memorize"
      tabsLabel="Memorize sections"
      tabs={memorizeTabs}
      activeTabId={activeTabId}
      onTabSelect={setActiveTabId}
    />
  );
}

export const TabbedShell: Story = {
  render: () => (
    <>
      <TabbedShellDemo />
    </>
  ),
};

/** Tabs whose ids the page knows render the page's own glyph left of the label (#880). */
function IconTabsDemo() {
  const [activeTabId, setActiveTabId] = useState<string | null>("home");
  return (
    <TabbedShellPage
      title="Tabbed app"
      tabsLabel="App sections"
      tabs={[
        { id: "home", label: "Home", content: <VersesContent /> },
        { id: "meals", label: "Meals", content: <SearchContent /> },
        { id: "recipes", label: "Recipes", content: <ReviewContent /> },
        { id: "profile", label: "Profile", content: <SettingsContent /> },
      ]}
      activeTabId={activeTabId}
      onTabSelect={setActiveTabId}
    />
  );
}

export const IconTabs: Story = {
  render: () => (
    <>
      <IconTabsDemo />
    </>
  ),
};

/** A child that suspends the way a pending lazy chunk does. */
function PendingContent(): never {
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- throwing a promise is the React Suspense protocol this fixture simulates
  throw new Promise(() => {
    /* noop */
  });
}

/** The active tab's chunk is still loading: the slot shows the DS loading state. */
function shellTabs(searchContent: ReactNode) {
  return [
    { id: "verses", label: "My verses", content: <VersesContent /> },
    { id: "search", label: "Search", content: searchContent },
    { id: "review", label: "Review", content: <ReviewContent /> },
    { id: "settings", label: "Settings", content: <SettingsContent /> },
  ];
}

export const LoadingTabContent: Story = {
  render: () => (
    <>
      <TabbedShellPage
        title="Memorize"
        tabsLabel="Memorize sections"
        tabs={shellTabs(<PendingContent />)}
        activeTabId="search"
        onTabSelect={() => {
          /* noop */
        }}
      />
    </>
  ),
};

/** A child that fails the way a rejected lazy chunk import does. */
function FailingContent(): never {
  throw new Error("Failed to fetch dynamically imported module");
}

/**
 * The active tab's chunk failed to load: the internal boundary's
 * fallback (error alert + Reload the app) replaces the surface;
 * the shell and the other tabs stay usable.
 */
export const ChunkFailedTabContent: Story = {
  render: () => (
    <>
      <TabbedShellPage
        title="Memorize"
        tabsLabel="Memorize sections"
        tabs={shellTabs(<FailingContent />)}
        activeTabId="search"
        onTabSelect={() => {
          /* noop */
        }}
        // A no-op reload in Storybook so the fallback stays on
        // screen for inspection instead of reloading the page.
        onReload={() => {
          /* noop */
        }}
      />
    </>
  ),
};

/**
 * The drill case (Memorize's /drill/:id): an override surface
 * replaces the tab content and NO tab is selected.
 */
export const DrillOpen: Story = {
  render: () => (
    <>
      <TabbedShellPage
        title="Memorize"
        tabsLabel="Memorize sections"
        tabs={memorizeTabs}
        activeTabId={null}
        onTabSelect={() => {
          /* noop */
        }}
      >
        <SectionCard title="Drill — Alma 37:37">
          <Text variant="verse">
            Counsel with the Lord in all thy doings, and he will direct thee for ____.
          </Text>
        </SectionCard>
      </TabbedShellPage>
    </>
  ),
};

/** With a non-blocking notice (#765): message only, above the tab content. */
export const WithNotice: Story = {
  render: () => (
    <>
      <TabbedShellPage
        title="Memorize"
        tabsLabel="Memorize sections"
        tabs={memorizeTabs}
        activeTabId="verses"
        onTabSelect={() => {
          /* noop */
        }}
        notice={{ message: "Your verses could not be refreshed." }}
      />
    </>
  ),
};

/** With a notice carrying a recovery action (#765): message plus a retry Button. */
export const WithNoticeAction: Story = {
  render: () => (
    <>
      <TabbedShellPage
        title="Memorize"
        tabsLabel="Memorize sections"
        tabs={memorizeTabs}
        activeTabId="verses"
        onTabSelect={() => {
          /* noop */
        }}
        notice={{
          message: "Your verses could not be refreshed.",
          action: {
            label: "Try again",
            onPress: () => {
              /* noop */
            },
          },
        }}
      />
    </>
  ),
};

/** Consent outstanding (#879): the shell renders the bottom-pinned consent banner itself. */
export const WithConsentBanner: Story = {
  render: () => (
    <>
      <TabbedShellPage
        title="Memorize"
        tabsLabel="Memorize sections"
        tabs={memorizeTabs}
        activeTabId="verses"
        onTabSelect={() => {
          /* noop */
        }}
        consentBanner={shellConsentBannerFixture}
      />
    </>
  ),
};

/** Install prompt not yet dismissed (#879): the shell renders the top-pinned install banner itself. */
export const WithInstallBanner: Story = {
  render: () => (
    <>
      <TabbedShellPage
        title="Memorize"
        tabsLabel="Memorize sections"
        tabs={memorizeTabs}
        activeTabId="verses"
        onTabSelect={() => {
          /* noop */
        }}
        installBanner={memorizeInstallBannerFixture}
      />
    </>
  ),
};

/** The link form: tabs navigate (real hrefs); the host renders the current page as children. */
export const LinkTabs: Story = {
  render: () => (
    <>
      <TabbedShellPage
        variant="link"
        title="Memorize"
        tabsLabel="Memorize sections"
        tabs={[
          { id: "verses", label: "My verses", href: "/verses" },
          { id: "search", label: "Search", href: "/search" },
          { id: "review", label: "Review", href: "/review" },
          { id: "settings", label: "Settings", href: "/settings" },
        ]}
        activeTabId="verses"
      >
        <VersesContent />
      </TabbedShellPage>
    </>
  ),
};
