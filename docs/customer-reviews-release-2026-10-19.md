# Customer reviews release procedure — 19 October 2026

Status: **HOLD — local candidate only.** The new brief, section 27, requires explicit approval before production deployment. Earlier online-ordering approval does not approve this feature.

## Release gates

1. Review the implementation report, candidate SHA-256, public file manifest and local test evidence. There are **zero published reviews**, no verified Google review destination and no video testimonials. The candidate replaces unsupported legacy About-page quotes with a truthful reference/project panel.
2. Obtain company approval of a retention policy for review emails and private verification records. The seven-day technical receipt expiry does not establish a company mailbox policy. Assign authorised staff to assess the private sales mailbox and handle corrections/withdrawals.
3. Obtain a **fresh current production backup after online ordering**, outside public_html. Download it, verify CRC, checksum, document-root layout, dotfiles, current ordering runtime/catalogue and retained PHPMailer dependencies. Check available storage and ability to restore individual changed files. The earlier before-ordering archive is valid historical evidence but is not a current reviews rollback snapshot.
4. Verify the current DirectAdmin/PHP environment: PHP 8.1 or later; existing PHPMailer autoload location; configured SMTP connection; sessions; JSON, mbstring and OpenSSL; private writable state outside public_html; restrictive directory/file permissions; locking, flushing and atomic rename. Preserve all existing recipients, credentials, storage and support/order cleanup jobs.
5. Confirm actual primary and optional acknowledgement delivery for a clearly labelled internal review submission in sales after deployment. SMTP acceptance alone is insufficient. Do not publish the test as a testimonial. Recheck critical quotation, booking, both estimators, assistant enquiry, ordering and support delivery using authorised controlled tests.
6. Preserve the existing FCG Cloud URLs. Its suspension/broken destinations and outstanding hosting/cache/session checks in the latest post-deployment audit remain release-readiness blockers; this candidate does not repair or retarget them.
7. Obtain explicit approval for this exact candidate and production action. If prerequisites remain unresolved, retain HOLD.

## Approved deployment steps

Use the existing authenticated DirectAdmin session and verified domain document root:
`/home/futurec2/domains/futurecreativegroup.co.za/public_html`.

Upload the immutable ZIP to the domain parent outside public_html. Verify its checksum, CRC, file count and manifest before extraction. Inspect the archive layout: files belong directly in public_html; no additional enclosing folder, private configuration, source code, staff tools or portal directories may be present. Merge the allowlisted public files only. Retain `portal/`, `fcgportal/`, `auth/`, dependencies and all private state/configuration.

The reviews handler uses the existing private SMTP settings. Optional `reviews_recipient` and `review_acknowledgement` settings are server-only; the recipient defaults to the existing sales address. Do not place a password in public files or a web form. No private moderation authority is needed on the production web server for zero-review static output.

Add a distinct cleanup job after confirming the exact PHP CLI path on hosting:

```cron
29 * * * * /opt/alt/php81/usr/bin/php /home/futurec2/domains/futurecreativegroup.co.za/public_html/chatbot/review-cleanup.php > /home/futurec2/domains/futurecreativegroup.co.za/private/fcg-review-cleanup.log 2>&1
```

Run it once manually and inspect its private result; confirm a later scheduled execution. This removes expired hash-only review receipts and old orphan temporary files. It does not delete email or staff verification records. Keep logs private and monitor failed cleanup/storage errors. Do not change the existing support or order jobs.

Keep Cloudflare Full (strict), existing DNS, HTTPS and cache behaviour. Purge changed HTML/runtime URLs only if stale responses are observed. Check query-stamped shared module imports and hashed CSS/knowledge assets. Ensure `/chatbot/api.php` and private responses are not cached. Verify new helpers return 403 for GET/HEAD/POST, source/private paths are inaccessible, and no release ZIP is publicly downloadable.

## Smoke checks and rollback

Check `/client-reviews/`, homepage, About, all existing project routes, shared mobile navigation, both themes, form review/edit/cancel/confirm, private-feedback consent, optional rating, duplicate suppression and ambiguous-send recovery. Confirm actual email receipt and that nothing has been published. Check the five approved screenshot sets and service/quote/order links. Test Safari on the available iPhone; prior ordering checks do not cover this new feature. Android remains unavailable unless a device is provided.

Repeat production smoke tests after deployment and write a new audit with PASS, FAIL, BLOCKED and NOT TESTED. Do not describe local fixture acceptance or browser emulation as live mailbox receipt or physical-device testing.

If a critical regression occurs, stop new test submissions and restore **only changed existing public files** from the fresh before-reviews backup, using the release manifest. Remove only the newly introduced public files listed in the manifest after verifying their exact absolute paths remain within the document root. Restore root/chatbot hosting rules if changed. Keep private SMTP configuration, receipt ledgers, support uploads, portal data and dependencies intact. Disable only the newly added review cleanup cron if its handler is removed. Preserve ambiguous-send receipts to avoid duplicate email. Purge affected public URLs, repeat critical checks and record the rollback. A restoration rehearsal has not been performed by preparing this document.

## Later genuine reviews

Use the local staff workflow in `customer-review-moderation.md`. Full customer records stay in an OS-restricted directory outside the repository and public root. A staff label is an audit field, not a login. Record authenticity evidence, exact-text permission and approved display fields; negative feedback cannot be rejected merely for its rating. Explicitly publish the approved projection, rebuild, test and obtain approval for the next release. Withdrawal changes the website only after its replacement output is deployed. Never copy private evidence or verification records into the public ZIP.
