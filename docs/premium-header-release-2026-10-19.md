# Premium header release and rollback - 19 October 2026

**HOLD: local candidate; do not deploy without review and approval.** Existing audit, navigation, reviews, footer and Client Experiences release procedures remain applicable.

## Review and prerequisites

Review `FCG_PREMIUM_HEADER_REFINEMENT_REPORT.md`, the dark/light desktop/mobile before-and-after screenshots, `docs/premium-header-changed-files-2026-10-19.json`, the archive checksum and `header-manifest.json`.

The runtime source scope is the existing `assets/navigation.css` and one container added by `scripts/build-navigation.mjs` to the generated shared `src/site-header.html`. The authentic logo bytes, navigation destinations, disclosure controller and business page bodies remain unchanged. Normal builds regenerate public headers and content-hashed styles.

The full archive is based on the verified Client Experiences candidate. It includes previously prepared navigation/reviews/footer/Client Experiences work; **it is not a standalone header patch against an unverified live document root**. Confirm which earlier features are currently deployed and which existing release gates still apply. Review the intermittent existing review-storage initialization warning recorded in `regression/reviews/storage-warning.json`: its six storage groups passed on retry, but this header task does not repair the backend or prove actual hosting error-display/initialization behaviour.

Before release, obtain and download a **fresh current production backup** of `/home/futurec2/domains/futurecreativegroup.co.za/public_html` and required private state outside it. Verify CRC/SHA-256, layout, hidden hosting rules, current ordering/review runtime, retained dependencies, free space and restoration access. The verified local source snapshot is not a current host backup. Do not restore the historical before-ordering backup wholesale over later features.

Verify applicable existing external/hosting/delivery gates and obtain approval covering the exact reviewed archive and preceding feature scope. Local fixture acceptance is not actual production mailbox receipt. No hosting, DNS, Cloudflare, SMTP, recipient, private-upload, protected-app or scheduled-job change is part of this refinement.

## Approved release

Upload the approved immutable ZIP to the domain parent **outside public_html**. Verify SHA-256, CRC, safe paths, file count and manifest before extraction. Merge only the allowlisted public files directly into public_html without an enclosing folder. Preserve `portal/`, `fcgportal/`, `auth/`, existing vendor dependencies and private configuration/state/records/uploads. Keep source, staff/test tools, docs, backups and ZIPs outside the document root.

Deploy matching HTML and content-hashed styles together. The unchanged navigation JavaScript keeps its existing version; do not invent a new script dependency. Keep current cache rules and use the established authorised affected-URL cache procedure if stale HTML/styles persist. Do not change DNS or unrelated settings. Confirm no archive/private file is publicly downloadable.

Repeat header checks at 320/390/768/1024/1279/1280/1366/1440/1920px in both themes. Confirm the authentic logo is legible on its light backing without distortion; desktop remains one row; navigation is centred; theme/quotation controls align; no overflow/collision occurs; current-page/parent-group, hover and focus states work. Check Services, Solutions & Tools and About panels, direct landing links, mobile accordions, short-screen scrolling, keyboard, Escape/focus restoration, touch and no-JavaScript fallback. No new navigation destination may be guessed.

Repeat critical homepage, footer, Client Experiences, project, SEO, quotation, booking, estimators, ordering, review, assistant, support and client-portal-link smoke tests under the established authorisation. Confirm actual mailbox receipt separately from SMTP acceptance. Verify actual DirectAdmin/Apache/PHP restrictions and error-display configuration, assess the recorded initialization warning and test real Safari/Android where available. Record PASS, FAIL, BLOCKED and NOT TESTED separately. Do not call the whole site production-ready while critical inherited gates remain open.

## Rollback

Stop on a critical regression and restore changed existing public files from the **fresh before-release host backup**, using the manifest and change inventory. Restore matching header HTML and styles together. Include the approved earlier-feature scope when rolling back a full-candidate deployment; do not mix incompatible navigation controllers or replace current ordering/private records with older complete-site content.

Preserve protected apps, dependencies, private settings/state/uploads and scheduled jobs. Remove a newly introduced file only after identifying its exact manifest path and verifying that its resolved absolute target is inside the intended document root. Avoid recursive removal of computed directories. Use the authorised affected-URL cache procedure, repeat critical smoke tests and record the result. No production restoration was rehearsed in this task.

The immutable local snapshot/hashes are at `C:/Users/admin/.codex/tmp/fcg-header-20261019/`. For local rollback, restore only task-modified existing files from `before.zip` and remove only task-created paths in the inventory. Preserve all earlier immutable releases/reports.

## Reproduce local verification

Run `npm run build`, `npm run check`, `npm run test:header`, `npm run test:navigation` and the existing regression suites against isolated local fixtures. Set `HEADER_QA_DIR` and `NAVIGATION_QA_DIR` outside public_html. `scripts/package-header.py` creates an immutable allowlisted archive after dependency/catalogue/secret checks; `scripts/test-header-package.mjs` tests the extracted header and full disclosure-navigation matrix without production email.

This workstation uses existing modules under `C:/Users/admin/iCloudDrive/Websites/CM security websi/website/node_modules`: set `POSTCSS_MODULE` to `postcss` for builds, `PLAYWRIGHT_MODULE` to `playwright` and `AXE_MODULE` to `@axe-core/playwright` for browser tests. Test settings are never uploaded. The packager cannot overwrite an existing archive; further runtime changes require a newly reviewed version.
