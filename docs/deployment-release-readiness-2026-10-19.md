# FCG release procedure — 19 October 2026

**HOLD — deployment is not authorised to proceed until the prerequisites below are verified.** This procedure supplements the 18 October audit. The October 18 archive is intact, but it is superseded locally by the October 19 candidate's homepage CSS loading and PHP helper guards. Neither candidate has been deployed by this release-readiness work.

## Required hosting evidence

| Gate | Evidence required before deployment | Current status |
|---|---|---|
| Actual hosting rollback | Fresh backup of the currently served public files, including hidden root/chatbot rules; readable archive, file manifest/hash, safe external location and working restore access. Preserve private settings/state and portal data separately. | BLOCKED |
| Document root and staging | Confirm the exact domain public_html, staging facility or quiet maintenance window, release operator and paths. Authenticated DirectAdmin inspection succeeded for account futurec2, but document root/staging/restore details remain unverified. Navigation later stopped at the automatic browser-URL confidence check. | BLOCKED |
| PHP web and CLI | PHP 8.1+; OpenSSL, sessions, JSON, Fileinfo, GD and zlib; verify web/CLI versions and effective limits. Live SMTP and PNG upload work, but these do not reveal all effective settings. | BLOCKED, partial functional evidence PASS |
| Upload limits and storage | Verify upload_max_filesize/post_max_size permit the application's limits; private writable temporary and support storage outside public_html, correct owner/permissions, disk quota and no public alias. Preserve existing state and paths. | BLOCKED, small PNG accepted |
| Cleanup | DirectAdmin shows no configured cron jobs. Verify the correct CLI binary/private paths, configure the five-minute job, obtain a manual count result and successful scheduled run, and confirm fixture removal. | FAIL ? schedule missing |
| PHPMailer | Existing autoloader retained. Five production sends show the current transport can load and authenticate. Verify the configured path remains present after release. | PASS current transport; deployment path check pending |
| Cloudflare/origin | API and uploads stay uncached; secure session cookies; verify origin real-IP restoration. Origin TLS handshake validates www.futurecreativegroup.co.za through 13 December 2026; other hostnames and host configuration still require checks. Keep existing portal/auth behavior. | PARTIAL PASS; host configuration BLOCKED |
| External services | Restore both FCG Cloud domains and owner-confirm the four currently failing routes. Correct the actual hosting/service issue; do not guess new destinations. | FAIL |
| Real phones | iPhone available; Safari test results/model/iOS still required. Android device unavailable in this session. | NOT TESTED |

## Prepare and deploy only after gates pass

1. Read the dated readiness report and candidate manifest. Verify the archive SHA-256, ZIP CRC and file allowlist before extraction. Retain the immutable October 18 ZIP and all rollback snapshots.
2. Capture the fresh **production** backup above before modifying the host. Download it or store outside public_html. Open it, check CRC and selected hashes, and confirm how to restore matching public files. A local development archive is not this backup.
3. Extract the public candidate into a private staging directory. Verify hidden files, paths and permissions. Do not upload source, docs, tests, audit evidence, backups or private configuration to public_html. The candidate excludes portal/, fcgportal/ and auth/ and relies on the existing PHPMailer installation.
4. Compare the live root .htaccess with the candidate. Preserve the host's PHP-handler directives and unrelated hosting requirements while applying the audited public rules. Ensure chatbot/.htaccess actually takes effect. PHP guards add defense in depth; they do not substitute for checking host access rules.
5. Prefer the host's tested atomic/staged release mechanism. For an in-place merge, use a quiet maintenance window: upload assets first, stage all dependent PHP/modules together, replace HTML entry points last, then restore normal serving only after checks. Avoid extracting a mixed partial release while customers submit enquiries. Do not delete old hashed assets.
6. Purge only affected public URLs if stale content is observed. No DNS, mail records, mailbox recipients, portal sessions or Cloudflare settings need to change for this candidate.
7. Remove the uploaded archive from the public directory after verification. Retain the deployment manifest and backup outside it.

## Required production smoke test and acceptance record

Record time, deployed candidate hash and operator. Repeat all critical checks **after the actual deployment**; today's pre-deployment delivery proof is not proof of a future build's delivery.

- Homepage in both themes; header menu, keyboard focus, all eight sections, service/project/pricing buttons, footer and client portal link.
- Homepage inline CSS byte/hash equality with its complete generated stylesheet; no CSS failure, overflow or layout flash; fonts, images and modules load successfully. Verify browser caching/compression and cold/warm mobile performance on the real host.
- Quotation review/edit/retry, assistant enquiry and handover, website/CCTV totals and transfer, consultation review/date/acknowledgement, support attachment/review/remove/submit. Use labelled synthetic data and unique references, within the live rate limits.
- Confirm each primary message actually arrives in its intended mailbox and matches its reference and estimator summary/attachment. Check optional acknowledgements separately. Quotation/booking/estimator destination is sales; support stays support unless the business explicitly changes that policy. A success screen or SMTP acceptance is insufficient.
- API requests are no-store and uncached, cookies Secure/HttpOnly/SameSite=Strict, separate sessions get separate CSRF tokens. Direct requests to server.php, quotation-server.php, booking-server.php, estimator-server.php, support-server.php and support-cleanup.php return 403 for GET/HEAD/POST without revealing content.
- Host verifies private file creation, accepted/removal cleanup and actual scheduled expiry deletion. A successful HTTP upload does not prove cron works.
- All public pages and critical local assets return successfully; FCG Cloud routes reach working services rather than an HTTP 200 suspension notice. Check console/PHP logs and existing portal sign-in without altering customer records.
- Complete the available physical iPhone Safari checklist; record Android as NOT TESTED until actual hardware is used. Viewport emulation does not count as physical or Safari testing.

## Rollback

If critical smoke checks fail, stop the release and restore matching public HTML, PHP, modules, styles and sitemap together from the verified **production** backup, preserving the hosting PHP handler. Purge affected public cache. Keep portal/auth/customer files, private credentials, uploads and active duplicate state untouched. Do not restore stale state counters or resend uncertain enquiries. Keep the cleanup job until any remaining staged files have expired and been removed.

The valid local pre-audit archive contains development/source files and must never be extracted wholesale into public_html. It can restore the local codebase only. Successful tests must be recorded before changing the release decision from HOLD.
