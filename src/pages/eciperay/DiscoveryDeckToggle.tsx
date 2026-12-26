import type { FC } from "react";

import { Button } from "../../widgets/actions/Button.js";

export type DiscoveryDeckToggleProps = {
  /** The toggle's label (text and accessible name). */
  label: string;
  /** Open the deck (the Recipes list header entry). */
  onOpen: () => void;
};

/**
 * The deck's entry affordance in the Recipes list header: a
 * labeled button — it navigates, but native headers carry
 * buttons, matching the header search toggle's treatment (#888).
 */
export const DiscoveryDeckToggle: FC<DiscoveryDeckToggleProps> = ({ label, onOpen }) => (
  <Button variant="secondary" accessibilityLabel={label} onPress={onOpen}>
    {label}
  </Button>
);
