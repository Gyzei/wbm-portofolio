# Public portfolio

`index.php` reads projects, up to five ordered highlights, and profile data from MySQL. Visitors can browse the highlights slideshow, pause it, filter projects by category, load more projects, follow project links, and view profile/contact information. Navigation and a back-to-top control help move between sections; reduced-motion preferences affect animations and slideshow behavior.

Project order is stable within a visitor session and prioritizes projects with links. Highlights without entries show fallback content. Public data is maintained in [[docs/features/content-management]] and [[docs/features/media-library]].

An optionally enabled [[docs/features/active-interactive-scenario]] appears directly below Highlights, before Projects. Its saved title, branching player, and navigation link are omitted when no valid scenario is active. The admin selects the scenario from Video Interaktif; saved edits to that scenario are immediately reflected publicly.

**Verification:** the new story section was visually checked using isolated-data fixtures at desktop/tablet/mobile widths; public player and publication test results are recorded in [[docs/features/active-interactive-scenario]]. Existing slideshow/project behavior was not comprehensively retested.

## Related project files
- [index.php](../../index.php) — public portfolio rendering.
- [portfolio-refresh.js](../../portfolio-refresh.js) — public page interactions.
