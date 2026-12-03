/**
 * Shared page fixtures for the contract tests (#979): fixture
 * objects several test files used to copy verbatim.
 */
export const publicRecipeReadyFixture = {
  state: "ready",
  viewer: "signedOut",
  overview: {
    title: "Landmark Soup",
    servingsLabel: "4",
    tags: [],
  },
  ctas: {
    variant: "signedOut",
  },
  onSignUpPress: () => {
    /* noop */
  },
  onClonePress: () => {
    /* noop */
  },
  onGetAppPress: () => {
    /* noop */
  },
  ingredients: {
    servings: 4,
    onServingsChange: () => {
      /* noop */
    },
    scaleValue: "1",
    onScaleChange: () => {
      /* noop */
    },
    ingredients: [
      {
        id: "salt",
        label: "1 tsp salt",
        isOptional: false,
        isMissing: false,
      },
    ],
    onIngredientPress: () => {
      /* noop */
    },
    substitutions: [],
  },
  instructions: {
    instructions: [
      {
        id: "step-1",
        stepNumber: 1,
        body: "Stir everything together.",
      },
    ],
  },
};

export const legalDocumentChrome = {
  title: "Privacy Policy",
  lastUpdated: "July 22, 2026",
  brandLabel: "Eciperay",
  brandHref: "/",
  signInLabel: "Sign in",
  signInHref: "/login",
  footer: {
    brand: {
      label: "Eciperay",
      href: "/",
    },
    columns: [
      {
        title: "Legal",
        links: [
          {
            label: "Privacy Policy",
            href: "/privacy",
          },
          {
            label: "Terms of Service",
            href: "/terms",
          },
        ],
      },
    ],
    storeLinks: [],
    socialLinks: [],
  },
};
