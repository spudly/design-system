import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { Text } from "../../widgets/data/Text.js";

import { CatalogHeader } from "./CatalogHeader.js";

const meta: Meta<typeof CatalogHeader> = {
  title: "Views/Eciperay/CatalogHeader",
  component: CatalogHeader,
};

export default meta;
type Story = StoryObj<typeof CatalogHeader>;

/**
 * The header's controls slot: since the #973 rework the catalog
 * has no filters bar — filtering lives in the search query — so
 * the demo composes a plain hint line as the child, standing in
 * for whatever a catalog composes under its title.
 */
function HeaderDemo({ loading = false }: { loading?: boolean }) {
  return (
    <CatalogHeader title="Discover recipes" loading={loading}>
      <Text variant="hint">Filter from the search field — try ingredient:chicken.</Text>
    </CatalogHeader>
  );
}

export const Default: Story = {
  render: () => <HeaderDemo />,
};

export const Loading: Story = {
  render: () => <HeaderDemo loading />,
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <YStack position="relative">
      <HeaderDemo />
      <YStack
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.45}
        pointerEvents="none"
      >
        <HeaderDemo loading />
      </YStack>
    </YStack>
  ),
};
