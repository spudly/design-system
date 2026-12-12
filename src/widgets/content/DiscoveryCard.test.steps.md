---
component: DiscoveryCard
run_when:
  - "src/widgets/content/DiscoveryCard.tsx, src/widgets/content/DiscoveryCard.stories.tsx, or a changeset naming DiscoveryCard."
---

# DiscoveryCard — manual test steps

Colocated manual test steps for `src/widgets/content/DiscoveryCard.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## DiscoveryCard

Open in `Widgets/Content/DiscoveryCard`: Default, WithActions, Loading.

1. **Default** renders the photo-forward tile — a full-width photo
   placeholder on top, the title below it — with **no** author line,
   **no** nutrition/satiety line, and **no** action buttons anywhere
   on the tile.
2. **WithActions** renders the same tile with three toggleable icon
   buttons (no border/background) overlaid in the photo's
   bottom-right corner. The first ("Save this recipe") is pressed;
   the others are not. Activating a button does **not** navigate;
   the card's link is a sibling of the buttons, never their parent.
3. Each button's accessible name is its host-supplied label
   ("Save this recipe", "Not interested in this recipe", "Show less
   like this") and its pressed state is announced (`aria-pressed`
   on web — verify with a screen reader or the browser's
   accessibility inspector).
4. **Loading** renders the tile's skeleton — a full-width photo
   bone and a title bone — with no link.
