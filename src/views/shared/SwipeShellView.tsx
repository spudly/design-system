import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";

import { Col } from "../../widgets/layout/Col.js";
import type { ColProps } from "../../widgets/layout/Col.js";

export type SwipeShellViewProps = {
  // The handlers carry `| undefined` (the RecipesPage
  // onVisible precedent): the repo builds with
  // exactOptionalPropertyTypes, and a page forwarding its
  // own optional handlers passes explicit undefined when
  // the host supplied none.
  /** The touch that starts a swipe reached the shell: the host
   * records the gesture's start (the eciperay host's swipe
   * navigation reads the event's pageX). Fires only while the
   * shell claims the responder — see the header note. */
  onResponderGrant?: ((event: GestureResponderEvent) => void) | undefined;
  /** The touch ended: the host settles the swipe (comparing
   * the release's pageX against the grant's, in the host's
   * own navigation logic). */
  onResponderRelease?: ((event: GestureResponderEvent) => void) | undefined;
  /** The full-screen surface the shell fills and forwards
   * gestures for — a page, composed by the host. */
  children: ReactNode;
};

/**
 * SwipeShellView (#982): the flex-fill swipe shell for
 * full-screen pages — the surface eciperay's cooking mode
 * hand-built as a host `View` with an inline `flex: 1` style
 * forwarding responder handlers (the per-file
 * `no-page-styling` override in CookingModeParts.tsx), now
 * owned by the DS so the host mounts the shell from
 * @spudly/ui and supplies only its gesture callbacks and the
 * page content.
 *
 * The shell is exactly a bounded flex frame: `flex: 1` in
 * Col's translation (`grow shrink`, the FullScreenShell
 * native-frame form), positioned so an absolutely-positioned
 * full-region child (a page's StepOverlay) anchors to the
 * shell instead of to an unbounded ancestor — dropping the
 * flex would unbound the full-screen page inside its frame,
 * the failure the host's inline style existed to prevent.
 *
 * Gesture contract: while either responder handler is
 * supplied, the shell claims the responder on touch start
 * (`onStartShouldSetResponder` — the host shell's own
 * behavior) and forwards grant / release to the host. The
 * swipe interpretation — start position, distance
 * threshold, next / prev navigation — is the host's
 * business logic and stays host-side, exactly as the host's
 * useSwipeNav kept it; this view owns only the frame and
 * the forwarding. With no handlers supplied the shell does
 * not claim the responder at all, so a host can mount it as
 * a plain flex-fill frame without stealing touches from
 * the content's own controls.
 *
 * No styling props: the fill is the component's whole
 * geometry, fixed by the surface it is.
 */
export function SwipeShellView({
  onResponderGrant: hostOnResponderGrant,
  onResponderRelease: hostOnResponderRelease,
  children,
}: SwipeShellViewProps) {
  // Tamagui's view props still type responder handlers against the
  // pre-0.89 event shape, while react-native 0.89 generates its own
  // event types; the runtime event is identical, so these casts
  // bridge the two typings until Tamagui regenerates against 0.89.
  const onResponderGrant = hostOnResponderGrant as ColProps["onResponderGrant"];
  const onResponderRelease = hostOnResponderRelease as ColProps["onResponderRelease"];
  const claimsResponder = onResponderGrant !== undefined || onResponderRelease !== undefined;
  return (
    <Col
      grow
      shrink
      position="relative"
      {...(claimsResponder
        ? {
            onStartShouldSetResponder: () => true,
          }
        : null)}
      onResponderGrant={onResponderGrant}
      onResponderRelease={onResponderRelease}
    >
      {children}
    </Col>
  );
}
