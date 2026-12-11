import { createContext, useContext, type ReactNode } from "react";

/**
 * Internal loading-state context (#278): the mechanism composites
 * use to tell their OWN sub-parts that the composite is loading,
 * without prop-drilling the flag through every internal layer.
 *
 * The PUBLIC contract stays the explicit `loading` prop on the
 * composite itself. A composite wraps its internals in
 * <LoadingScope active={loading}>;
 * internal pieces read useLoadingScope() to swap content for
 * skeletons. Standalone primitives (BoxSkeleton and friends) take
 * no loading prop at all: rendering one IS the loading state.
 *
 * The scope is exported from the package root as a named
 * exception for the host-inlining program (#1162/#1164): pages
 * wrap their loading regions in it, so an inlined host copy of a
 * page composes it from the root rather than re-creating the
 * context (a second context instance would silently disconnect
 * the scope from the pieces reading it).
 */

const LoadingScopeContext = createContext(false);

export type LoadingScopeProps = {
  /** Whether the enclosing composite is in its loading state. */
  active?: boolean;
  /**
   * The composite's internal pieces. They render inside the provider
   * and pick up the loading state through useLoadingScope() — swap
   * content for skeletons there instead of receiving a loading flag
   * drilled through every internal layer as a prop.
   */
  children?: ReactNode;
};

export function LoadingScope({ active = false, children }: LoadingScopeProps) {
  return <LoadingScopeContext.Provider value={active}>{children}</LoadingScopeContext.Provider>;
}

/**
 * Whether this piece is loading: the caller's own `loading` prop
 * (passed as the override) OR the nearest enclosing composite's
 * scope — either one puts the piece into its loading state, so
 * callers write `useLoadingScope(loading)` instead of repeating
 * the `loading || scopedLoading` combination at every call site
 * (Stephen on #551).
 */
export function useLoadingScope(loadingProp?: boolean): boolean {
  const scopedLoading = useContext(LoadingScopeContext);
  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- boolean scope: an explicit false prop must fall through to the context value; ?? would keep false.
  return loadingProp || scopedLoading;
}
