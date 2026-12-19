/**
 * Contexts (#1258): the package's React contexts, published as the
 * `@spudly/ui/contexts` subpath. The loading-scope context lives
 * here because the pages wrap their loading regions in it, so a
 * host composing a page needs the same scope the page reads.
 */
export { LoadingScope, useLoadingScope, type LoadingScopeProps } from "./LoadingScope.js";
