---
component: TabBarView
run_when:
  - "src/views/shared/TabBarView.tsx, src/views/shared/tabIconsById.ts, their stories, AppShellPage's tabBar prop, or a changeset naming the tab bar."
---

# TabBarView — manual test steps

Colocated manual test steps for `src/views/shared/TabBarView.tsx` (design-system #933).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## TabBarView

Open in `Views/Shared/TabBarView`: Default, NoActiveTab,
UnknownTab, LongLabels; and in `Pages/Eciperay/AppShellPage`:
WithTabBar.

1. Default: the bottom bar renders Home / Recipes / Meals /
   Add / Profile, each with its glyph above its label;
   Recipes (the active tab) carries the active ink and
   selected state, the rest the muted ink.
2. NoActiveTab: no tab is selected; all tabs render muted.
3. UnknownTab: the Settings tab renders label-only (no
   glyph) — the #880 default for ids the shared map does
   not know.
4. LongLabels: long labels stay readable and the bar does
   not overflow its frame.
5. WithTabBar (AppShellPage): the bar sits at the shell's
   bottom edge below the page content; the top bar and
   content are unchanged from the shell's other stories.

**Run when:** `src/views/shared/TabBarView.tsx`,
`src/views/shared/tabIconsById.ts`, their stories,
AppShellPage's tabBar prop, or a changeset naming the tab bar.
