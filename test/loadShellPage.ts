/**
 * Shared loader for the shell-page contract tests (#979).
 *
 * The memorize page tests all load the same way: the internal
 * dist surface, plus the BigFooter shell module and (for the
 * list pages) the BoundedList module loaded directly — the pages
 * barrel is not Node-importable — merged under the page's own
 * module. Only the page module differs per file.
 */
import { loadInternalDist } from "./internalDist.js";

export async function loadShellPage<T extends Record<string, unknown> = Record<string, unknown>>(
  pageRel: string,
  options?: { withList?: boolean },
): Promise<T> {
  const dist: Record<string, unknown> = await loadInternalDist();
  const shell = (await import("../dist/widgets/content/BigFooter.js")) as Record<string, unknown>;
  const page: Record<string, unknown> = (await import(`../dist/${pageRel}`)) as Record<
    string,
    unknown
  >;
  if (options?.withList) {
    const list = (await import("../dist/pages/shared/BoundedList.js")) as Record<string, unknown>;
    return {
      ...dist,
      BigFooterShell: shell.BigFooterShell,
      BoundedList: list.BoundedList,
      ...page,
    } as T;
  }
  return { ...dist, BigFooterShell: shell.BigFooterShell, ...page } as T;
}
