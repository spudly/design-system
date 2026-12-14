import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "../../widgets/actions/Button.js";

import { AuthFormStoryStack, SubmissionsReadout, useAuthFormDemo } from "./authFormStory.js";

const meta: Meta<typeof AuthFormStoryStack> = {
  title: "Views/Eciperay/authFormStory",
  component: AuthFormStoryStack,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AuthFormStoryStack>;

/**
 * The shared auth story scaffolding (#979 final tranche) rendered
 * on its own: the demo hook counts submissions and flips to
 * loading on submit, and the stack shows the count in its
 * readout — the same core every auth form/page story composes.
 */
function Demo({ initialLoading = false }: { initialLoading?: boolean }) {
  const demo = useAuthFormDemo(initialLoading);
  return (
    <AuthFormStoryStack submissions={demo.submissions}>
      <Button variant="primary" disabled={demo.loading} onPress={demo.onSubmit}>
        {demo.loading ? "Signing in…" : "Sign in"}
      </Button>
    </AuthFormStoryStack>
  );
}

export const Default: Story = {
  render: () => <Demo />,
};

export const InitiallyLoading: Story = {
  render: () => <Demo initialLoading />,
};

export const ReadoutOnly: Story = {
  render: () => <SubmissionsReadout submissions={2} />,
};
