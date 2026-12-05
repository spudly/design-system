import { unifiedLandingFeaturesA } from "./unifiedLandingFeaturesAFixture.js";
import { unifiedLandingFeaturesB } from "./unifiedLandingFeaturesBFixture.js";

/**
 * Unified landing fixture (#1002): the feature
 * showcases both variants render (one `features`
 * array, in render order).
 */
export const unifiedLandingFeaturesFixture = {
  featuresTitle: "Everything you need to cook",
  features: [...unifiedLandingFeaturesA, ...unifiedLandingFeaturesB],
};
