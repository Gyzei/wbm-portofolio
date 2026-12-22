# AI Context

## Project
PHP/MySQL portfolio and admin CMS with an interactive branching-video editor.

## Current State
Scenarios support publishing and guarded deletion. Media has full-row grids/video thumbnails; canvas retains video elements. Details/tests: [[docs/features/active-interactive-scenario]], [[docs/features/media-library]]. Admin setup remains CLI-only.

## TODO
- [ ] Fix CSRF/SVG/URL risks: [[docs/technical/REPOSITORY-AUDIT]].
- [ ] Add login throttling.
- [ ] Verify authenticated scenario activation/deletion and media UI on desktop/mobile.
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
Localhost works; authenticated form submission remains unverified. No live scenario was changed during tests. Use Laragon PHP's absolute path.
