---
"@spudly/ui": patch
---

Replace the real family names used as sample user data in the AdminUsers fixture, stories, and tests with invented names: the sample admin is now "Alex Morgan" (alex@example.com) and the second sample user is now "Jamie Lee" (jamie@example.com). Story and fixture consumers that render the sample users (AdminUsersPage, Avatar, AppTopBar profile, SectionCard/ContentComposite cards) now show the invented names and emails; no component behavior changes.
