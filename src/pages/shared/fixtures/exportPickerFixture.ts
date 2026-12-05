/** The transfer export-picker fixture the ProfilePage and TransferRecipesView stories share (#979 final tranche). */
export const exportPickerFixture = {
  search: "",
  onSearchChange: () => {
    /* noop */
  },
  items: [
    { id: "r1", label: "Skillet Chicken" },
    { id: "r2", label: "First Soup" },
  ],
  selectedIds: ["r1"],
  onToggle: () => {
    /* noop */
  },
  onSelectAll: () => {
    /* noop */
  },
  onClearSelection: () => {
    /* noop */
  },
  onExport: () => {
    /* noop */
  },
  exportLabel: "Export selected (1)",
};
