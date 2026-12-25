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
