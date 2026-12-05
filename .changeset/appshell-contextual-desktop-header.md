---
"@spudly/ui": patch
---

AppShellPage contextual header is now viewport-conditional (#1069): when a page supplies `contextualHeader` together with its standard header data (brand, nav, search, actions), the shell renders the standard header on web at desktop width (above the DS's 640px desktop breakpoint) and the slim contextual bar on web below that width and on native. The host API is unchanged — hosts keep supplying the contextual header and their standard header data unconditionally and write no viewport code; the DS makes the switch itself. Pages that supply a contextual header with no brand data still render the slim bar at every width, and pages that supply no contextual header are unchanged. Test: open the AppShellPage stories ContextualHeaderDesktopWeb (standard header renders) and ContextualHeaderMobileWeb (slim bar renders) with the same supplied data, and confirm the slim bar on native.
