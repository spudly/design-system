---
"@spudly/ui": minor
---

Add `UnifiedLandingPage` (#1002, companion to eciperay#832): one unified page for Eciperay's `/` surface whose lead varies by auth state — guests get the hero with sign-in/sign-up link CTAs, signed-in users get a personalized lead with today's meal plan (plan title + the day's entries) and their recent recipes through the shared recipe row with the HomePage cook-log form contract. Both variants share a public recipe rail (cards data-shaped like `PublicRecipeDiscoveryItem` — photo, title, community rating, author — rendered through `DiscoveryCard` in the host's server order) and five fixed feature showcase slots with real href entry points: AI Tweak, recipe import, meal planning, cook mode, and the MCP server. Consent/install banners and the BigFooter keep the LandingPage data conventions, so the eciperay host can collapse its guest/signed-in HomeEntry fork onto this page and retire the separate compositions.
