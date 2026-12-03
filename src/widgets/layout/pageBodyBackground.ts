/**
 * Paint the page background on the document body itself (#971).
 *
 * Stephen's ruling (2026-12-03): a page background sits on the
 * <body> element at full viewport height — painting a taller
 * inner element instead does not cover overscroll and breaks
 * the moment the shell geometry changes. This is the DS's owned
 * seam for that paint on web: it sets the body's background
 * color and returns a function restoring the previous value.
 * Outside a DOM (SSR, native) it is a no-op.
 */
export function applyPageBackgroundToBody(color: string): () => void {
  const doc = (
    globalThis as {
      document?: { body?: { style: { backgroundColor: string } } };
    }
  ).document;
  const body = doc?.body;
  if (!body) {
    return () => {
      /* no DOM (SSR/native): nothing was painted, nothing to restore */
    };
  }
  const previous = body.style.backgroundColor;
  body.style.backgroundColor = color;
  return () => {
    body.style.backgroundColor = previous;
  };
}
