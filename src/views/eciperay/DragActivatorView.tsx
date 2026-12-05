import { GripIcon } from "../../icons/GripIcon.js";
import { platformAccessibilityProps } from "../../widgets/accessibility.js";
import { Center } from "../../widgets/layout/Center.js";

/**
 * The host's drag-activator wiring, forwarded verbatim onto
 * the activator surface: a drag library's activator
 * attributes and listeners (dnd-kit's `attributes` /
 * `listeners` on web — role, tabIndex, aria-describedby,
 * aria-roledescription, the pointer / keyboard / touch
 * handlers, and the activator node ref the library reads
 * its node through). The bag is deliberately untyped at
 * this boundary: the DS takes no drag-library dependency
 * and does not model any library's prop shapes, so the
 * host spreads what its library gives it and this view
 * forwards it untouched. Behavior stays host-side; only
 * the surface is the DS's.
 * @public — intentional exception (#586 phase 2): exercised directly by tests through internal module/dist imports that knip cannot trace; not part of the package's public entry.
 */
export type DragActivatorHostProps = Record<string, unknown>;

export type DragActivatorViewProps = {
  /**
   * The activator's accessible name. Defaults to
   * "Drag to reorder": the name names the gesture the
   * grip affords. Hosts that reorder a named row pass
   * their own (e.g. "Reorder ingredient 1").
   */
  accessibilityLabel?: string;
  /**
   * The drag state's transform, as the host's drag
   * library formats it (on web, dnd-kit's
   * `CSS.Transform.toString(transform)` /
   * `CSS.Translate.toString(transform)`). Applied by
   * the DS as the surface's own transform style — the
   * value is drag STATE, not a styling choice: it says
   * where the dragged surface currently sits. Omit (or
   * pass undefined) when nothing is being dragged.
   */
  dragTransform?: string | undefined;
  /**
   * The drag state's transition, as the host's drag
   * library formats it (on web, dnd-kit's `transition`
   * from `useSortable`). Applied by the DS alongside
   * `dragTransform`, for the same reason: it is the
   * drag's own motion state, not a styling choice.
   * Omit (or pass undefined) when nothing is being
   * dragged.
   */
  dragTransition?: string | undefined;
  /**
   * The drag state's opacity (on web, the host's
   * dragged-row opacity for `isDragging`). Applied by
   * the DS as the surface's opacity. Omit (or pass
   * undefined) for a fully opaque surface.
   */
  dragOpacity?: number | undefined;
  /**
   * Whether a drag is currently in flight on this
   * activator: while true the surface takes the
   * grabbing cursor (the host rows' `active:cursor-
   * grabbing`); at rest it takes the grab cursor.
   */
  isDragging?: boolean;
  /** The host's activator wiring — see
   * `DragActivatorHostProps`. */
  activatorProps?: DragActivatorHostProps;
};

/**
 * DragActivatorView (#983): the DS drag-activator surface
 * for reorderable rows — the activator BUTTON the host's
 * drag container activates, where DragHandleView (#878)
 * is only the grip visual inside it. Eciperay's
 * MealPlanDrag and SortableDragHandle hand-built this
 * button in the host with inline styles (transform /
 * transition / opacity from the drag state, grab cursor,
 * touch-action) kept alive by per-file `no-page-styling`
 * overrides; this view owns that surface so the hosts
 * delete the inline styles and the overrides and supply
 * only drag state and wiring.
 *
 * The surface owns, fixed by what it is (no styling
 * props): the button reset (no background, border, or
 * padding of its own — the frame is transparent and
 * chrome-less), the grab cursor (grabbing while a drag
 * is in flight), grip centering (the six-dot GripIcon
 * centered in the surface, through Center), and
 * touch-action none, so a touch drag moves the surface
 * instead of scrolling the page under it. The drag-state
 * values cross as the semantic props above and are
 * applied here, inside the DS.
 *
 * The behavior split is the standing one (#878): hosts
 * keep drag BEHAVIOR — the drag library, its sensors,
 * and its callbacks stay host-side, forwarded through
 * `activatorProps` — and the DS owns the activator's
 * visual surface and its grip. No drag library enters
 * the DS. The activator claims the button role and its
 * accessible name itself (unlike DragHandleView, which
 * is a labeled image inside a host's activator): this
 * view IS the activator, so the grip inside it is
 * decorative.
 */
export function DragActivatorView({
  accessibilityLabel,
  dragTransform,
  dragTransition,
  dragOpacity,
  isDragging = false,
  activatorProps,
}: DragActivatorViewProps) {
  return (
    <Center
      {...platformAccessibilityProps({
        accessibilityRole: "button",
        accessibilityLabel: accessibilityLabel ?? "Drag to reorder",
      })}
      cursor={isDragging ? "grabbing" : "grab"}
      {...(dragOpacity === undefined ? null : { opacity: dragOpacity })}
      // eslint-disable-next-line design-system/no-page-styling -- the drag state's own transform/transition plus touch-action none: drag-state values the host supplies as semantic props (#983), applied inside the DS surface that owns them; no layout-widget prop expresses a host-supplied CSS transform/transition string
      style={{
        touchAction: "none",
        ...(dragTransform === undefined ? null : { transform: dragTransform }),
        ...(dragTransition === undefined ? null : { transition: dragTransition }),
      }}
      {...activatorProps}
    >
      <GripIcon />
    </Center>
  );
}
