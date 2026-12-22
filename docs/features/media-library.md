# Media library

Authenticated administrators upload, browse, rename, and delete local media. The upload handler accepts an extension allowlist for images, videos and documents with a 10 MB limit, stores new files under `uploads/`, and records their address and name in MySQL. Renaming changes the display name, not the physical path. Existing files under `assets/` are not moved and remain accessible.

If recording a newly uploaded file fails, the handler reports failure and removes that new file. Cleanup failures are logged. If MySQL reports a lost connection, the insert outcome can be unknown, so the file is retained and logged for reconciliation instead of risking deletion of a recorded file. Existing orphaned uploads are not cleaned automatically.

The interactive editor lists existing MP4, WebM and MOV files under `uploads/` or the legacy `assets/` root. Deletion checks all interactive scenarios and canonical path aliases; referenced videos are protected, and unused files are unlinked after the database deletion commits. Source media remains when a scene is removed. See [[docs/features/story-flow-editor]] and [[docs/decisions/DECISIONS]].

## Grid and video thumbnails
The main library grid uses `auto-fit` tracks with a minimum card width of 190px (or the available width on smaller screens). Cards expand across the row when few results remain. Grid pagination adapts to two rows of the current column count and resets to the first page on container resize or view changes; the final page may have fewer items. List view retains eight-item pagination. Search/type filters, sort order, and first/previous/next/last navigation remain available.

MP4/WebM/MOV preview links contain muted, paused video thumbnails with no controls or autoplay. An IntersectionObserver loads metadata only near the viewport and requests the early frame via `#t=0.1`; the video appears after `loadeddata`. File-type labels remain as a fallback if decoding fails. The same video node is retained when browsing/filtering/sorting cards. No server transcoding, generated-poster files, or new dependencies are required; unsupported browser codecs still show the file-type fallback.

`tests/media-browser-test.html` passed **14 browser checks**, covering desktop full rows, next/last pages, full-width sparse results, list/grid switching, mobile resize, lazy loading, a real paused MP4 decode, codec fallback, and safe scenario confirmation/cancel. It uses the existing `assets/video/e5294d6d9324fc41b627fc98e06c916e.mp4` for the decode assertion; a dedicated fixture is needed if that source is removed. Observer callbacks are driven explicitly because the browser's review window is not visible; actual layout/styles and native decoding are unchanged. No form submissions or database writes occurred. The authenticated media page and HTTP deletion still need manual verification.

**Verification:** `tests/interactive-media-path-test.php` checks new and legacy roots, aliases and traversal without a database; graph validation also passed. Upload and deletion end-to-end for the new root remain unverified. **Limitations:** the upload handler checks extensions and size; media verification or transcoding is not implemented. Browser codec support varies. Database/filesystem integration tests require a disposable database; see [[docs/technical/TESTING-AND-SETUP]].

`tests/media-upload-test.php` passed with temporary tables on a disposable database: it checks successful recording, failed inserts in strict and non-strict MySQL modes, and preservation of unrelated files. Real HTTP upload, connection-loss ambiguity, and failed file cleanup were not tested.

## Related project files
- [dashboard/dashboard.js](../../dashboard/dashboard.js) — responsive pagination, lazy video previews, and confirmation dialogs.
- [dashboard/styles/media-library.css](../../dashboard/styles/media-library.css) and [dashboard/consistency.css](../../dashboard/consistency.css) — full-width grid and video sizing.
- [tests/media-browser-test.html](../../tests/media-browser-test.html) and [tests/media-browser-test.js](../../tests/media-browser-test.js) — isolated dashboard/browser fixture.
- [admin.php](../../admin.php) — upload and media management actions.
- [dashboard/media-store.php](../../dashboard/media-store.php) — upload record and failure cleanup.
- [tests/media-upload-test.php](../../tests/media-upload-test.php) — isolated upload recording and cleanup checks.
- [dashboard/interactive-store.php](../../dashboard/interactive-store.php) — media paths and deletion safeguards.
- [tests/interactive-media-path-test.php](../../tests/interactive-media-path-test.php) — path boundary checks.
