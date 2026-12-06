// Scope fallback paths (issue #114): changed paths that feed
// every render or the harness itself — any one of them forces
// the full capture set, never a silently reduced one. Split out
// of scope.ts for the shared max-lines cap.

// Changed paths that feed every render or the harness itself: any
// one of them forces the full capture set (issue #114's fallback
// list — never silently reduce coverage).
const FALLBACK_PREFIXES = [
  "src/tokens/",
  "src/themes/",
  "tools/visualRegression/",
  "apps/storybook/",
  ".github/workflows/",
  ".storybook/",
];
const FALLBACK_EXACT = new Set([
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "src/tamagui.config.ts",
]);
const FALLBACK_PATTERNS = [
  /^babel\.config\.[jt]s$/,
  /^metro\.config\.[jt]s$/,
  /^tsconfig\..+\.json$/,
  /^vite\.config\.[jt]s$/,
];

export function isFallbackPath(file: string): boolean {
  return (
    FALLBACK_EXACT.has(file) ||
    FALLBACK_PREFIXES.some((p) => file.startsWith(p)) ||
    FALLBACK_PATTERNS.some((re) => re.test(file))
  );
}

