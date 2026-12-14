import type { Meta, StoryObj } from "@storybook/react";

import { AuthFormSubmit } from "./AuthFormSubmit.js";

const meta: Meta<typeof AuthFormSubmit> = {
  title: "Views/Eciperay/AuthFormSubmit",
  component: AuthFormSubmit,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AuthFormSubmit>;

const noop = () => {
  /* noop */
};

export const Default: Story = {
  args: { submitLabel: "Sign in", onSubmit: noop },
};

export const WithError: Story = {
  args: { submitLabel: "Sign in", error: "Incorrect email or password.", onSubmit: noop },
};

export const Loading: Story = {
  args: { submitLabel: "Signing in…", loading: true, onSubmit: noop },
};
