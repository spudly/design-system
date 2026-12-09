import { Tabs } from "../../widgets/actions/Tabs.js";

/**
 * The own-library browse modes (#1140, for eciperay #794
 * tranche 3): the host's mode vocabulary, as a closed value
 * set. Mode state, persistence, and the grouping each mode
 * implies stay host/client-side — this view only renders the
 * switcher and reports selections.
 */
export type RecipeBrowseModeValue = "all" | "categories" | "az" | "ingredient";

/**
 * The switcher's copy, host-supplied per mode (#1140): the
 * labels are the host's words (e.g. "All" / "Categories" /
 * "A–Z" / "By ingredient"), rendered verbatim as the tabs'
 * labels and accessible names.
 */
export type RecipeBrowseModeLabels = {
  all: string;
  categories: string;
  az: string;
  ingredient: string;
};

export type RecipeBrowseSwitcherViewProps = {
  /** The active browse mode, owned by the host. */
  browseMode: RecipeBrowseModeValue;
  /** Reports the mode the user selected; the host owns the state. */
  onBrowseModeChange: (mode: RecipeBrowseModeValue) => void;
  /** The host-supplied label for each mode, in the fixed mode order. */
  labels: RecipeBrowseModeLabels;
  /** The switcher's accessible name (e.g. "Browse mode"). */
  label?: string;
};

/**
 * RecipeBrowseSwitcherView (#1140): the DS-owned browse-mode
 * switcher RecipesPage renders above its own section when the
 * host supplies a browse mode. It is an internal view — the
 * page renders it from its browse-mode props (the TabBarView
 * pattern, #933); hosts never render it directly.
 *
 * Composition is the Tabs widget (button variant): the modes
 * switch in-page content through a callback, per the
 * navigation rule (#248) — never links. The mode order is
 * fixed (All, Categories, A–Z, By ingredient) so every host's
 * switcher reads the same; only the labels are host copy.
 * No fetching, grouping, or persistence lives here — the
 * host applies the reported mode to its own data and passes
 * the resulting sections back through the page's props.
 */
export function RecipeBrowseSwitcherView({
  browseMode,
  onBrowseModeChange,
  labels,
  label,
}: RecipeBrowseSwitcherViewProps) {
  return (
    <Tabs
      tabs={[
        { value: "all", label: labels.all },
        { value: "categories", label: labels.categories },
        { value: "az", label: labels.az },
        { value: "ingredient", label: labels.ingredient },
      ]}
      value={browseMode}
      onValueChange={(value) => {
        onBrowseModeChange(value as RecipeBrowseModeValue);
      }}
      {...(label === undefined ? null : { label })}
    />
  );
}
