import { Children } from "react";
import type { ReactNode } from "react";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";

import { Text } from "./Text.js";

/**
 * The fixed week grid's row (#941): a no-wrap Row with the 12px
 * gap and top alignment. The columns share the row's width
 * equally — the week view is a real 7-column grid.
 */
export type WeekDayColumnsProps = {
  /** The row's day columns (WeekDayColumn children). */
  children: ReactNode;
};

/**
 * The fixed week grid's row (#941, eciperay #646 tranche 2):
 * the day columns sit side-by-side in ONE row that never wraps,
 * each column taking an equal share of the available width.
 * This deliberately reverses the #547/#660 wrapping model for
 * this surface: the approved week view is a fixed grid, and
 * narrow surfaces do not use this row at full week width —
 * MealPlanDetailPage switches to its day view below the tablet
 * breakpoint instead. Call sites pass only the columns: the gap
 * and grid treatment live here, and the component accepts no
 * styling props — it owns its treatment completely (#119).
 *
 * The equal shares are enforced as a CSS grid on web (#1119):
 * the row renders `repeat(<column count>, minmax(0, 1fr))`
 * tracks, so the tracks are fixed by the container and no day's
 * content — and no host drop-target wrapper standing in for a
 * column as the row's direct child — can widen its column or
 * shift its neighbours. On native there is no CSS grid, so the
 * row stays the flex row it has always been and the columns'
 * own flex contract (grow/shrink, zero basis, no width floor)
 * carries the equal shares there.
 */
export function WeekDayColumns({ children }: WeekDayColumnsProps) {
  const columnCount = Math.max(Children.count(children), 1);
  return (
    <Row
      gap="m"
      top
      display={{ web: "grid" }}
      gridTemplateColumns={{ web: `repeat(${columnCount}, minmax(0, 1fr))` }}
    >
      {children}
    </Row>
  );
}

/**
 * The DS-fixed per-column entry limit for the week grid
 * (#941, decision A): a day column in the week view renders at
 * most this many entries, plus a "+N more" line for the rest,
 * so the seven columns stay visually uniform. The day view
 * renders every entry — the limit is a week-grid treatment.
 */
export const WEEK_DAY_ENTRY_LIMIT = 4;

export type WeekDayColumnProps = {
  /** The day's heading (the host composes it, e.g. "Monday"). */
  label: string;
  /** The day's date line, pre-composed by the host; omit to hide it. */
  dateLabel?: string;
  /** Entries the host did not render because they exceed
   * WEEK_DAY_ENTRY_LIMIT (#941): when greater than 0, the
   * column renders a "+N more" line below its content. The
   * count math stays with the caller, which owns the entry
   * list; the column owns the line's presentation. */
  moreCount?: number;
  /** Droppable-slot state (#941, decision A): the column is a
   * drop target — it renders with a dashed outline so a drag
   * in progress can land on it. State only: the DS carries no
   * drag library; the host owns the drag itself (eciperay #646
   * tranche 4 builds on these props). */
  isDropTarget?: boolean;
  /** Droppable-slot state (#941): a drag is currently over
   * this column — it renders highlighted. Implies the target
   * treatment; pass together with `isDropTarget`. */
  isDropActive?: boolean;
  /** Optional wrapper passthrough (#965): when supplied, the
   * rendered column is passed through this callback and its
   * result renders instead — the host wraps the whole column
   * (e.g. in its droppable activator for MealPlanDetailPage's
   * `renderDayDropTarget`) without the column's markup being
   * duplicated at the call site. When omitted, the column
   * renders exactly as before. */
  renderWrapper?: (children: ReactNode) => ReactNode;
  /** The day's content: its entry rows, then its totals strip. */
  children: ReactNode;
};

/**
 * One day column of the week grid (#941): the day's heading and
 * optional date line above the content the page supplies (the
 * day's entries and its per-day totals strip). The column takes
 * an equal share of the WeekDayColumns row (flex grow/shrink
 * with a zero basis and no width floor — the row never wraps,
 * so there is nothing to wrap to). The optional "+N more" line
 * and the droppable-slot outline/highlight are the column's own
 * treatments; call sites pass only content and state — no
 * styling props, by design (#119).
 *
 * Every column carries a resting-state cell treatment (#1119):
 * a solid 1px border in the DS border token with small uniform
 * padding, so the week and month grids read as calendars — each
 * day delineated — instead of loose columns of text. The
 * droppable-slot states stay visually distinct from that resting
 * border: a drop target switches the border to dashed, and the
 * active target switches it to the primary token over the
 * highlighted background.
 */
export function WeekDayColumn({
  label,
  dateLabel,
  moreCount,
  isDropTarget,
  isDropActive,
  renderWrapper,
  children,
}: WeekDayColumnProps) {
  const column = (
    <Col
      gap="m"
      grow
      shrink
      flexBasis={0}
      minWidth={0}
      p="s"
      borderWidth={1}
      borderColor={isDropActive ? "$primary" : "$borderColor"}
      borderStyle={isDropTarget && !isDropActive ? "dashed" : "solid"}
      {...(isDropActive ? { backgroundColor: "$primarySubtle" } : {})}
    >
      <Text variant="subheading">{label}</Text>
      {dateLabel ? <Text variant="hint">{dateLabel}</Text> : null}
      {children}
      {moreCount && moreCount > 0 ? <Text variant="hint">+{moreCount} more</Text> : null}
    </Col>
  );
  return renderWrapper ? renderWrapper(column) : column;
}
