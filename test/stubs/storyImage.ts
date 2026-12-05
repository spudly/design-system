/**
 * Inert stand-in for the story image files under
 * src/assets/storyImages/ when built modules load in plain Node:
 * Node can neither resolve the `.jpg` specifier in dist (tsc does
 * not copy assets) nor parse a JPEG as a module. The tests that
 * load built story modules assert structure and markup, never
 * image bytes, so a fixed placeholder string is enough — the
 * real files are exercised by the two Storybooks.
 */
export default "story-image-stub";
