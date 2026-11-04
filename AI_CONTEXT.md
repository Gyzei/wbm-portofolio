# AI Context

## Project
PHP/MySQL portfolio and admin CMS with an interactive branching-video editor.

## Current State
Interactive scenarios have scene questions, styled choices over blurred video, and centered playback controls; native fullscreen buttons are suppressed in Chromium. Latest checks/limits: [[docs/features/interactive-video-draft]]. Uploads support `uploads/` and legacy `assets/`; admin setup is CLI-only.

## TODO
- [ ] Fix CSRF/SVG/URL risks: [[docs/technical/REPOSITORY-AUDIT]].
- [ ] Add login throttling.
- [ ] Verify authenticated scenarios/preview on desktop/mobile.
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
Localhost is unreachable; start the local server before browser checks. Use Laragon PHP's absolute path; never provision/test persistence on the live database.
