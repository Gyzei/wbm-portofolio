# AI Context

## Project
PHP/MySQL portfolio and admin CMS with an interactive branching-video editor.

## Current State
Admins select a saved scenario below Highlights and edit its description. Playback hides the center icon; tapping video pauses. Landing omits restart/scene footer. Behavior/tests: [[docs/features/active-interactive-scenario]]. Uploads support `uploads/` and legacy `assets/`; admin setup is CLI-only.

## TODO
- [ ] Fix CSRF/SVG/URL risks: [[docs/technical/REPOSITORY-AUDIT]].
- [ ] Add login throttling.
- [ ] Verify authenticated active-scenario form/preview on desktop/mobile.
- [ ] Verify first-admin setup on a disposable database.
- [ ] Confirm administrator password changed from former default.
- [ ] Test `uploads/` upload/deletion end-to-end on disposable data.

## Critical Constraints
- Preserve source media, auth/CSRF, server-side graph/media validation, and revision locking.
- Run persistence tests only against isolated `portofolio_review_*` databases.

## References
- Root entrypoint: [[README]]
- Docs index: [[docs/INDEX]]

## Session Handoff
Localhost works; authenticated activation remains unverified. No live scenario was activated. Use Laragon PHP's absolute path.
