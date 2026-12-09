---
"@spudly/ui": patch
---

AdminDataQualityPage row actions now give feedback where your eye already is (#1118): while an action runs, exactly its button disables and shows a spinner in its icon slot, to the left of its unchanged label, and when it finishes the button returns to normal and a toast on the page names what completed ("Image generated.", "Linking pass completed.", "Provenance saved.", "Recipe reworded.", "Recipe made public."). The top-of-page success alert from #1112 is gone, and failures report through the same toast ("Couldn't generate the image. Please try again.", and likewise for the other operations) — there is no page-level error alert; on failure the row's warnings stay and its data is unchanged. Button gains a `loading` prop that renders the spinner in its icon slot and disables the button while set.
