import type { ReactNode } from "react";
import { Toast as TamaguiToast,  } from "tamagui";

import { Col } from "../layout/Col.js";
import type { ColProps } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";
import { politeLiveRegionProps } from "../accessibility.js";
import { Text } from "../data/Text.js";

/**
 * The toast card as a function component (#746, Option B): a
 * Col carrying the card treatment — theme-matched (same
 * treatment as Card): surface fill with a 1px border. The
 * previous fixed near-black (gray10) fill clashed with both
 * brand themes and, being the same color as the dark page
 * background, made the card's edges vanish in dark mode; the
 * border ($borderColor is #525252 in dark themes, ~2.3:1
 * against the #171717 page) plus the shadow keeps the edge
 * defined in both modes.
 */
function ToastCard(props: ColProps) {
  return (
    <Col
      backgroundColor="$surface"
      borderWidth={1}
      borderColor="$borderColor"
      borderRadius="$radiusMd"
      p="m"
      gap="xs"
      minWidth={200}
      maxWidth={360}
      shadowColor={tokens.shadows.md.shadowColor}
      shadowOffset={tokens.shadows.md.shadowOffset}
      shadowOpacity={tokens.shadows.md.shadowOpacity}
      shadowRadius={tokens.shadows.md.shadowRadius}
      {...props}
    />
  );
}

export type ToastProps = ColProps & {
  /** The toast's headline line, rendered semibold above the description. */
  title?: string;
  /** The toast's body content under the title — the detail of what happened. */
  description?: ReactNode;
  /**
   * Anchors the toast to the viewport bottom (#1118): fixed on
   * web, absolute on native, inset one spacing step from the
   * left, right, and bottom edges (the Snackbar placement).
   * The insets ride the `style` channel inside this widget —
   * the layout primitives omit the position-inset props, and
   * pages must not set the inline `style` prop themselves.
   */
  anchored?: boolean;
};

/** The placement props for an anchored toast; empty otherwise. */
function anchoredToastProps(anchored: boolean): Partial<ColProps> {
  if (!anchored) return {};
  return {
    position: { default: "absolute", web: "fixed" },
    zIndex: 10,
    style: [
      {
        left: tokens.spacing[4],
        right: tokens.spacing[4],
        bottom: tokens.spacing[4],
      },
    ],
  };
}

/**
 * Toast notification card in design-system tokens. This same card is what
 * `ToastProvider` renders for toasts fired via the `toast()` function
 * (re-exported below from Tamagui). The card itself announces politely —
 * `role="status"` on web, `accessibilityLiveRegion="polite"` on native,
 * via `politeLiveRegionProps` (`status` is not a valid React Native
 * `accessibilityRole` and crashes Android — spudly/eciperay#156).
 */
export function Toast({ title, description, anchored = false, ...rest }: ToastProps) {
  return (
    <ToastCard {...politeLiveRegionProps} {...rest} {...anchoredToastProps(anchored)}>
      {title ? (
        <Text
          style={{
            color: "$color",
            fontWeight: tokens.typography.fontWeight.semibold,
          }}
        >
          {title}
        </Text>
      ) : null}
      {description ? (
        <Text
          style={{
            color: "$textMuted",
            fontSize: tokens.typography.fontSize.sm,
          }}
        >
          {description}
        </Text>
      ) : null}
    </ToastCard>
  );
}

export type ToastProviderProps = {
  /** The app subtree that can fire toasts through the `toast()` function. */
  children: ReactNode;
};

/**
 * Sets up Tamagui's toast system: viewport plus the toast host, rendering
 * each toast with the design-system `Toast` card (bottom position, 4s
 * duration by default). Wrap the app root once, then fire toasts with the
 * re-exported `toast()` function:
 *
 *   toast("Verse memorized!", { description: "Psalm 23:1" });
 */
export function ToastProvider({ children }: ToastProviderProps) {
  return (
    <>
      {children}
      {/* Viewport and List must live INSIDE the Toast root: both consume
          the toast context and throw "`Toast.Viewport` must be used within
          `Toast`" when rendered as siblings of the root (the List belongs
          inside the Viewport). */}
      <TamaguiToast position="bottom-center" duration={4000}>
        <TamaguiToast.Viewport>
          <TamaguiToast.List
            renderItem={({ toast: t }) => (
              <Toast
                key={t.id}
                {...(typeof t.title === "string" ? { title: t.title } : {})}
                {...(typeof t.description === "string" ? { description: t.description } : {})}
              />
            )}
          />
        </TamaguiToast.Viewport>
      </TamaguiToast>
    </>
  );
}



export {toast} from "tamagui";