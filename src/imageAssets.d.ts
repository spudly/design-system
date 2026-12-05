/**
 * Bundler asset modules have no TypeScript surface of their own:
 * web bundlers resolve a `.jpg` import to the file's URL string,
 * which is the shape the web half of the story-image fixtures
 * (./storyImages.ts) relies on. Metro resolves the same import to
 * an asset handle instead — ./storyImages.native.ts never treats
 * the import as a string.
 */
declare module "*.jpg" {
  const src: string;
  export default src;
}
