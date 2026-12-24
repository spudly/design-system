import { Row } from "../../widgets/layout/Row.js";
import { Col } from "../../widgets/layout/Col.js";
import { Spacer } from "../../widgets/layout/Spacer.js";
import { useLoadingScope } from "../../contexts/LoadingScope.js";
import { tokens } from "../../tokens/tokens.js";
import { BoxSkeleton } from "../../widgets/feedback/BoxSkeleton.js";
import { Button } from "../../widgets/actions/Button.js";
import { SkeletonBone } from "../../widgets/feedback/SkeletonClock.js";
import { Text } from "../../widgets/data/Text.js";
import { LINE_BOXES } from "../../widgets/feedback/TextSkeleton.js";
import { SearchField } from "../../widgets/form/SearchField.js";
import { useVoice } from "../../voice/index.js";

export type BulkSelectToolbarProps = {
  /** Controlled value of the toolbar's search field; the caller filters its list by it. */
  search: string;
  /** Called with the search text as the user edits the search field. */
  onSearchChange: (text: string) => void;
  /** Placeholder for the search field. Defaults to the voice object's bulkSelectToolbar search placeholder. */
  searchPlaceholder?: string;
  /** How many items are currently selected; drives the "N selected" count and disables Clear selection at zero. */
  selectedCount: number;
  /** How many items the current filter shows; Select all disables at zero. */
  filteredCount: number;
  /** Disables the search field's companion actions and both selection buttons, e.g. while the list is unavailable. */
  disabled?: boolean;
  /** A bulk operation is in flight: controls disable as if `disabled`. */
  busy?: boolean;
  /** Called when Select all is pressed; the caller adds every currently filtered item to the selection. */
  onSelectAll: () => void;
  /** Called when Clear selection is pressed; the caller empties the selection. */
  onClearSelection: () => void;
  /** Text for the select-all button. Defaults to the voice object's bulkSelectToolbar select-all label. */
  selectAllLabel?: string;
  /** Text for the clear-selection button. Defaults to the voice object's bulkSelectToolbar clear-selection label. */
  clearSelectionLabel?: string;
};

/**
 * Toolbar for bulk-selection lists: a search field over a wrapping row of
 * ghost select-all / clear-selection buttons and a hint-styled
 * "N selected" count (rendered only when something is selected). The row
 * centers its children vertically, so the count — a bare text element
 * without the buttons' vertical padding — sits on the buttons' midline
 * instead of hugging the top of the row (#175). Select all
 * disables when the controls are disabled or busy, or when the filter
 * shows nothing; Clear selection disables when the controls are
 * disabled or busy, or when nothing is selected — a selection can
 * always be cleared, even when the current filter (or an error state
 * in the caller) hides the selected items. Selection state is the
 * caller's — the toolbar only reports presses and renders the counts
 * it is given.
 *
 * Loading (#278): inside an active LoadingScope the toolbar
 * skeletonizes with the composite it belongs to — the ghost
 * buttons bone through Button's own scope handling, the search
 * field renders as a field-shaped bone at the field's own box
 * (its measured row height, its corner radius), and the
 * selection count renders as a text bone in its slot, sized from
 * the count text the way Button sizes a ghost label bone. No
 * live input, placeholder, or real count shows while loading:
 * the search filters the very list that is loading, and the
 * count describes that list's selection, so both are content
 * the skeleton stands in for (Stephen on #579).
 */
export function BulkSelectToolbar({
  search,
  onSearchChange,
  searchPlaceholder,
  selectedCount,
  filteredCount,
  disabled = false,
  busy = false,
  onSelectAll,
  onClearSelection,
  selectAllLabel,
  clearSelectionLabel,
}: BulkSelectToolbarProps) {
  const voice = useVoice();
  const resolvedSearchPlaceholder = searchPlaceholder ?? voice.bulkSelectToolbar.searchPlaceholder;
  const resolvedSelectAllLabel = selectAllLabel ?? voice.bulkSelectToolbar.selectAllLabel;
  const resolvedClearSelectionLabel =
    clearSelectionLabel ?? voice.bulkSelectToolbar.clearSelectionLabel;
  const controlsDisabled = disabled || busy;
  const showSkeleton = useLoadingScope();
  const selectedText = voice.bulkSelectToolbar.selectedLabel(selectedCount);

  return (
    <Col>
      {showSkeleton ? (
        // The search field's bone (#278): the field's own box —
        // measured against the rendered field, its row is 46px:
        // the 44px glyph box plus the container's two 1px
        // borders (a flat 44 left the toolbar below shifted up
        // by the borders). The bone's radius is the field's own
        // (radii.md). In the field's slot, the rows below keep
        // their places.
        <BoxSkeleton height={46} />
      ) : (
        <SearchField
          value={search}
          onChangeText={onSearchChange}
          placeholder={resolvedSearchPlaceholder}
        />
      )}
      <Row wrap middle gap="m">
        <Button
          ghost
          size="sm"
          disabled={controlsDisabled || filteredCount === 0}
          onPress={onSelectAll}
        >
          {resolvedSelectAllLabel}
        </Button>
        <Button
          ghost
          size="sm"
          disabled={controlsDisabled || selectedCount === 0}
          onPress={onClearSelection}
        >
          {resolvedClearSelectionLabel}
        </Button>
        {selectedCount > 0 ? (
          showSkeleton ? (
            // The count's bone (#278): one text bone in the
            // count's slot — the hint size's bone height, the
            // width estimated from the count text the way
            // Button estimates a ghost label bone's width.
            <SkeletonBone
              width={Math.max(
                24,
                Math.round(selectedText.length * tokens.typography.fontSize.sm * 0.52),
              )}
              height={LINE_BOXES.sm.bone}
              borderRadius="$radiusMd"
            />
          ) : (
            <Text variant="hint">{selectedText}</Text>
          )
        ) : null}
      </Row>
      <Spacer y="m" />
    </Col>
  );
}
