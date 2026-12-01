# Footer release and rollback - 19 October 2026

**HOLD: prepared local candidate; no production deployment performed.** Follow the existing audit, reviews and navigation release procedures. This task fixes footer layout; it does not resolve hosting, mailbox delivery or external-service failures.

## Scope and release gates

The runtime source change is confined to the footer rules in `assets/site-polish.css`. The normal build regenerates the shared CSS bundles, content-hashed public styles, HTML stylesheet references and SEO build-state hashes. `src/site-footer.html`, all existing footer labels/destinations, the entire public page bodies, navigation runtime, forms, pricing, project data and protected applications are preserved.

The full candidate is built from the verified navigation candidate, with the current local public files substituted. It includes previously prepared navigation and reviews work. It is **not a standalone footer patch against an unverified live document root**. Confirm which earlier features are currently deployed and obtain approval covering the exact archive before upload; do not infer the live baseline from older reports or backups.

1. Review `FCG_FOOTER_LAYOUT_FIX_REPORT.md`, screenshots, `docs/footer-changed-files-2026-10-19.json`, the archive checksum and per-file manifest.
2. Confirm the current hosting baseline and applicable earlier release gates. The existing FCG Cloud destination still serves a suspension notice; keep its actual URL. Actual production mailbox receipt, hosting prerequisites and physical-device checks must retain their own evidence/status. Do not declare the whole website production-ready based on this CSS change.
3. Obtain a **fresh current production backup** of `/home/futurec2/domains/futurecreativegroup.co.za/public_html` and required private state outside it. Download it, verify CRC/SHA-256, layout, hidden rules, current order/review runtime and retained vendor dependencies. Confirm free storage and restoration access. The validated local footer snapshot is not a current hosting backup; the older before-ordering backup must not be restored wholesale over later live features.
4. Obtain explicit approval for the reviewed immutable archive and resolve the applicable existing release gates before deployment. This footer task does not change hosting, DNS, SMTP, recipients, protected apps, private uploads, cleanup jobs or Cloudflare settings.

## Approved release procedure

Upload the approved ZIP to the domain parent **outside public_html**. Verify SHA-256, CRC, file count and safe paths against `footer-manifest.json`. Extract/merge only its allowlisted public files directly into public_html, without an enclosing folder. Retain `portal/`, `fcgportal/`, `auth/`, existing dependencies, private configuration/state and uploads. Keep source, docs, staff/test tools, backups and ZIPs outside the public document root.

Deploy matching HTML and content-hashed CSS together. Keep existing cache rules. Use the established authorised cache procedure for affected public URLs if old HTML/styles persist; do not change DNS or unrelated settings. Confirm no archive or private file is publicly downloadable.

Repeat footer checks on homepage and representative static/generated pages at 320, 375, 390, 768, 1024, 1366 and 1920px in both themes. Confirm review-label wrapping, aligned headings, readable contact addresses, no overflow, 44px mobile link targets, hover and visible keyboard focus. Verify every existing destination without guessing replacements. Repeat critical navigation, enquiry, booking, estimator, ordering, reviews, assistant and support smoke tests under the established authorisation; actual mailbox receipt must be confirmed separately from SMTP acceptance. Record PASS, FAIL, BLOCKED and NOT TESTED separately.

## Rollback

Stop on a critical regression. Restore changed existing public files from the **fresh before-release hosting backup**, using the final manifest and change inventory. Restore matching HTML and styles together. For a full-candidate deployment, include the approved earlier-feature scope in the rollback plan; do not mix incompatible navigation controllers or restore older ordering code over current state.

Preserve protected applications, private configuration/records/uploads, dependencies and scheduled jobs. Remove a newly introduced file only after identifying its exact manifest path and verifying its resolved absolute target stays inside the intended document root. Avoid recursive deletion of computed directories. Apply the authorised affected-URL cache procedure, repeat critical checks and record the outcome. No hosting restoration has been rehearsed in this task.

For local source rollback, the immutable pre-footer snapshot and file hashes are in `C:/Users/admin/.codex/tmp/fcg-footer-20261019/`. Restore only the task-modified existing files from `before.zip`; remove only task-created files listed in the inventory. Preserve earlier immutable releases and reports.

## Reproduce local checks

Use the installed Playwright/axe modules (or the existing external module paths), Edge/Chromium and the isolated local PHP fixture. Set `FOOTER_QA_DIR` outside the public root; optionally set `FOOTER_LINK_BASELINE` to the saved per-page pre-edit footer contract. `npm run test:footer` tests all requested layouts, all 48 shared footers, wrapping, collisions, focus, touch targets, accessibility and public destinations. `FOOTER_RECORD_BASELINE=1` records the old layout without suppressing evidence of failures. `npm run build` must remain repeatable, and `npm run check` plus the existing regression suites must pass.

This workstation uses the existing modules in `C:/Users/admin/iCloudDrive/Websites/CM security websi/website/node_modules`: set `POSTCSS_MODULE` to its `postcss` folder before building, `PLAYWRIGHT_MODULE` to its `playwright` folder and `AXE_MODULE` to its `@axe-core/playwright` folder before browser tests. These variables do not configure or get uploaded to production.

`scripts/package-footer.py` writes a new immutable candidate only after public-file, dependency, catalogue and secret checks. `scripts/test-footer-package.mjs` tests the extracted candidate using isolated configuration and no production email. Re-running the packager cannot overwrite an existing archive; use a newly reviewed version if further runtime changes are required.
