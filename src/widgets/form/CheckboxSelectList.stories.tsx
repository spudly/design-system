import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";


import { SkeletonOverlayFrame } from "../data/skeletonOverlay.js";

import { CheckboxSelectList } from "./CheckboxSelectList.js";

const meta: Meta<typeof CheckboxSelectList> = {
  title: "Widgets/Form/CheckboxSelectList",
  component: CheckboxSelectList,
};

export default meta;
type Story = StoryObj<typeof CheckboxSelectList>;

const ITEMS = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Beta" },
  { id: "c", label: "Gamma" },
];

export const Default: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [selectedIds, setSelectedIds] = useState<string[]>(["a"]);
    return (
      <CheckboxSelectList
        items={ITEMS}
        selectedIds={selectedIds}
        onToggle={(id) => {
          setSelectedIds((previous) =>
            previous.includes(id) ? previous.filter((entry) => entry !== id) : [...previous, id],
          );
        }}
      />
    );
  },
};

export const Loading: Story = {
  args: { items: [], selectedIds: [], onToggle: () => { /* noop */ }, loading: true },
};

export const Empty: Story = {
  args: { items: [], selectedIds: [], onToggle: () => { /* noop */ } },
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      overlay={
        <CheckboxSelectList items={ITEMS} selectedIds={["a"]} onToggle={() => { /* noop */ }} loading />
      }
    >
      <CheckboxSelectList items={ITEMS} selectedIds={["a"]} onToggle={() => { /* noop */ }} />
    </SkeletonOverlayFrame>
  ),
};

export const WithError: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    return (
      <CheckboxSelectList
        items={ITEMS}
        selectedIds={selectedIds}
        onToggle={(id) => {
          setSelectedIds((previous) =>
            previous.includes(id) ? previous.filter((entry) => entry !== id) : [...previous, id],
          );
        }}
        error="Pick at least one tag."
      />
    );
  },
};
