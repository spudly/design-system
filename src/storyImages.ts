/**
 * Story image fixtures, web half (#1047) — the platform-split
 * counterpart of ./storyImages.native.ts.
 *
 * Vite resolves each `.jpg` import to the committed file's local
 * URL string, so the exports keep the string shape the consuming
 * stories pass into page/view props, with no network involved.
 * The determinism rule behind the fixtures lives in
 * ./storyFixtures.ts.
 */

/** 800x400 placeholder for the wide image shapes (hero, banner). */
export { default as storyImageWide } from "./assets/storyImages/storyImageWide.jpg";

/** 160x160 placeholder for the square image shapes (row, avatar). */
export { default as storyImageSquare } from "./assets/storyImages/storyImageSquare.jpg";

/** 400x800 placeholder for the portrait image shape (#721): its
 * 0.5 natural ratio is taller than Thumbnail's hero clamp, so a
 * story rendering it proves the frame clamps to 0.75. */
export { default as storyImagePortrait } from "./assets/storyImages/storyImagePortrait.jpg";

/** 1600x400 placeholder for the extreme-wide image shape (#721):
 * its 4.0 natural ratio is wider than Thumbnail's hero clamp, so
 * a story rendering it proves the frame clamps to 2.25. */
export { default as storyImagePanorama } from "./assets/storyImages/storyImagePanorama.jpg";

/** 784x464 turkey hero photo for RecipeDetailPage (#721 fidelity
 * round): cropped from the visual direction image itself,
 * replacing the generated gradient placeholder as the page's
 * hero fixture. The crop is FULL-BLEED (#1067, PR #1071 fix
 * round 2): the original crop carried the direction image's
 * page-background margins and rounded corners baked in (~35px
 * per side), so the photo's visible content ended ~41px inside
 * the hero frame on desktop and the hero overlay's star rows —
 * correctly inset 32px from the FRAME — read as overflowing
 * the photo's right edge. Story photos fill their frame edge
 * to edge, like every other fixture here. */
export { default as storyImageRecipeHero } from "./assets/storyImages/storyImageRecipeHero.jpg";

/** 1000x560 landing showcase photo for the Tweak feature (#1002):
 * ingredients and a recipe on a kitchen counter (Unsplash
 * photo-1466637574441-749b8f19452f). */
export { default as storyImageLandingTweak } from "./assets/storyImages/storyImageLandingTweak.jpg";

/** 1000x560 landing showcase photo for the Import feature (#1002):
 * an open cookbook beside a cooking pan (Unsplash
 * photo-1495521821757-a1efb6729352). */
export { default as storyImageLandingImport } from "./assets/storyImages/storyImageLandingImport.jpg";

/** 1000x560 landing showcase photo for the Meal planning feature
 * (#1002): a table of planned meals (Unsplash
 * photo-1490645935967-10de6ba17061). */
export { default as storyImageLandingMealPlanning } from "./assets/storyImages/storyImageLandingMealPlanning.jpg";

/** 1000x560 landing showcase photo for the Cook mode feature
 * (#1002): hands cooking at a stove (Unsplash
 * photo-1556910103-1c02745aae4d). */
export { default as storyImageLandingCookMode } from "./assets/storyImages/storyImageLandingCookMode.jpg";

/** 1000x560 landing showcase photo for the MCP feature (#1002):
 * a plated rice dish (Unsplash photo-1512058564366-18510be2db19). */
export { default as storyImageLandingMcp } from "./assets/storyImages/storyImageLandingMcp.jpg";

/** 480x360 community-rail photo (#1002): a chicken dish (Unsplash
 * photo-1504674900247-0877df9cc836). */
export { default as storyImageLandingRailChicken } from "./assets/storyImages/storyImageLandingRailChicken.jpg";

/** 480x360 community-rail photo (#1002): a wood-fired pizza
 * (Unsplash photo-1565299624946-b28f40a0ae38). */
export { default as storyImageLandingRailPizza } from "./assets/storyImages/storyImageLandingRailPizza.jpg";
