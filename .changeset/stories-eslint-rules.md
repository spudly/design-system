---
"@spudly/ui": patch
---

Storybook stories now follow the same design-system ESLint rules as shipped code (#1036): the stories exemption blocks are removed from eslint.config.ts, so `no-page-styling`, `no-margin-spacing`, and `no-direct-stacks` apply to every `.stories.tsx` file. All 367 violations that surfaced are burned down — story layout composes through Row/Col/Spacer (XStack/YStack are gone from stories), margin spacing became parent gap/padding, and the loading-overlay story pattern (a skeleton layered over the loaded surface at reduced opacity) moved into the `SkeletonOverlayFrame` widget in src/widgets/data, which now takes the frame's width/maxWidth/height/padding as props so each story keeps its exact demo frame. No new allowlist entries. One judgment call: composite story frames that used a 20px gap (no t-shirt size exists for 20) now use gap "xl" (24px). Rendered component output is unchanged — only story scaffolding moved.
