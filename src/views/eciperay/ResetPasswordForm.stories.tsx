import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { AuthFormStoryStack, useAuthFormDemo } from "./authFormStory.js";
import { ResetPasswordForm } from "./ResetPasswordForm.js";

const meta: Meta<typeof ResetPasswordForm> = {
  title: "Views/Eciperay/ResetPasswordForm",
  component: ResetPasswordForm,
};

export default meta;
type Story = StoryObj<typeof ResetPasswordForm>;

/**
 * Controlled ResetPasswordForm demo for the stories: holds the field
 * values and loading state internally (seeded from the
 * `loading` prop) and counts submissions in a readout, so a
 * tester can confirm a repeat submit while loading does not
 * submit again.
 */
function Controlled({
  loading: initialLoading = false,
  error,
}: {
  loading?: boolean;
  error?: string | null;
}) {
  const [password, setPassword] = useState("");
  const demo = useAuthFormDemo(initialLoading);
  return (
    <AuthFormStoryStack submissions={demo.submissions}>
      <ResetPasswordForm
        password={password}
        onPasswordChange={setPassword}
        loading={demo.loading}
        error={error}
        onSubmit={demo.onSubmit}
      />
    </AuthFormStoryStack>
  );
}

export const Default: Story = { render: () => <Controlled /> };

export const WithError: Story = { render: () => <Controlled error="That reset link has expired." /> };

export const Loading: Story = { render: () => <Controlled loading /> };
