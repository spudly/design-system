import type { Meta, StoryObj } from "@storybook/react";


import { TokenRow } from "./TokenRow.js";
import { SkeletonOverlayFrame } from "./skeletonOverlay.js";

const meta: Meta<typeof TokenRow> = {
  title: "Widgets/Data Display/TokenRow",
  component: TokenRow,
};

export default meta;
type Story = StoryObj<typeof TokenRow>;

export const Default: Story = {
  args: {
    name: "Claude Desktop",
    prefix: "eci_pat_8f3k",
    metaLabel: "Created Oct 2, 2026 · Last used Oct 20, 2026",
    onRevoke: () => { /* noop */ },
  },
};

export const NeverUsed: Story = {
  args: {
    name: "Backup script",
    prefix: "eci_pat_51qd",
    metaLabel: "Created Oct 12, 2026 · Never used",
    onRevoke: () => { /* noop */ },
  },
};

export const Revoked: Story = {
  args: {
    name: "Old laptop",
    prefix: "eci_pat_9zx2",
    metaLabel: "Created Sep 1, 2026 · Last used Sep 30, 2026",
    revoked: true,
    onRevoke: () => { /* noop */ },
  },
};

export const Loading: Story = {
  args: {
    name: "Claude Desktop",
    prefix: "eci_pat_8f3k",
    metaLabel: "Created Oct 2, 2026 · Last used Oct 20, 2026",
    onRevoke: () => { /* noop */ },
    loading: true,
  },
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      overlay={
        <TokenRow
                  name="Claude Desktop"
                  prefix="eci_pat_8f3k"
                  metaLabel="Created Oct 2, 2026 · Last used Oct 20, 2026"
                  onRevoke={() => { /* noop */ }}
                  loading
                />
      }
    >
      <TokenRow
              name="Claude Desktop"
              prefix="eci_pat_8f3k"
              metaLabel="Created Oct 2, 2026 · Last used Oct 20, 2026"
              onRevoke={() => { /* noop */ }}
            />
    </SkeletonOverlayFrame>
  ),
};
