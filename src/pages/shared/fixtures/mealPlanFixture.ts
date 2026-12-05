export type MealPlanDayFixture = {
  day: string;
  dateLabel: string;
  dish: string;
  meta: string;
};

/** Fixed week — the date labels are literals on purpose (page fixtures use fixed literals, never the current date). */
export const mealPlanFixture: { weekLabel: string; days: MealPlanDayFixture[] } = {
  weekLabel: "Week of Monday, October 19, 2026",
  days: [
    { day: "Monday", dateLabel: "Oct 19", dish: "Creamy Tuscan Garlic Chicken", meta: "30 min" },
    { day: "Tuesday", dateLabel: "Oct 20", dish: "Classic Stuffed Peppers", meta: "45 min" },
    { day: "Wednesday", dateLabel: "Oct 21", dish: "Arroz con Pollo", meta: "50 min" },
    { day: "Thursday", dateLabel: "Oct 22", dish: "Vegetable Stir-Fry", meta: "25 min" },
    { day: "Friday", dateLabel: "Oct 23", dish: "Homemade Pizza", meta: "40 min" },
    { day: "Saturday", dateLabel: "Oct 24", dish: "Fudgy Brownies", meta: "Dessert · 35 min" },
    { day: "Sunday", dateLabel: "Oct 25", dish: "Leftovers", meta: "No cooking" },
  ],
};
