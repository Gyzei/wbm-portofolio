# Local Setup and Tests

## Environment evidence
The checked-out app uses PHP with `mysqli` and MySQL. This workspace has Laragon-style Windows paths. `koneksi.php` contains the connection configuration and uses database name `portofolio`; inspect/configure that file for the local environment. The app creates/adjusts several tables at runtime. Do not copy local credentials into documentation.

No Composer/package manifest or build script was found. Admin pages require an authenticated session.
The project is a Git repository; the audit inspected revision `783202e`.

## Tests
- `php tests/interactive-store-test.php` — isolated graph validation; no database needed. Executed during memory audit: **22 checks passed**.
- `php -l admin.php` and `php -l dashboard/interactive.php` — syntax checks; executed during audit and passed.
- `tests/interactive-editor-test.html` — browser regression harness; requires the app reachable on localhost and an authenticated session. It mocks draft-save requests in its iframe and is designed not to write test changes to the database.
- `php tests/interactive-persistence-test.php portofolio_review_<suffix>` — database/filesystem integration test. Only use a disposable database whose name begins `portofolio_review_`; the script reads and restores the existing draft row and creates/removes a temporary video fixture. Not executed during this audit.

## Latest verification
- Scenario/media update: **16** isolated scenario-deletion checks, **27** persistence checks, **24** publication checks, **32** validation checks, and media path-boundary checks passed. Browser fixtures passed **174** editor checks and **14** media-browser checks, including a real paused MP4 thumbnail. See [[docs/features/active-interactive-scenario]], [[docs/features/story-flow-editor]], and [[docs/features/media-library]] for fixture/observer limitations. The persistence harness temporarily supplies ID 1 if absent and restores its absence afterwards; the application does not resurrect it.
- Active public scenarios: `tests/interactive-publication-test.php portofolio_review_scenarios_20261029` passed **24 checks**; validation passed **32** and isolated persistence passed **27**. Standalone `tests/interactive-player-test.html` passed **20 checks** and editor regression passed **165** with static markup/mocked saves and timer-based layout waits. Scenario descriptions, landing cleanup, pause-surface behavior, privacy limits, and visual inspection caveats: [[docs/features/active-interactive-scenario]].
- Multi-scenario persistence: **27 checks passed** on each of two isolated databases, one fresh and one with the legacy tinyint schema. These exercise independent saves, stale revisions, migration and cross-scenario media protection. Authenticated scenario UI has not yet been verified. The test databases `portofolio_review_scenarios_20261029` and `portofolio_review_legacy_scenarios_20261029` were retained.
- Authenticated browser regression: **112 checks passed**, with mocked saves and no test writes to the server. Coverage includes inspector selection, desktop library toggle, and canvas panning with subpixel tolerance. A stale X/Y-input test uses dragging and undo instead, since coordinate fields were removed.
- Scenario menu → `scenario=1` editor verified: dashboard sidebar/topbar hidden, canvas present, return link targets the menu.
- Graph validation: **22 checks passed**. Setup validation: `php tests/setup-admin-test.php`, **4 checks passed** without database access.
- PHP lint passed for auth, setup, admin, editor shell/menu, and setup tests. JavaScript test syntax passed.
- PHP is available at `C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe` even when absent from PATH.
- Successful first-account provisioning on a disposable database and production deployment remain unverified. Persistence was tested only on disposable databases, as noted above.

## First administrator setup
Web requests no longer create accounts. `setup-admin.php` is CLI-only (HTTP returns 404), requires `PORTFOLIO_ADMIN_USERNAME` and `PORTFOLIO_ADMIN_PASSWORD` environment variables, and refuses to create an account if any user already exists. Username accepts 1–50 ASCII letters, numbers, dot, underscore, or dash; password requires 12–72 bytes. It hashes the password and locks the users table during the empty-table check and insert; the database account needs `LOCK TABLES` permission.

For a new installation, set those environment variables privately in the local terminal, then run `php setup-admin.php` from the project root. Do not pass passwords as command-line arguments or commit them. Remove the environment variables immediately afterwards. Existing accounts are not reset or changed; use authenticated Settings to change an old/default password before deployment. No successful provisioning test was run against the live database.
