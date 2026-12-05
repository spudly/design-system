import { useRef } from "react";
import { Input as TamaguiInput, isWeb } from "tamagui";

type InputProps = React.ComponentProps<typeof TamaguiInput>;

export type ImeCompositionGuard = {
  onCompositionStart?: InputProps["onCompositionStart"];
  onCompositionEnd?: InputProps["onCompositionEnd"];
  onSubmitEditing?: InputProps["onSubmitEditing"];
};

// IME composition guard (web): Tamagui's Input fires
// `onSubmitEditing` from its Enter keydown handler without
// checking composition, so a CJK user confirming a candidate
// with Enter would submit mid-typing. Track composition on
// the field itself and hold submit-editing while it is
// active; composition events do not exist on native, where
// the return key never fires during composition.
//
// The flag alone is not enough: Safari fires
// `compositionend` BEFORE the confirming Enter keydown, so
// the flag is already cleared when Tamagui's handler runs —
// and the event Tamagui passes to `onSubmitEditing` carries
// only the field text (no isComposing/keyCode to check
// here). The guard therefore also holds submit-editing for
// a short grace window after composition ends: the
// confirming keydown follows `compositionend` within the
// same task sequence, while a deliberate Enter press lands
// well after the window.
//
// Shared by TextField and SearchField (first shipped on
// TextField for #562, then mirrored in SearchField) — the
// two copies were the largest shipped-source clone in the
// jscpd baseline for #587 phase 2.
type GuardHandlers = {
  handleCompositionStart: NonNullable<ImeCompositionGuard["onCompositionStart"]>;
  handleCompositionEnd: NonNullable<ImeCompositionGuard["onCompositionEnd"]>;
  handleSubmitEditing: NonNullable<ImeCompositionGuard["onSubmitEditing"]>;
};

function buildSubmitEditingProps(
  onSubmitEditing: ImeCompositionGuard["onSubmitEditing"],
  handleSubmitEditing: GuardHandlers["handleSubmitEditing"],
) {
  // (The prop types strip `undefined` via NonNullable:
  // exactOptionalPropertyTypes rejects a spread whose handler
  // may be undefined into the Tamagui input's props.)
  const submitEditingProps:
    | { onSubmitEditing: NonNullable<ImeCompositionGuard["onSubmitEditing"]> }
    | Record<string, never> = onSubmitEditing ? { onSubmitEditing: handleSubmitEditing } : {};
  return submitEditingProps;
}

function buildCompositionProps(
  guard: ImeCompositionGuard,
  handlers: GuardHandlers,
) {
  const compositionProps:
    | {
        onCompositionStart: NonNullable<ImeCompositionGuard["onCompositionStart"]>;
        onCompositionEnd: NonNullable<ImeCompositionGuard["onCompositionEnd"]>;
      }
    | {
        onCompositionStart?: NonNullable<ImeCompositionGuard["onCompositionStart"]>;
        onCompositionEnd?: NonNullable<ImeCompositionGuard["onCompositionEnd"]>;
      } = isWeb
    ? {
        onCompositionStart: handlers.handleCompositionStart,
        onCompositionEnd: handlers.handleCompositionEnd,
      }
    : {
        ...(guard.onCompositionStart ? { onCompositionStart: guard.onCompositionStart } : {}),
        ...(guard.onCompositionEnd ? { onCompositionEnd: guard.onCompositionEnd } : {}),
      };
  return compositionProps;
}

function createCompositionHandlers(
  guard: ImeCompositionGuard,
  composingRef: { current: boolean },
  compositionEndedAtRef: { current: number },
): GuardHandlers {
  const handleCompositionStart: GuardHandlers["handleCompositionStart"] = (event) => {
    composingRef.current = true;
    guard.onCompositionStart?.(event);
  };
  const handleCompositionEnd: GuardHandlers["handleCompositionEnd"] = (event) => {
    composingRef.current = false;
    compositionEndedAtRef.current = performance.now();
    guard.onCompositionEnd?.(event);
  };
  const handleSubmitEditing: GuardHandlers["handleSubmitEditing"] = (event) => {
    if (
      isWeb &&
      (composingRef.current || performance.now() - compositionEndedAtRef.current < 100)
    ) {
      return;
    }
    guard.onSubmitEditing?.(event);
  };
  return { handleCompositionStart, handleCompositionEnd, handleSubmitEditing };
}

export function useImeCompositionGuard(guard: ImeCompositionGuard) {
  const composingRef = useRef(false);
  // Monotonic clock (performance.now): a wall-clock step must
  // not stretch or shrink the grace window. -Infinity means
  // "no composition has ended yet" (performance.now() starts
  // near 0, so 0 would falsely hold submits in the first
  // 100 ms after mount).
  const compositionEndedAtRef = useRef(Number.NEGATIVE_INFINITY);
  const handlers = createCompositionHandlers(guard, composingRef, compositionEndedAtRef);
  // The prop spreads every guarded field applies to its inner
  // input (#587 phase 2): the guarded submit wrapper replaces a
  // caller-supplied submit handler, and the composition handlers
  // are the tracking wrappers on web — on native, where
  // composition events do not exist, the caller's own handlers
  // forward unchanged. SearchField and TextField each carried
  // this exact spread pair inline before it moved here.
  return {
    ...handlers,
    submitEditingProps: buildSubmitEditingProps(guard.onSubmitEditing, handlers.handleSubmitEditing),
    compositionProps: buildCompositionProps(guard, handlers),
  };
}
