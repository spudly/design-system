/**
 * Shopping list fixture (#125): line view-models in the page's
 * shape — the quantity labels are pre-composed strings, as the
 * app host composes them from its quantity/unit data.
 */
export const shoppingListFixture = {
  lines: [
    { key: "chicken-breast", name: "Chicken breast", quantityLabel: "2 lb", isChecked: true },
    { key: "heavy-cream", name: "Heavy cream", quantityLabel: "1 pint", isChecked: false },
    { key: "spinach", name: "Baby spinach", quantityLabel: "5 oz", isChecked: false },
    {
      key: "parmesan",
      name: "Parmesan, grated",
      quantityLabel: "1 cup",
      isOptional: true,
      isChecked: false,
    },
    { key: "brownies-mix", name: "Cocoa powder", quantityLabel: null, isChecked: false },
  ],
};
