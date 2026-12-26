import type { Meta, StoryObj } from "@storybook/react";

import {
  DiscoveryDeckPage,
  DiscoveryDeckToggle,
  type DiscoveryDeckItem,
  type DiscoveryDeckLabels,
} from "./DiscoveryDeckPage.js";

/**
 * Stories for DiscoveryDeckPage (#1312): the discovery swipe
 * deck renders one card at a time from host-supplied data and
 * reports bare intents; the host screen owns the feed, the
 * dwell timing, and the signals. The stories pass a fixture
 * card, the host's English labels, and inert handlers, so the
 * card, loading, error, and exhausted states all render with
 * no network work; the deck's behavior stays covered by the
 * page's tests. These stories are also the on-device Storybook
 * evidence for the deck's native surface (Stephen, 2026-12-25:
 * native surfaces with no headless capture path are covered by
 * their on-device stories).
 */
const meta: Meta<typeof DiscoveryDeckPage> = {
  title: "Pages/Eciperay/DiscoveryDeckPage",
  component: DiscoveryDeckPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof DiscoveryDeckPage>;

const storyItem: DiscoveryDeckItem = {
  id: "recipe-1",
  title: "Pasta Night",
  subtitle: "By Pat Public · ★ 4.5",
  imageUrl: null,
  href: "https://www.eciperay.com/recipe/recipe-1/pasta-night",
};

const storyLabels: DiscoveryDeckLabels = {
  toggle: "Swipe deck",
  close: "Close",
  loading: "Loading recipes…",
  retry: "Try again",
  emptyTitle: "You're all caught up",
  emptyBody: "Save recipes or follow authors to surface more recipes here.",
  view: "View",
  save: "Save",
  notInterested: "Not interested",
  skip: "Skip",
  viewLabel: (title) => `View ${title}`,
  saveLabel: (title) => `Save ${title}`,
  hideLabel: (title) => `Not interested in ${title}`,
  skipLabel: (title) => `Skip ${title}`,
};

const inertHandlers = {
  onRetry: () => {
    // Inert: the story has no feed to retry.
  },
  onLike: () => {
    // Inert: the story has no deck to advance.
  },
  onDislike: () => {
    // Inert: the story has no deck to advance.
  },
  onSkip: () => {
    // Inert: the story has no deck to advance.
  },
  onOpenDetail: () => {
    // Inert: the story has no navigation to open.
  },
  onClose: () => {
    // Inert: the story has no navigation to leave through.
  },
};

export const Card: Story = {
  args: {
    item: storyItem,
    isLoading: false,
    errorMessage: null,
    labels: storyLabels,
    ...inertHandlers,
  },
};

export const Loading: Story = {
  args: {
    item: null,
    isLoading: true,
    errorMessage: null,
    labels: storyLabels,
    ...inertHandlers,
  },
};

export const ErrorState: Story = {
  args: {
    item: null,
    isLoading: false,
    errorMessage: "Couldn't load recipes. Check your connection and try again.",
    labels: storyLabels,
    ...inertHandlers,
  },
};

export const Empty: Story = {
  args: {
    item: null,
    isLoading: false,
    errorMessage: null,
    labels: storyLabels,
    ...inertHandlers,
  },
};

export const Toggle: Story = {
  render: () => <DiscoveryDeckToggle label={storyLabels.toggle} onOpen={() => { /* noop */ }} />,
};
