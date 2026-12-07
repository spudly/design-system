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
