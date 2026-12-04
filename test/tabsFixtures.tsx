/**
 * Shared Tabs element fixtures (#979 tranche 3): Tabs.test and
 * navigationLinks each rendered the same link-variant Tabs
 * (verses/search) and button-variant Tabs JSX blocks several
 * times. The element factories live here once (this file's name
 * does not match the test-file pattern); each test keeps its
 * own assertions.
 */
import type { ReactElement } from "react";

type TabsComponent = import("react").ComponentType<Record<string, unknown>>;

const noop = (): void => {
  /* noop */
};

const versesSearchLinkTabs = [
  { value: "verses", label: "My verses", href: "/verses" },
  { value: "search", label: "Search", href: "/search" },
];

export const overviewIngredientsButtonTabs = [
  { value: "overview", label: "Overview" },
  { value: "ingredients", label: "Ingredients" },
];

/** A link-variant Tabs element over the verses/search tabs. */
export function linkTabsElement(
  Tabs: TabsComponent,
  options: { value?: string; label?: string } = {},
): ReactElement {
  return (
    <Tabs
      variant="link"
      tabs={versesSearchLinkTabs}
      value={options.value ?? "verses"}
      {...(options.label === undefined ? {} : { label: options.label })}
    />
  );
}

/** A button-variant Tabs element over caller-supplied tabs. */
export function buttonTabsElement(
  Tabs: TabsComponent,
  options: {
    tabs: { value: string; label: string; icon?: string }[];
    value: string;
    label?: string;
  },
): ReactElement {
  return (
    <Tabs
      tabs={options.tabs}
      value={options.value}
      onValueChange={noop}
      {...(options.label === undefined ? {} : { label: options.label })}
    />
  );
}
