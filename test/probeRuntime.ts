/**
 * Shared SSR probe runtime for the hook contract tests
 * (#1032 tranche 9 dedup): React plus the server renderer,
 * loaded once per test process. The hook tests (the
 * AdminUsers toggle/delete hooks, the meal form story
 * hooks) each carried a copy of this loader; it lives here
 * once, and each file's probe component captures its own
 * hook's return.
 */
export type ProbeRuntime = {
  React: typeof import("react");
  renderToString: (element: import("react").ReactNode) => string;
};

let probePromise: Promise<ProbeRuntime> | undefined;

/** Load the shared probe runtime (memoized per process). */
export function loadProbeRuntime(): Promise<ProbeRuntime> {
  probePromise ??= (async () => {
    const reactModule = await import("react");
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: ProbeRuntime["renderToString"];
    };
    return { React: reactModule.default, renderToString };
  })();
  return probePromise;
}
