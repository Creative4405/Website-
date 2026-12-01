# Client Experiences release and rollback - 19 October 2026

**HOLD: local candidate only; no production deployment.** The existing full audit, reviews, navigation and footer release procedures remain applicable. This targeted presentation change is not a production-readiness sign-off.

## Review and prerequisites

The source change replaces the broken legacy About block and compact homepage review fallback with one shared component. It retains the existing project/review URLs, all review submission/moderation/consent rules and the eight-section homepage. Shared CSS is rebuilt through the normal existing stylesheet pipeline; no new client dependency, module, font, image or stylesheet request is introduced.

Review `FCG_CLIENT_EXPERIENCES_LAYOUT_REPORT.md`, before/after screenshots, `docs/client-experiences-changed-files-2026-10-19.json`, the tested archive checksum and `experiences-manifest.json` before release.

The full candidate is based on the immutable footer candidate and contains the current local navigation/reviews/footer work. **It is not a standalone patch against an unverified live document root.** Confirm which earlier features are currently deployed and which release gates still apply. Do not infer the current production baseline from older reports, an HTTP 200 response or a historical backup. Retention/moderation ownership, actual mailbox receipt and external/hosting failures retain their own status and evidence; this visual correction does not resolve them.

Before any upload/extraction, obtain and download a **fresh current production backup** of `/home/futurec2/domains/futurecreativegroup.co.za/public_html` and required private state outside it. Verify CRC/SHA-256, safe layout, hidden hosting rules, current ordering/review runtime, retained dependencies, free space and restoration access. The verified local before-edit snapshot is only for local rollback; the historical before-ordering backup must not be restored wholesale over newer live features.

Obtain approval covering the exact reviewed archive and applicable preceding feature scope after the existing release gates are verified. This task does not authorise or require changes to hosting, DNS, Cloudflare configuration, SMTP recipients/settings, protected applications, private uploads or scheduled jobs.

## Release and production verification

Upload the approved immutable ZIP to the domain parent **outside public_html**. Verify checksum, CRC, file count, archive layout and manifest. Merge its allowlisted public files directly into public_html without an enclosing folder. Keep sources, staff/test tools, reports, archives and backups outside the document root. Retain `portal/`, `fcgportal/`, `auth/`, existing vendor dependencies, private settings/state/records and uploads.

Deploy matching HTML and content-hashed styles together. Keep existing cache rules; use the established authorised affected-URL cache procedure only where needed. Do not leave a publicly downloadable archive or private file.

Repeat Client Experiences checks on `/about/#testimonials` and the homepage at 320, 390, 768, 1024, 1366 and 1920px, in both themes. Verify centred padding, readable typography, separate buttons, wrapping, no clipping/overflow, hover and visible keyboard focus. Confirm Projects, Client Reviews and Share Your Experience destinations, private review/edit/confirm/receipt behaviour and the absence of fabricated testimonials, ratings and empty cards. No reference-request button is present because a dedicated supported reference-request workflow was not established.

Repeat critical navigation/footer, quotation, booking, website/CCTV estimator, ordering, assistant and support smoke tests under the established authorisation. Confirm actual company mailbox receipt separately from SMTP acceptance. Check real Safari/Android where devices are available and verify critical server restrictions/redirects under actual Apache/DirectAdmin. Record PASS, FAIL, BLOCKED and NOT TESTED distinctly. Do not call the whole site production-ready while critical external or delivery gates remain unresolved.

## Rollback

Stop on a critical regression. Restore changed existing public files from the fresh before-release host backup using the manifest and change inventory. Restore matching HTML and CSS together; include the approved earlier-feature scope when rolling back a full-candidate deployment. Do not mix navigation controllers or replace current ordering/private records with an older complete-site backup.

Preserve protected apps, dependencies, private settings/state/uploads and scheduled jobs. Remove a new file only after identifying its exact manifest path and verifying its resolved absolute target is inside the intended public document root. Avoid recursive removal of computed directories. Use the authorised affected-URL cache procedure, repeat critical checks and record the result. Hosting restoration has not been rehearsed in this task.

The local immutable snapshot and hashes are at `C:/Users/admin/.codex/tmp/fcg-experiences-20261019/`. For local rollback, restore only task-modified existing files from `before.zip` and remove only task-created paths in the inventory. Preserve all prior immutable releases and reports.

## Reproduce local verification

Run `npm run build`, `npm run check`, `npm run test:experiences` and the existing regression suites against isolated local fixtures. Set `EXPERIENCES_QA_DIR` outside the public document root. `scripts/package-experiences.py` creates a new immutable public candidate after file/dependency/catalogue/secret validation; `scripts/test-experiences-package.mjs` tests the extracted archive without production email.

This workstation uses existing modules under `C:/Users/admin/iCloudDrive/Websites/CM security websi/website/node_modules`: set `POSTCSS_MODULE` to `postcss` for builds, `PLAYWRIGHT_MODULE` to `playwright` and `AXE_MODULE` to `@axe-core/playwright` for browser tests. These variables and test configuration are not uploaded. The packager cannot overwrite an existing archive; create a newly reviewed version if runtime bytes change.
