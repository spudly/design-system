/**
 * Meals hub fixture (#125): meal rows carry pre-composed
 * subtitles (member count plus nutrition summary), and the plans
 * are MealPlansPageItem rows, as the app host composes both.
 */
export const mealsHubFixture = {
  meals: [
    {
      id: "sunday-dinner",
      href: "/meals/sunday-dinner",
      title: "Sunday Chicken Dinner",
      subtitle: "2 recipes · 1,240 cal",
    },
    {
      id: "taco-night",
      href: "/meals/taco-night",
      title: "Taco Night",
      subtitle: "3 recipes · 980 cal",
    },
    {
      id: "pizza-friday",
      href: "/meals/pizza-friday",
      title: "Pizza Friday",
      subtitle: "1 recipe",
    },
  ],
  plans: [
    {
      id: "week-of-oct-19",
      href: "/meal-plans/week-of-oct-19",
      title: "Week of October 19",
      subtitle: "7 entries · 2026-10-19 – 2026-10-25",
    },
    {
      id: "week-of-oct-26",
      href: "/meal-plans/week-of-oct-26",
      title: "Week of October 26",
      subtitle: "5 entries",
    },
  ],
};
