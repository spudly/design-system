/**
 * Contract tests for the WeekDayColumn week grid (#941).
 *
 * Converted from source scans to runtime checks in #981: both
 * components are plain function components, so the contracts are
 * asserted on the element trees they return — the columns row's
 * Row props (gap, top alignment, no wrap), the column's Col props
 * (equal share with no width floor, the droppable-slot outline /
 * highlight treatments), and the rendered children (the heading,
 * the optional date line, and the "+N more" line the column owns
 * past the DS-fixed entry limit).
 *
 * Deleted: the stories source scan (story coverage is not
 * runtime-observable from the built package).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactElement, ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";

type ElementProps = {
  gap?: string;
  top?: boolean;
  wrap?: boolean;
  grow?: boolean;
  shrink?: boolean;
  flexBasis?: number;
  minWidth?: number;
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: string;
  display?: unknown;
  gridTemplateColumns?: unknown;
  backgroundColor?: string;
  variant?: string;
  children?: ReactNode;
};
type AnyElement = ReactElement<ElementProps>;
type WeekDayColumnsComponent = (props: { children: ReactNode }) => AnyElement;
type WeekDayColumnComponent = (props: {
  label: string;
  dateLabel?: string;
  moreCount?: number;
  isDropTarget?: boolean;
  isDropActive?: boolean;
  renderWrapper?: (children: ReactNode) => ReactNode;
  children: ReactNode;
}) => AnyElement;

const dist: Record<string, unknown> = await loadInternalDist();
const WeekDayColumns = dist.WeekDayColumns as WeekDayColumnsComponent;
const WeekDayColumn = dist.WeekDayColumn as WeekDayColumnComponent;
const Row = dist.Row as AnyElement["type"];

/** Every element in a returned tree, flattened depth-first. */
function collectElements(node: ReactNode, out: AnyElement[] = []): AnyElement[] {
  if (Array.isArray(node)) {
    for (const child of node as ReactNode[]) collectElements(child, out);
  } else if (node !== null && typeof node === "object" && "props" in node) {
    const element = node as AnyElement;
    out.push(element);
    collectElements(element.props.children, out);
  }
  return out;
}

/** The concatenated text an element tree renders, in order. */
function collectText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return (node as ReactNode[]).map((child) => collectText(child)).join("");
  if (node !== null && typeof node === "object" && "props" in node) {
    return collectText((node as AnyElement).props.children);
  }
  return "";
}

void describe("WeekDayColumn week grid (#941)", () => {
  void test("the columns row is a fixed no-wrap grid row", () => {
    const row = WeekDayColumns({ children: "columns" });
    assert.equal(row.type, Row, "WeekDayColumns must render the DS Row");
    assert.equal(row.props.gap, "m", "the row carries the fixed grid gap");
    assert.equal(row.props.top, true, "the row is top-aligned");
    assert.notEqual(row.props.wrap, true, "the row must not wrap");
    assert.equal(row.props.children, "columns", "the columns render untouched");
  });

  void test("the columns row is a CSS grid with equal tracks on web (#1119)", () => {
    const row = WeekDayColumns({ children: ["a", "b", "c", "d", "e", "f", "g"] });
    assert.deepEqual(row.props.display, { web: "grid" }, "the row renders as a grid on web");
    assert.deepEqual(
      row.props.gridTemplateColumns,
      { web: "repeat(7, minmax(0, 1fr))" },
      "seven equal minmax(0, 1fr) tracks: content can never widen a column",
    );
    const single = WeekDayColumns({ children: "only" });
    assert.deepEqual(
      single.props.gridTemplateColumns,
      { web: "repeat(1, minmax(0, 1fr))" },
      "the track count follows the column count (the day view renders one column)",
    );
  });

  void test("a column takes an equal share with no width floor", () => {
    const column = WeekDayColumn({ label: "Monday", children: "entries" });
    assert.equal(column.props.flexBasis, 0, "columns share the row equally via a zero basis");
    assert.equal(column.props.minWidth, 0, "the old 180px floor is gone — the row never wraps");
    assert.equal(column.props.grow, true, "the column grows into its equal share");
    assert.equal(column.props.shrink, true, "the column shrinks into its equal share");
  });

  void test("the DS-fixed entry limit and the '+N more' line are the column's", () => {
    assert.equal(dist.WEEK_DAY_ENTRY_LIMIT, 4, "the week-grid entry limit is DS-fixed at 4");
    const over = WeekDayColumn({ label: "Monday", moreCount: 3, children: "entries" });
    const texts = collectElements(over.props.children).map((el) => collectText(el));
    assert.ok(texts.includes("+3 more"), "a column past the limit renders its own '+N more' line");
    const within = WeekDayColumn({ label: "Monday", moreCount: 0, children: "entries" });
    assert.ok(
      !collectText(within.props.children).includes("more"),
      "no '+N more' line renders when nothing is over the limit",
    );
  });

  void test("the heading and the optional date line render above the content", () => {
    const dated = WeekDayColumn({ label: "Monday", dateLabel: "Dec 7", children: "entries" });
    const texts = new Set(collectElements(dated.props.children).map((el) => collectText(el)));
    assert.ok(texts.has("Monday"), "the day heading renders");
    assert.ok(texts.has("Dec 7"), "the date line renders when supplied");
    const undated = WeekDayColumn({ label: "Monday", children: "entries" });
    const undatedTexts = collectElements(undated.props.children).map((el) => collectText(el));
    assert.deepEqual(undatedTexts, ["Monday"], "no date line renders when omitted");
  });

  void test("a plain column carries the resting-state cell border (#1119)", () => {
    const plain = WeekDayColumn({ label: "Monday", children: "entries" });
    assert.equal(plain.props.borderWidth, 1, "every day cell is delineated at rest");
    assert.equal(plain.props.borderColor, "$borderColor", "the resting border uses the border token");
    assert.equal(plain.props.borderStyle, "solid", "the resting border is solid");
    assert.equal(plain.props.backgroundColor, undefined, "a plain column carries no highlight");
  });

  void test("droppable-slot state props render the outline and the highlight", () => {
    const target = WeekDayColumn({ label: "Monday", isDropTarget: true, children: "entries" });
    assert.equal(target.props.borderStyle, "dashed", "a drop target renders a dashed outline");
    assert.equal(target.props.borderWidth, 1);
    assert.equal(target.props.borderColor, "$borderColor");
    const active = WeekDayColumn({
      label: "Monday",
      isDropTarget: true,
      isDropActive: true,
      children: "entries",
    });
    assert.equal(
      active.props.backgroundColor,
      "$primarySubtle",
      "the active target renders highlighted",
    );
    assert.equal(active.props.borderStyle, "solid", "the active treatment replaces the dashed outline");
    assert.equal(
      active.props.borderColor,
      "$primary",
      "the active border uses the primary token, distinct from the resting border",
    );
  });

  void test("a renderWrapper receives the column and its result renders instead (#965)", () => {
    let wrapped: ReactNode;
    const result = WeekDayColumn({
      label: "Monday",
      children: "entries",
      renderWrapper: (column) => {
        wrapped = column;
        return column;
      },
    });
    assert.equal(result, wrapped, "the wrapper's result is what renders");
    assert.equal(collectText(result), "Mondayentries", "the wrapped tree is the column itself");
  });
});
