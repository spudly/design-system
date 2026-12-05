import { Button } from "../../widgets/actions/Button.js";

export type HostActionButtonVariant = "primary" | "secondary" | "danger" | "accent";

export type HostActionButtonSize = "sm" | "md" | "lg";

export type HostActionButtonViewProps = {
  /** The button's label text, which is also its accessible name unless `accessibilityLabel` overrides it. */
  label: string;
  /** The press callback for the button form. Omit it in the href form — a link navigates instead of pressing. */
  onPress?: (() => void) | undefined;
  /**
   * The navigation destination for the link form: supplying an
   * href makes the control a real link, per the standing rule
   * that a navigating control is a link with an href and
   * anything else is a button with a callback.
   */
  href?: string | undefined;
  /** The action's emphasis and meaning. Defaults to "primary"; use "danger" for destructive actions such as Discard or Remove. */
  variant?: HostActionButtonVariant | undefined;
  /** The button's size. Defaults to "md"; "sm" suits compact row and modal actions. */
  size?: HostActionButtonSize | undefined;
  /** Whether the action is unavailable: the control renders disabled and does not activate. */
  disabled?: boolean | undefined;
  /** The ghost treatment: transparent, borderless, inked in the variant's own color, for low-emphasis actions. */
  ghost?: boolean | undefined;
  /** Grow to fill the row's remaining width, for a primary action claiming the space its row leaves. */
  grow?: boolean | undefined;
  /** An accessible name overriding the label, for when the visible label alone does not name the action in context. */
  accessibilityLabel?: string | undefined;
};

/**
 * HostActionButtonView (#1056): the host-usable action-button
 * surface — the control eciperay's RecipeForm hand-built as
 * its local FieldButton (a Tamagui pressable stack and text)
 * for the actions its modals and sections share: Use / Crop /
 * Discard in the pending-image modal, the crop overlay's
 * move and resize actions, the tips and ingredient-linking
 * rows, and the linking walk-through's Prev / Next / Done.
 * No root-exported button existed for hosts, so each host
 * rebuilt that pressable itself; this view owns the surface
 * so hosts mount it from @spudly/ui and supply only the
 * label, the activation, and the semantic state above.
 *
 * The view is a thin semantic wrapper over the internal
 * Button widget, which owns every part of the rendering:
 * the frame, variant and size treatments, the disabled
 * dimming and inertness, keyboard and press activation, and
 * the accessible name and disabled state announcements. This
 * view adds no styling of its own and accepts no styling
 * props — the variant, size, and ghost props are semantic
 * choices about the action, not style values.
 *
 * Activation follows the standing navigation rule, inherited
 * from Button: with an `href` the control is a link and
 * navigates; without one it is a button and `onPress` fires.
 */
export function HostActionButtonView({
  label,
  onPress,
  href,
  variant = "primary",
  size = "md",
  disabled = false,
  ghost = false,
  grow = false,
  accessibilityLabel,
}: HostActionButtonViewProps) {
  if (href !== undefined) {
    return (
      <Button
        href={href}
        variant={variant}
        size={size}
        disabled={disabled}
        ghost={ghost}
        grow={grow}
        {...(accessibilityLabel === undefined ? null : { accessibilityLabel })}
      >
        {label}
      </Button>
    );
  }
  return (
    <Button
      onPress={onPress}
      variant={variant}
      size={size}
      disabled={disabled}
      ghost={ghost}
      grow={grow}
      {...(accessibilityLabel === undefined ? null : { accessibilityLabel })}
    >
      {label}
    </Button>
  );
}
