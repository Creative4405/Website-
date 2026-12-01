# Online ordering deployment and rollback — 19 October 2026

> Deployment record: approved v2 is LIVE as of 19 October 2026. See [the post-deployment audit](../FCG_POST_DEPLOYMENT_AUDIT_2026-10-19.md). The HOLD language and prerequisite checklist below describe the original build-time gate; full production-readiness remains blocked. Repeat current backup and hosting checks before any future redeployment.

**HOLD. This is a local candidate. Do not extract it onto the live site until hosting prerequisites, external failures and explicit deployment approval are resolved.** The October 18 audit and October 19 release-readiness candidates remain immutable and are not assumed to be deployed.

## Before release

1. Read `FCG_ONLINE_ORDERING_IMPLEMENTATION_REPORT.md`, `FCG_RELEASE_READINESS_REPORT_2026-10-19.md` and `docs/deployment-release-readiness-2026-10-19.md`. Obtain a fresh backup of the currently served public files, including hidden rules. Download/open it, verify CRC and hashes, and confirm restoration access. The local `before.zip` is valid for local rollback only.
2. Verify the exact DirectAdmin document root and web/CLI PHP 8.1+ configuration. The current local checks used PHP 8.4.24. Existing mail still needs OpenSSL, sessions and the existing PHPMailer autoloader. Existing uploads additionally need Fileinfo, GD and zlib with verified upload/post limits. Preserve the host's PHP-handler directives in root `.htaccess`.
3. Verify persistent writable private storage outside public_html, ownership, 0700 directories and 0600 files. The configured `storage` directory now also holds `orders/ledger.lock` and `orders/receipts.json`. It must support exclusive `flock`, atomic same-directory replacement and flush/fsync. Confirm the host's filesystem behaves correctly. Do not use volatile storage, a public alias, synchronized network storage, a symlink into public_html or a cleanup process that indiscriminately removes active receipts.
4. Retain the existing private SMTP settings. Recipients are selected by server code: orders go to sales@futurecreativegroup.co.za, support keeps its existing recipient. The optional private setting `order_acknowledgement` defaults to true; `FCG_ORDER_ACKNOWLEDGEMENT=0` disables it when no private-file override exists. No password belongs in the ZIP, browser or documentation. The existing `fcgportal/vendor/autoload.php` must remain installed; no portal bootstrap or database is used.
5. Configure and verify both cleanup jobs with the actual hosting PHP CLI and paths. Existing support cleanup normally runs every five minutes. Run `chatbot/order-cleanup.php` hourly for expired seven-day order receipts; ordinary order activity also prunes them. Example paths are placeholders and must be resolved on the host:

   ```text
   */5 * * * * /VERIFIED/PHP-CLI /VERIFIED/public_html/chatbot/support-cleanup.php
   17 * * * * /VERIFIED/PHP-CLI /VERIFIED/public_html/chatbot/order-cleanup.php
   ```

   Use the same private configuration path for CLI and web. Set `FCG_ASSISTANT_CONFIG` to the existing private file only if the automatic sibling-private lookup does not apply. Record successful manual and scheduled output and fixture deletion. The prior DirectAdmin inspection found no cron jobs; this remains an unresolved release gate.
6. Confirm PHP session cleanup and private session storage. Review tokens expire after 30 minutes and expired order reviews are removed on subsequent API access. Physical session-file removal follows hosting session garbage collection, which must be verified. Email copies have separate company mailbox retention; the seven-day receipt cleanup does not delete emails.
7. Verify `/chatbot/api.php` remains HTTPS, same-origin and uncached at the origin and any Cloudflare layer. It must not receive a cached CSRF response or cached POST. Confirm secure cookies, compression/caching for static assets and no unexpected WAF interference. Do not alter DNS, mail records, the portal or FCG Cloud accounts as part of this release.
8. Restore FCG Cloud with its provider and obtain verified destinations and approved hosting/email plans. The new page safely accepts internal enquiries without rates, but it does not fix the existing suspended service or its older broken paths. Obtain real iPhone Safari results; Android remains untested until hardware is available. Resolve the existing mobile LCP target failure or record a business-approved release exception; this implementation does not claim it is fixed.
9. Run `npm.cmd run build`, `npm.cmd run check`, `npm.cmd run test:orders` and the existing regression suites with the documented local dependencies. Test output must stay outside public_html. Verify the generated catalogue source hashes and protected-file hashes. Review `online-ordering-manifest.json` and the ZIP SHA-256/CRC before upload.
10. Obtain explicit approval for this exact archive after the gates above. No prior conversational “done” or earlier release instruction is approval for deploying this new system.

## Approved deployment

Stage the ZIP privately and compare its allowlist with the live files. It excludes portal/, fcgportal/, auth/, private settings, receipts, uploads, development dependencies, tests, reports and local backups. It relies on existing protected vendor libraries. The catalogue and estimator source files are a matched set; never publish a partially rebuilt catalogue.

Use the host's verified atomic release method or a quiet maintenance window. Stage assets and all dependent PHP/modules/catalogue files as one compatible release, and switch HTML entry points and sitemap only when dependencies are ready. Retain older hashed assets while cached HTML may still reference them. Keep host-specific PHP handler directives. Purge only affected public URLs when necessary; no DNS or account change is required. Remove the uploaded archive from public_html after verification.

## Required live acceptance

- Verify `/order-online/` at its www canonical, all six categories, website/CCTV configuration parity, multi-service editing, quantities, both themes, mobile menu, empty basket and browser persistence. Validate quotation/assessment/support transfers without automatically sending them.
- Authorise one labelled synthetic order request to a controlled customer address. Compare its server reference and once-off/monthly/annual/custom breakdown with the actual primary message received in **sales@futurecreativegroup.co.za**. Confirm the customer acknowledgement separately. SMTP acceptance or a success screen alone does not establish inbox receipt. Never use real customer orders for testing.
- Verify duplicate suppression, status recovery and private receipt contents/permissions on the live filesystem. Do not deliberately induce production SMTP uncertainty. Never resend an uncertain request while investigating it.
- Repeat existing quotation, assistant, booking, both estimators and support/attachment smoke tests; confirm primary messages in their actual intended mailboxes. Check projects, buttons, pricing, forms and portal links. Verify all eight PHP helpers/cleanup scripts reject direct GET/HEAD/POST, while the shared API still works.
- Confirm both scheduled cleanup jobs and PHP session cleanup. Check logs without recording credentials/customer payloads in reports. Complete real iPhone Safari tests with model/iOS and record Android as NOT TESTED where unavailable. Repeat mobile LCP measurements on the deployed host.
- Record archive hash, time, operator and PASS/FAIL/BLOCKED/NOT TESTED evidence. Change the release decision only when critical external failures and live enquiry delivery are verified.

## Rollback

Stop new order submissions during a critical failure. Restore the matched public HTML, PHP, catalogue, modules, CSS and sitemap from the verified **current production backup**, retaining host PHP-handler rules. Purge affected public caches and smoke-test the previous workflows.

Preserve current private credentials, PHP sessions, order receipts, duplicate state and support uploads; do not restore stale state or delete a receipt ledger to “fix” delivery. A rolled-back UI may no longer expose orders, but received requests still require staff follow-up. Keep cleanup scheduled for remaining temporary files/receipts. Do not resend uncertain orders. Keep portal/auth/customer data untouched. The local development snapshot must never be extracted wholesale into public_html.
