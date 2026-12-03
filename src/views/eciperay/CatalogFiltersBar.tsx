/* eslint-disable max-lines -- single cohesive view component (filter groups share one filter state); splitting it would fragment the filter bar definition (#902 T4) */
import { useState } from "react";

import { useLoadingScope } from "../../contexts/LoadingScope.js";
import { useVoice } from "../../voice/index.js";
import { Button } from "../../widgets/actions/Button.js";
import { Row } from "../../widgets/layout/Row.js";
import { Col } from "../../widgets/layout/Col.js";
import { BoxSkeleton } from "../../widgets/feedback/BoxSkeleton.js";
import { FieldRow } from "../../widgets/form/FieldRow.js";
import { SelectField, type SelectOption } from "../../widgets/form/SelectField.js";
import { TextField } from "../../widgets/form/TextField.js";

/**
 * The catalog filter bar (#96, #168): the collapsed filter
 * controls the catalog pages share — a small
 * "Filters" button at rest; a filter's control renders only
 * after it is added from the chooser, and removing a filter
 * clears its values through the ordinary change callbacks so a
 * hidden filter never keeps filtering. Controlled like the
 * pages that render it: filter values in, change callbacks out,
 * the added set and the chooser's openness controlled or
 * internally tracked (seeded from non-default values), exactly
 * the contract RecipesPage's bar carries.
 *
 * The bar owns the filter CONTROL DESIGN — the four control
 * shapes (select, text, number range, sort pair), the chooser,
 * the add/remove rhythm — and nothing else: which filters
 * exist, their labels, their option sets, and their defaults
 * are the caller's DATA, passed in as filter definitions
 * (Stephen's ruling on PR #311: the bar must not hardcode one
 * app's filter/sorter lists; the DS extraction reusability rule
 * — no single app's domain data baked into a shared component).
 * Extracted from DiscoverPage for the #119 page de-styling
 * program, unchanged in behavior: the catalog pages compose
 * this bar into their list headers and pass their catalog's
 * definitions in.
 *
 * Loading (#874, following the #278 pattern): while
 * `loading`, the bar renders bones in its at-rest shape — the
 * Filters button's box in the at-rest row — and no controls
 * render, so a catalog page can mount the bar before its
 * filter definitions resolve instead of gating the header on
 * a spinner.
 *
 * No search field (#973): the bar carried its own search field
 * until #973 — the recipes page showed TWO search bars (the
 * header's and this one). Search now lives in the header only
 * (AppTopBar's SearchField, which also carries the syntax-help
 * trigger); this bar is filters only. The pages' search state
 * props remain on their own contracts, driven by the header.
 */

/** A single-select filter: a SelectField over caller-supplied
 * options. Removal (and the uncontrolled seed) keys off
 * `defaultValue`: the filter starts added iff its value differs
 * from the default, and removal resets it to the default. */
type CatalogSelectFilter<FilterId extends string = string> = {
  kind: "select";
  id: FilterId;
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  defaultValue: string;
};

/** A free-text filter: a TextField. Defaults work like the
 * select's. */
type CatalogTextFilter<FilterId extends string = string> = {
  kind: "text";
  id: FilterId;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  defaultValue: string;
};

/** A numeric range filter: the min/max TextFields add and
 * remove together (one filter, #96). The range's default is
 * empty on both ends: it starts added iff either end is set,
 * and removal clears both. */
type CatalogRangeFilter<FilterId extends string = string> = {
  kind: "range";
  id: FilterId;
  label: string;
  minLabel: string;
  maxLabel: string;
  minValue: string;
  maxValue: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
};

/** The sort filter: the Sort-by and Order SelectFields as one
 * filter (#96). Starts added iff either value differs from its
 * default; removal resets both. */
type CatalogSortFilter<FilterId extends string = string> = {
  kind: "sort";
  id: FilterId;
  label: string;
  sortLabel: string;
  sortOptions: SelectOption[];
  sortValue: string;
  onSortChange: (value: string) => void;
  defaultSortValue: string;
  dirLabel: string;
  dirOptions: SelectOption[];
  dirValue: string;
  onDirChange: (value: string) => void;
  defaultDirValue: string;
};

/** One addable filter of the collapsed filter bar (#96), as
 * caller-supplied data: its id, its label, and the control
 * shape (by `kind`) with the values and callbacks the control
 * binds to. */
export type CatalogFilterDefinition<FilterId extends string = string> =
  | CatalogSelectFilter<FilterId>
  | CatalogTextFilter<FilterId>
  | CatalogRangeFilter<FilterId>
  | CatalogSortFilter<FilterId>;

export type CatalogFiltersBarProps<FilterId extends string = string> = {
  /** The addable filters, in chooser order — the caller's data
   * (see the file header): the bar renders a control for a
   * definition only once its filter has been added. */
  filters: CatalogFilterDefinition<FilterId>[];
  /** Filters currently added to the bar (#96). Controlled: when
   * provided, the bar renders exactly these filters' controls;
   * when omitted, the bar tracks the added set internally, seeded
   * from the filters carrying non-default values. */
  activeFilters?: FilterId[];
  /** Fires with the next added set whenever the user adds or
   * removes a filter, in controlled and uncontrolled use alike. */
  onActiveFiltersChange?: (filters: FilterId[]) => void;
  /** Whether the add-filter chooser is open (#96). Controlled
   * like `activeFilters`; uncontrolled when omitted. */
  filterChooserOpen?: boolean;
  onFilterChooserOpenChange?: (open: boolean) => void;
  /** Loading state (#874): renders the skeleton shape
   * described in the file header; no controls render in this
   * state. */
  loading?: boolean;
};

/** The filter-bar prop block the catalog pages share (#587,
 * phase 3): every catalog page — RecipesPage and its public
 * DiscoverPage form — carries the same search and filter
 * value/callback pairs feeding the shared CatalogFiltersBar.
 * Declared once here so the two pages' contracts cannot drift. */
export type CatalogPageFilterProps<FilterId extends string = string> = {
  /** The page's single search state (#973): driven solely by
   * the header search (AppTopBar) — the page renders no search
   * field of its own. The pair stays on the page contract
   * because the host's one search/filter state lives here; the
   * bar no longer consumes it. */
  search: string;
  onSearchChange: (value: string) => void;
  ingredient: string;
  onIngredientChange: (value: string) => void;
  minCalories: string;
  onMinCaloriesChange: (value: string) => void;
  maxCalories: string;
  onMaxCaloriesChange: (value: string) => void;
  minSatiety: string;
  onMinSatietyChange: (value: string) => void;
  maxSatiety: string;
  onMaxSatietyChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
  sortDir: string;
  onSortDirChange: (value: string) => void;
  /** Filters currently added to the bar (#96). Controlled: when
   * provided, the page renders exactly these filters' controls;
   * when omitted, the page tracks the added set internally,
   * seeded from the filters carrying non-default values. */
  activeFilters?: FilterId[];
  /** Fires with the next added set whenever the user adds or
   * removes a filter, in controlled and uncontrolled use alike. */
  onActiveFiltersChange?: (filters: FilterId[]) => void;
  /** Whether the add-filter chooser is open (#96). Controlled
   * like `activeFilters`; uncontrolled when omitted. */
  filterChooserOpen?: boolean;
  onFilterChooserOpenChange?: (open: boolean) => void;
  /** The bar's loading state (#874), passed through to the
   * bar's `loading` prop: see CatalogFiltersBarProps. Named
   * distinctly because RecipesPage already carries a `loading`
   * prop for its public mode's first load. */
  filtersLoading?: boolean;
};

function NumberFilter({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <TextField
      grow
      label={label}
      accessibilityLabel={label}
      keyboardType="numeric"
      value={value}
      onChangeText={onChange}
    />
  );
}

/** Whether a filter carries a non-default value — the
 * uncontrolled seed condition (a preset filter starts added so
 * existing callers keep seeing, and can clear, it). */
function isNonDefault<FilterId extends string>(definition: CatalogFilterDefinition<FilterId>) {
  switch (definition.kind) {
    case "select":
    case "text": {
      return definition.value !== definition.defaultValue;
    }
    case "range": {
      return definition.minValue !== "" || definition.maxValue !== "";
    }
    case "sort": {
      return (
        definition.sortValue !== definition.defaultSortValue ||
        definition.dirValue !== definition.defaultDirValue
      );
    }
  }
}

/** Removal clears the filter's values through its ordinary
 * change callbacks, so a hidden filter never keeps filtering. */
function clearFilter<FilterId extends string>(definition: CatalogFilterDefinition<FilterId>) {
  switch (definition.kind) {
    case "select":
    case "text": {
      definition.onChange(definition.defaultValue);
      break;
    }
    case "range": {
      definition.onMinChange("");
      definition.onMaxChange("");
      break;
    }
    case "sort": {
      definition.onSortChange(definition.defaultSortValue);
      definition.onDirChange(definition.defaultDirValue);
      break;
    }
  }
}

/** One filter definition's control(s), by shape. */
function FilterControl<FilterId extends string>({
  definition,
}: {
  definition: CatalogFilterDefinition<FilterId>;
}) {
  switch (definition.kind) {
    case "select": {
      return (
        <SelectField
          label={definition.label}
          value={definition.value}
          options={definition.options}
          onValueChange={definition.onChange}
        />
      );
    }
    case "text": {
      return (
        <TextField
          label={definition.label}
          accessibilityLabel={definition.label}
          value={definition.value}
          onChangeText={definition.onChange}
          {...(definition.placeholder === undefined ? {} : { placeholder: definition.placeholder })}
        />
      );
    }
    case "range": {
      return (
        <FieldRow>
          <NumberFilter
            label={definition.minLabel}
            value={definition.minValue}
            onChange={definition.onMinChange}
          />
          <NumberFilter
            label={definition.maxLabel}
            value={definition.maxValue}
            onChange={definition.onMaxChange}
          />
        </FieldRow>
      );
    }
    case "sort": {
      return (
        <Col gap="m">
          <SelectField
            label={definition.sortLabel}
            value={definition.sortValue}
            options={definition.sortOptions}
            onValueChange={definition.onSortChange}
          />
          <SelectField
            label={definition.dirLabel}
            value={definition.dirValue}
            options={definition.dirOptions}
            onValueChange={definition.onDirChange}
          />
        </Col>
      );
    }
  }
}

/** The collapsed filter bar (#96), the same bar RecipesPage
 * renders: a small Filters button initially; the
 * button opens a chooser of the filters not yet added, and a
 * filter's control renders only once that filter has been
 * added. The filter definitions are
 * props because the catalogs' data differ. The bar
 * composes the shared primitives for its rows: FieldRow for
 * the at-rest row and an inline remove pairing for each added
 * filter — the two catalogs' bars had converged on those exact shapes
 * independently before this component unified them (#119
 * dedupe). */
export function CatalogFiltersBar<FilterId extends string = string>({
  filters,
  activeFilters,
  onActiveFiltersChange,
  filterChooserOpen,
  onFilterChooserOpenChange,
  loading = false,
}: CatalogFiltersBarProps<FilterId>) {
  const voice = useVoice();
  const showSkeleton = useLoadingScope(loading);
  // Uncontrolled seed: a filter that already carries a non-default
  // value starts added, so existing callers that preset filter
  // values keep seeing (and can clear) those filters.
  const [internalActiveFilters, setInternalActiveFilters] = useState<FilterId[]>(() =>
    filters.filter(isNonDefault).map((definition) => definition.id),
  );
  const [internalChooserOpen, setInternalChooserOpen] = useState(false);
  const active = activeFilters ?? internalActiveFilters;
  const chooserOpen = filterChooserOpen ?? internalChooserOpen;
  const addable = filters.filter((definition) => !active.includes(definition.id));
  const added = filters.filter((definition) => active.includes(definition.id));

  const setActive = (next: FilterId[]) => {
    if (activeFilters === undefined) setInternalActiveFilters(next);
    onActiveFiltersChange?.(next);
  };
  const setChooserOpen = (open: boolean) => {
    if (filterChooserOpen === undefined) setInternalChooserOpen(open);
    onFilterChooserOpenChange?.(open);
  };
  const addFilter = (id: FilterId) => {
    setActive([...active, id]);
    setChooserOpen(false);
  };
  const removeFilter = (definition: CatalogFilterDefinition<FilterId>) => {
    clearFilter(definition);
    setActive(active.filter((filterId) => filterId !== definition.id));
  };

  if (showSkeleton) {
    return (
      <Col gap="m">
        {/* The at-rest row as bones (#874): the small Filters
            button's box, at the 46px at-rest row height. */}
        <FieldRow>
          <BoxSkeleton width={84} height={46} />
        </FieldRow>
      </Col>
    );
  }

  return (
    <Col gap="m">
      {addable.length > 0 ? (
        <FieldRow>
          <Button
            variant="secondary"
            size="sm"
            accessibilityLabel="Add a filter"
            aria-expanded={chooserOpen}
            onPress={() => {
              setChooserOpen(!chooserOpen);
            }}
          >
            Filters
          </Button>
        </FieldRow>
      ) : null}
      {chooserOpen && addable.length > 0 ? (
        <Row middle wrap gap="s">
          {addable.map((definition) => (
            <Button
              key={definition.id}
              variant="secondary"
              size="sm"
              accessibilityLabel={`Add ${definition.label} filter`}
              onPress={() => {
                addFilter(definition.id);
              }}
            >
              {definition.label}
            </Button>
          ))}
        </Row>
      ) : null}
      {added.map((definition) => (
        // The added filter's remove pairing, inlined here (#740 —
        // it was the RemovableField widget, whose only consumer
        // was this bar): a small ghost "Remove" button
        // right-aligned above the field at a 4px gap. Removal
        // semantics (clear the values, hide the field) stay in
        // removeFilter above.
        <Col key={definition.id} gap="xs">
          <Row right>
            <Button
              ghost
              size="sm"
              accessibilityLabel={`Remove ${definition.label} filter`}
              onPress={() => {
                removeFilter(definition);
              }}
            >
              {voice.removableField.removeLabel}
            </Button>
          </Row>
          <FilterControl definition={definition} />
        </Col>
      ))}
    </Col>
  );
}
